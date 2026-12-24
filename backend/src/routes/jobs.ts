import { Router } from 'express';
import { prisma } from '../db/prisma.js';
import { searchJobs, getAdapterStatuses } from '../services/jobSearchService.js';
import { matchJobToResume } from '../services/matchingService.js';
import { z } from 'zod';
import { validate } from '../middleware/validate.js';

export const jobsRouter = Router();

jobsRouter.get('/sources/status', async (_req, res) => {
  res.json({ sources: getAdapterStatuses() });
});

jobsRouter.get('/search', async (req, res, next) => {
  try {
    const filters = {
      q: String(req.query.q || ''),
      title: String(req.query.title || ''),
      skills: String(req.query.skills || ''),
      location: String(req.query.location || ''),
      workMode: String(req.query.workMode || '') as any,
      experienceLevel: String(req.query.experienceLevel || ''),
      minSalary: req.query.minSalary ? Number(req.query.minSalary) : undefined,
      maxSalary: req.query.maxSalary ? Number(req.query.maxSalary) : undefined,
      employmentType: String(req.query.employmentType || ''),
      datePosted: String(req.query.datePosted || ''),
      source: String(req.query.source || ''),
      company: String(req.query.company || ''),
      page: req.query.page ? Number(req.query.page) : 1,
      pageSize: req.query.pageSize ? Number(req.query.pageSize) : 20,
      sort: String(req.query.sort || 'recent') as any,
      minMatch: req.query.minMatch ? Number(req.query.minMatch) : undefined,
    };
    const result = await searchJobs(filters);
    // save search history (non-blocking best effort)
    prisma.searchHistory.create({ data: { queryJson: JSON.stringify(filters), resultsCount: result.total } }).catch(() => {});
    res.json(result);
  } catch (e) { next(e); }
});

jobsRouter.get('/', async (req, res, next) => {
  try {
    const page = Math.max(1, Number(req.query.page || 1));
    const pageSize = Math.min(100, Math.max(1, Number(req.query.pageSize || 20)));
    const where: any = {};
    if (req.query.source) where.sourceName = String(req.query.source);
    if (req.query.company) where.company = { contains: String(req.query.company) };
    if (req.query.title) where.title = { contains: String(req.query.title) };
    if (req.query.saved === 'true') where.saved = { isNot: null };
    const [total, jobs] = await Promise.all([
      prisma.job.count({ where }),
      prisma.job.findMany({ where, orderBy: { dateDiscovered: 'desc' }, skip: (page-1)*pageSize, take: pageSize, include: { saved: true, matches: { orderBy: { createdAt: 'desc' }, take: 1 } } })
    ]);
    res.json({ total, page, pageSize, jobs });
  } catch (e) { next(e); }
});

jobsRouter.get('/:id', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const job = await prisma.job.findUnique({ where: { id }, include: { saved: true, matches: { orderBy: { createdAt: 'desc' } }, applications: true, source: true } });
    if (!job) return res.status(404).json({ error: 'Job not found' });
    res.json(job);
  } catch (e) { next(e); }
});

const manualImportSchema = z.object({ body: z.object({
  sourceName: z.string().min(1).default('manual'),
  title: z.string().min(1),
  company: z.string().optional().default(''),
  location: z.string().optional().default(''),
  description: z.string().optional().default(''),
  url: z.string().url(),
  salary: z.string().optional().default(''),
  employmentType: z.string().optional().default(''),
  experienceRequired: z.string().optional().default(''),
  requiredSkills: z.array(z.string()).optional().default([]),
}), query: z.any(), params: z.any() });

jobsRouter.post('/import', validate(manualImportSchema), async (req, res, next) => {
  try {
    const b = (req as any).validated.body;
    const source = await prisma.jobSource.upsert({ where: { key: b.sourceName.toLowerCase() }, update: {}, create: { key: b.sourceName.toLowerCase(), name: b.sourceName, type: 'manual', enabled: true } });
    const job = await prisma.job.upsert({
      where: { sourceName_url: { sourceName: source.name, url: b.url } },
      update: { title: b.title, company: b.company, location: b.location, description: b.description, salary: b.salary, employmentType: b.employmentType, experienceRequired: b.experienceRequired, requiredSkillsJson: JSON.stringify(b.requiredSkills || []) },
      create: { sourceId: source.id, sourceName: source.name, title: b.title, company: b.company, location: b.location, description: b.description, url: b.url, salary: b.salary, employmentType: b.employmentType, experienceRequired: b.experienceRequired, requiredSkillsJson: JSON.stringify(b.requiredSkills || []) }
    });
    res.status(201).json(job);
  } catch (e) { next(e); }
});

jobsRouter.post('/:id/save', async (req, res, next) => {
  try {
    const jobId = Number(req.params.id);
    const saved = await prisma.savedJob.upsert({ where: { jobId }, update: { notes: String(req.body?.notes || '') }, create: { jobId, notes: String(req.body?.notes || '') } });
    await prisma.application.upsert({ where: { jobId }, update: {}, create: { jobId, status: 'Saved' } }).catch(() => {});
    res.json(saved);
  } catch (e) { next(e); }
});

jobsRouter.delete('/:id/save', async (req, res, next) => {
  try { await prisma.savedJob.delete({ where: { jobId: Number(req.params.id) } }); res.json({ ok: true }); }
  catch (e) { next(e); }
});

jobsRouter.post('/:id/match', async (req, res, next) => {
  try {
    const jobId = Number(req.params.id);
    const resumeId = req.body?.resumeId ? Number(req.body.resumeId) : undefined;
    const result = await matchJobToResume(jobId, resumeId);
    res.json(result);
  } catch (e) { next(e); }
});
