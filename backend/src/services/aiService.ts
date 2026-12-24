import { env, isAiConfigured } from '../utils/env.js';
import { logger } from '../utils/logger.js';
import { extractSkills } from './matchingService.js';

async function callLLM(prompt: string): Promise<string | null> {
  if (!isAiConfigured()) return null;
  try {
    const resp = await fetch(`${env.AI_BASE_URL.replace(/\/$/, '')}/chat/completions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${env.AI_API_KEY}` },
      body: JSON.stringify({ model: env.AI_MODEL, messages: [{ role: 'user', content: prompt }], temperature: 0.3 })
    });
    if (!resp.ok) throw new Error(`AI provider error ${resp.status}`);
    const data: any = await resp.json();
    return data?.choices?.[0]?.message?.content || null;
  } catch (e: any) {
    logger.warn('LLM call failed, using fallback', { error: e?.message });
    return null;
  }
}

export async function generateCoverLetter({ job, resume, profile, tone, length }: any): Promise<string> {
  const name = profile?.fullName || '[Your Name]';
  const email = profile?.email || '[Your Email]';
  const phone = profile?.phone || '[Your Phone]';
  const skills = (profile?.skillsJson ? JSON.parse(profile.skillsJson) : extractSkills(resume?.textContent || '')).slice(0, 8);
  const prompt = `Write a ${tone} cover letter (${length} length) for this job. Use ONLY facts from the resume/profile. Do not invent experience, projects, qualifications, or skills. Return plain text.\n\nPROFILE: ${JSON.stringify({ name, email, phone, totalExperience: profile?.totalExperience, skills })}\nRESUME:\n${(resume?.textContent || '').slice(0, 6000)}\n\nJOB:\n${job.title} at ${job.company}\n${job.location}\n${(job.description || '').slice(0, 6000)}`;
  const ai = await callLLM(prompt);
  if (ai) return ai.trim();

  // fallback template
  return `${name}
${email} | ${phone}

Date: ${new Date().toISOString().slice(0,10)}

Hiring Manager
${job.company || '[Company]'}
${job.location || ''}

Dear Hiring Manager,

I am writing to apply for the ${job.title} position${job.company ? ` at ${job.company}` : ''}. Based on my background and the role requirements, I believe I can contribute effectively.

My experience includes: ${(resume?.textContent || '').slice(0, 400).replace(/\s+/g,' ').trim() || '[summarize your relevant experience here]'}.
Relevant skills: ${skills.join(', ') || '[your skills]'}.

I am particularly interested in this opportunity because it aligns with my skills and career goals. I would welcome the chance to discuss how my experience matches your needs.

Sincerely,
${name}

[Review and edit this draft before using. AI was not configured; this is a template.]`;
}

export async function generateResumeCustomization({ job, resume, profile }: any) {
  const prompt = `You are helping customize a resume for a specific job. IMPORTANT: Preserve factual accuracy. NEVER invent experience, qualifications, projects, or skills. Only rephrase and reorder existing content and suggest keywords.
Return JSON with keys: customizedText (string), suggestions (string[]), keywordsToAdd (string[]), matchedExperience (string[]), warnings (string[]).
\nPROFILE: ${JSON.stringify(profile || {})}\nRESUME:\n${(resume?.textContent || '').slice(0, 8000)}\nJOB:\n${job.title} at ${job.company}\n${(job.description || '').slice(0, 8000)}`;
  const ai = await callLLM(prompt);
  if (ai) {
    const m = ai.match(/\{[\s\S]*\}/);
    if (m) {
      try {
        const p = JSON.parse(m[0]);
        return {
          customizedText: String(p.customizedText || resume?.textContent || ''),
          suggestions: Array.isArray(p.suggestions) ? p.suggestions : [],
          keywordsToAdd: Array.isArray(p.keywordsToAdd) ? p.keywordsToAdd : [],
          matchedExperience: Array.isArray(p.matchedExperience) ? p.matchedExperience : [],
          warnings: Array.isArray(p.warnings) ? p.warnings : [],
          mode: 'ai'
        };
      } catch {}
    }
  }
  // fallback
  const jobSkills = extractSkills(`${job.title} ${job.description}`);
  const resumeSkills = extractSkills(resume?.textContent || '');
  const missing = jobSkills.filter(s => !resumeSkills.includes(s));
  return {
    customizedText: `TARGET ROLE: ${job.title} at ${job.company}\n\n${resume?.textContent || ''}\n\n---\nSuggested keywords to naturally include if true: ${missing.join(', ') || 'None detected'}`,
    suggestions: ['Move the most relevant experience to the top.', 'Mirror job title keywords where truthful.', 'Quantify achievements you already have.'],
    keywordsToAdd: missing,
    matchedExperience: resumeSkills.filter(s => jobSkills.includes(s)),
    warnings: ['AI not configured or unavailable. This is a basic suggestion draft. Review carefully and do not add untrue information.'],
    mode: 'heuristic-fallback'
  };
}

export async function generateAnswers({ job, resume, profile, questions }: any) {
  const qs = (questions && questions.length ? questions : ['Why are you interested in this role?', 'What relevant experience do you have?', 'What is your notice period?']).slice(0, 20);
  const prompt = `Generate draft answers for job application questions using ONLY the provided profile/resume facts. Do not invent facts. If information is missing, say "[Please fill in]". Return JSON array of objects: {question, answer, missingInfo}.\nPROFILE:${JSON.stringify(profile||{})}\nRESUME:${(resume?.textContent||'').slice(0,6000)}\nJOB:${job.title} at ${job.company}\n${(job.description||'').slice(0,4000)}\nQUESTIONS:${JSON.stringify(qs)}`;
  const ai = await callLLM(prompt);
  if (ai) {
    const m = ai.match(/\[[\s\S]*\]/);
    if (m) { try { return JSON.parse(m[0]); } catch {} }
  }
  return qs.map((q: string) => ({ question: q, answer: `[Draft answer based on your profile. Review before use.] ${profile?.fullName ? profile.fullName + ' has' : 'I have'} experience relevant to ${job.title}. ${q.toLowerCase().includes('notice') ? (profile?.noticePeriod || '[Please fill in notice period]') : ''}`.trim(), missingInfo: (!profile?.noticePeriod && q.toLowerCase().includes('notice')) ? ['noticePeriod'] : [] }));
}
