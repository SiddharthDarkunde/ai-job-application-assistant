import { prisma } from '../db/prisma.js';
import { env, isAiConfigured } from '../utils/env.js';
import { logger } from '../utils/logger.js';
import type { MatchResult, NormalizedJob } from '../types/shared.js';

function normalize(s: string) { return (s || '').toLowerCase(); }
function uniq(arr: string[]) { return [...new Set(arr.map(x => x.trim()).filter(Boolean))]; }

export function extractSkills(text: string): string[] {
  const candidates = ['javascript','typescript','react','node','node.js','express','python','java','c#','.net','asp.net','sql','postgres','mysql','sqlite','prisma','docker','aws','azure','gcp','git','rest','graphql','html','css','tailwind','next.js','vue','angular','mongodb','redis','kubernetes','ci/cd','linux'];
  const t = normalize(text);
  return candidates.filter(c => t.includes(c));
}

export function heuristicMatch(resumeText: string, job: { title: string; description: string; requiredSkillsJson?: string; location?: string; experienceRequired?: string }, profile?: any): MatchResult {
  const resumeSkills = extractSkills(resumeText);
  const jobSkills = uniq([...(JSON.parse(job.requiredSkillsJson || '[]') as string[]), ...extractSkills(`${job.title}\n${job.description}`)]);
  const matched = jobSkills.filter(s => resumeSkills.includes(normalize(s)) || resumeSkills.some(rs => normalize(s).includes(rs) || rs.includes(normalize(s))));
  const missing = jobSkills.filter(s => !matched.includes(s));
  const partial = jobSkills.filter(s => !matched.includes(s) && resumeSkills.some(rs => s.split(/[\s.#+/]+/).some(p => p && rs.includes(p))));
  const skillScore = jobSkills.length ? (matched.length / jobSkills.length) * 100 : (resumeSkills.length ? 50 : 30);
  const expText = normalize(job.experienceRequired || job.description);
  const years = profile?.totalExperience ? parseInt(String(profile.totalExperience)) || 0 : 0;
  let experienceScore = 60;
  const m = expText.match(/(\d+)\+?\s*(?:-\s*(\d+))?\s*(?:years|yrs)/);
  if (m) {
    const req = parseInt(m[1]);
    experienceScore = years >= req ? 95 : years + 1 >= req ? 75 : 45;
  } else if (years > 0) experienceScore = 70;
  const title = normalize(job.title);
  const preferred = (profile?.preferredTitles ? JSON.parse(profile.preferredTitles || '[]') : []) as string[];
  const titleBoost = preferred.some((p: string) => title.includes(normalize(p))) ? 100 : 60;
  const loc = normalize(job.location || '');
  const prefLocs = (profile?.preferredLocations ? JSON.parse(profile.preferredLocations || '[]') : []) as string[];
  const locScore = !loc ? 50 : prefLocs.some((p: string) => loc.includes(normalize(p)) || normalize(p).includes(loc)) ? 100 : (loc.includes('remote') ? 85 : 40);
  const overall = Math.round(Math.max(0, Math.min(100, skillScore * 0.5 + experienceScore * 0.2 + titleBoost * 0.15 + locScore * 0.15)));
  const explanation = `Heuristic match (AI ${isAiConfigured() ? 'configured but fallback used' : 'not configured'}). Matched ${matched.length}/${jobSkills.length || 0} detected skills. Experience estimate: ${experienceScore}/100. Location/title fit included.`;
  return { overallScore: overall, matchedSkills: uniq(matched), missingSkills: uniq(missing.filter(x => !partial.includes(x))), partialSkills: uniq(partial), experienceScore, explanation, details: { mode: 'heuristic', jobSkillsCount: jobSkills.length, resumeSkillsCount: resumeSkills.length } };
}

export async function aiMatch(resumeText: string, job: any, profile?: any): Promise<MatchResult> {
  if (!isAiConfigured()) return heuristicMatch(resumeText, job, profile);
  const prompt = `You are a job matching assistant. Compare the resume to the job. Return ONLY valid JSON with keys: overallScore (0-100 number), matchedSkills (string[]), missingSkills (string[]), partialSkills (string[]), experienceScore (0-100 number), explanation (string). Do not invent facts.\n\nPROFILE:\n${JSON.stringify(profile || {})}\n\nRESUME:\n${resumeText.slice(0, 12000)}\n\nJOB:\nTitle: ${job.title}\nCompany: ${job.company}\nLocation: ${job.location}\nExperience: ${job.experienceRequired || ''}\nDescription:\n${(job.description || '').slice(0, 12000)}`;
  try {
    const resp = await fetch(`${env.AI_BASE_URL.replace(/\/$/, '')}/chat/completions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${env.AI_API_KEY}` },
      body: JSON.stringify({ model: env.AI_MODEL, messages: [{ role: 'user', content: prompt }], temperature: 0.2 })
    });
    if (!resp.ok) throw new Error(`AI provider error ${resp.status}`);
    const data: any = await resp.json();
    const content = data?.choices?.[0]?.message?.content || '';
    const jsonStr = content.match(/\{[\s\S]*\}/)?.[0];
    if (!jsonStr) throw new Error('No JSON in AI response');
    const parsed = JSON.parse(jsonStr);
    return {
      overallScore: Math.max(0, Math.min(100, Math.round(Number(parsed.overallScore) || 0))),
      matchedSkills: uniq(parsed.matchedSkills || []),
      missingSkills: uniq(parsed.missingSkills || []),
      partialSkills: uniq(parsed.partialSkills || []),
      experienceScore: Math.max(0, Math.min(100, Math.round(Number(parsed.experienceScore) || 0))),
      explanation: String(parsed.explanation || 'AI-generated match explanation.'),
      details: { mode: 'ai', model: env.AI_MODEL }
    };
  } catch (e: any) {
    logger.warn('AI match failed, using heuristic fallback', { error: e?.message });
    const fallback = heuristicMatch(resumeText, job, profile);
    fallback.explanation += ` (AI call failed: ${e?.message || 'unknown error'})`;
    return fallback;
  }
}

export async function matchJobToResume(jobId: number, resumeId?: number) {
  const profile = await prisma.userProfile.findUnique({ where: { id: 1 } });
  const job = await prisma.job.findUnique({ where: { id: jobId } });
  if (!job) throw Object.assign(new Error('Job not found'), { status: 404 });
  const resume = resumeId
    ? await prisma.resume.findUnique({ where: { id: resumeId } })
    : await prisma.resume.findFirst({ where: { isDefault: true } }) || await prisma.resume.findFirst({ orderBy: { createdAt: 'desc' } });
  if (!resume) throw Object.assign(new Error('No resume found. Upload a resume first.'), { status: 400 });
  const result = await aiMatch(resume.textContent || '', job, profile);
  const saved = await prisma.jobMatch.upsert({
    where: { jobId_resumeId: { jobId: job.id, resumeId: resume.id } },
    update: {
      overallScore: result.overallScore,
      matchedSkillsJson: JSON.stringify(result.matchedSkills),
      missingSkillsJson: JSON.stringify(result.missingSkills),
      partialSkillsJson: JSON.stringify(result.partialSkills),
      experienceScore: result.experienceScore,
      explanation: result.explanation,
      detailsJson: JSON.stringify(result.details || {}),
    },
    create: {
      jobId: job.id, resumeId: resume.id,
      overallScore: result.overallScore,
      matchedSkillsJson: JSON.stringify(result.matchedSkills),
      missingSkillsJson: JSON.stringify(result.missingSkills),
      partialSkillsJson: JSON.stringify(result.partialSkills),
      experienceScore: result.experienceScore,
      explanation: result.explanation,
      detailsJson: JSON.stringify(result.details || {}),
    }
  });
  return { match: saved, result };
}



