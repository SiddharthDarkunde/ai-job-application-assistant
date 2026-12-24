import { Router } from 'express';
import { prisma } from '../db/prisma.js';
import { env, isAiConfigured } from '../utils/env.js';
import { matchJobToResume } from '../services/matchingService.js';
import { generateCoverLetter, generateResumeCustomization, generateAnswers } from '../services/aiService.js';

export const aiRouter = Router();

aiRouter.get('/status', (_req, res) => {
  res.json({ configured: isAiConfigured(), provider: env.AI_PROVIDER, baseUrl: env.AI_BASE_URL, model: env.AI_MODEL, mode: isAiConfigured() ? 'ai' : 'heuristic-fallback' });
});

aiRouter.post('/match', async (req, res, next) => {
  try {
    const jobId = Number(req.body?.jobId);
    const resumeId = req.body?.resumeId ? Number(req.body.resumeId) : undefined;
    const result = await matchJobToResume(jobId, resumeId);
    res.json(result);
  } catch (e) { next(e); }
});

aiRouter.post('/cover-letter', async (req, res, next) => {
  try {
    const { jobId, resumeId, tone, length } = req.body || {};
    const job = await prisma.job.findUnique({ where: { id: Number(jobId) } });
    if (!job) return res.status(404).json({ error: 'Job not found' });
    const resume = resumeId ? await prisma.resume.findUnique({ where: { id: Number(resumeId) } }) : await prisma.resume.findFirst({ where: { isDefault: true } });
    const profile = await prisma.userProfile.findUnique({ where: { id: 1 } });
    const content = await generateCoverLetter({ job, resume, profile, tone: tone || 'formal', length: length || 'medium' });
    const doc = await prisma.applicationDocument.create({ data: { jobId: job.id, type: 'cover_letter', title: `Cover Letter - ${job.title} @ ${job.company}`, content } });
    res.json({ content, document: doc });
  } catch (e) { next(e); }
});

aiRouter.post('/customize-resume', async (req, res, next) => {
  try {
    const { jobId, resumeId } = req.body || {};
    const job = await prisma.job.findUnique({ where: { id: Number(jobId) } });
    if (!job) return res.status(404).json({ error: 'Job not found' });
    const resume = resumeId ? await prisma.resume.findUnique({ where: { id: Number(resumeId) } }) : await prisma.resume.findFirst({ where: { isDefault: true } });
    if (!resume) return res.status(400).json({ error: 'No resume found' });
    const profile = await prisma.userProfile.findUnique({ where: { id: 1 } });
    const result = await generateResumeCustomization({ job, resume, profile });
    // save as resume version (draft, not replacing original)
    const version = await prisma.resumeVersion.create({ data: { resumeId: resume.id, jobId: job.id, label: `Customized for ${job.company} - ${job.title}`, content: result.customizedText, isCustomized: true, format: 'text' } });
    res.json({ ...result, version });
  } catch (e) { next(e); }
});

aiRouter.post('/application-answers', async (req, res, next) => {
  try {
    const { jobId, resumeId, questions } = req.body || {};
    const job = await prisma.job.findUnique({ where: { id: Number(jobId) } });
    if (!job) return res.status(404).json({ error: 'Job not found' });
    const resume = resumeId ? await prisma.resume.findUnique({ where: { id: Number(resumeId) } }) : await prisma.resume.findFirst({ where: { isDefault: true } });
    const profile = await prisma.userProfile.findUnique({ where: { id: 1 } });
    const answers = await generateAnswers({ job, resume, profile, questions: Array.isArray(questions) ? questions : [] });
    res.json({ answers, disclaimer: 'Review and edit all answers. Never auto-submit applications.' });
  } catch (e) { next(e); }
});
