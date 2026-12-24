import { Router } from 'express';
import { prisma } from '../db/prisma.js';
import { z } from 'zod';
import { validate } from '../middleware/validate.js';

export const applicationsRouter = Router();

applicationsRouter.get('/', async (req, res, next) => {
  try {
    const where: any = {};
    if (req.query.status) where.status = String(req.query.status);
    const apps = await prisma.application.findMany({ where, orderBy: { updatedAt: 'desc' }, include: { job: true, resume: true, documents: true, noteEntries: { orderBy: { createdAt: 'desc' } } } });
    res.json(apps);
  } catch (e) { next(e); }
});

const upsertSchema = z.object({ body: z.object({
  jobId: z.number().int(),
  status: z.string().optional(),
  resumeId: z.number().int().nullable().optional(),
  appliedDate: z.string().nullable().optional(),
  interviewDate: z.string().nullable().optional(),
  followUpDate: z.string().nullable().optional(),
  notes: z.string().optional(),
}), query: z.any(), params: z.any() });

applicationsRouter.post('/', validate(upsertSchema), async (req, res, next) => {
  try {
    const b = (req as any).validated.body;
    const existing = await prisma.application.findUnique({ where: { jobId: b.jobId } });
    const data: any = {
      status: b.status || existing?.status || 'Interested',
      resumeId: b.resumeId ?? undefined,
      notes: b.notes ?? undefined,
      appliedDate: b.appliedDate ? new Date(b.appliedDate) : (b.appliedDate === null ? null : undefined),
      interviewDate: b.interviewDate ? new Date(b.interviewDate) : (b.interviewDate === null ? null : undefined),
      followUpDate: b.followUpDate ? new Date(b.followUpDate) : (b.followUpDate === null ? null : undefined),
    };
    const app = await prisma.application.upsert({ where: { jobId: b.jobId }, update: data, create: { jobId: b.jobId, ...data } });
    res.status(existing ? 200 : 201).json(app);
  } catch (e) { next(e); }
});

applicationsRouter.put('/:id', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const b = req.body || {};
    const data: any = {};
    if (b.status) data.status = b.status;
    if (b.resumeId !== undefined) data.resumeId = b.resumeId;
    if (b.notes !== undefined) data.notes = b.notes;
    if (b.appliedDate !== undefined) data.appliedDate = b.appliedDate ? new Date(b.appliedDate) : null;
    if (b.interviewDate !== undefined) data.interviewDate = b.interviewDate ? new Date(b.interviewDate) : null;
    if (b.followUpDate !== undefined) data.followUpDate = b.followUpDate ? new Date(b.followUpDate) : null;
    const app = await prisma.application.update({ where: { id }, data });
    res.json(app);
  } catch (e) { next(e); }
});

applicationsRouter.post('/:id/notes', async (req, res, next) => {
  try {
    const note = await prisma.applicationNote.create({ data: { applicationId: Number(req.params.id), content: String(req.body?.content || '') } });
    res.status(201).json(note);
  } catch (e) { next(e); }
});

applicationsRouter.get('/:id', async (req, res, next) => {
  try {
    const app = await prisma.application.findUnique({ where: { id: Number(req.params.id) }, include: { job: true, resume: true, documents: true, noteEntries: { orderBy: { createdAt: 'desc' } } } });
    if (!app) return res.status(404).json({ error: 'Not found' });
    res.json(app);
  } catch (e) { next(e); }
});
