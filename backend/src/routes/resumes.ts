import { Router } from 'express';
import multer from 'multer';
import path from 'node:path';
import fs from 'node:fs';
import { prisma } from '../db/prisma.js';
import { env } from '../utils/env.js';
import { parseResumeFile } from '../services/resumeService.js';

const uploadDir = path.resolve(process.cwd(), env.UPLOAD_DIR);
fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadDir),
  filename: (_req, file, cb) => {
    const safe = Date.now() + '-' + file.originalname.replace(/[^a-zA-Z0-9._-]/g, '_');
    cb(null, safe);
  }
});
function fileFilter(_req: any, file: Express.Multer.File, cb: multer.FileFilterCallback) {
  const ok = ['application/pdf','application/vnd.openxmlformats-officedocument.wordprocessingml.document','text/plain'].includes(file.mimetype);
  if (ok) cb(null, true); else cb(new Error('Only PDF, DOCX, and TXT files are allowed'));
}
const upload = multer({ storage, fileFilter, limits: { fileSize: 5 * 1024 * 1024 } });

export const resumesRouter = Router();

resumesRouter.get('/', async (_req, res, next) => {
  try { res.json(await prisma.resume.findMany({ orderBy: { createdAt: 'desc' }, include: { versions: true } })); } catch (e) { next(e); }
});

resumesRouter.post('/upload', upload.single('file'), async (req, res, next) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'No file uploaded' });
    const parsed = await parseResumeFile(req.file.path, req.file.mimetype);
    const name = (req.body?.name as string) || req.file.originalname;
    const resume = await prisma.resume.create({ data: {
      name, originalName: req.file.originalname, filePath: req.file.path, mimeType: req.file.mimetype,
      textContent: parsed.text, parsedJson: JSON.stringify(parsed.parsed), isDefault: req.body?.isDefault === 'true'
    } });
    if (resume.isDefault) await prisma.resume.updateMany({ where: { id: { not: resume.id } }, data: { isDefault: false } });
    res.status(201).json(resume);
  } catch (e) { next(e); }
});

resumesRouter.get('/:id', async (req, res, next) => {
  try {
    const r = await prisma.resume.findUnique({ where: { id: Number(req.params.id) }, include: { versions: { orderBy: { createdAt: 'desc' } } } });
    if (!r) return res.status(404).json({ error: 'Resume not found' });
    res.json(r);
  } catch (e) { next(e); }
});

resumesRouter.put('/:id', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const data: any = {};
    if (typeof req.body.name === 'string') data.name = req.body.name;
    if (typeof req.body.textContent === 'string') data.textContent = req.body.textContent;
    if (req.body.parsed) data.parsedJson = JSON.stringify(req.body.parsed);
    if (typeof req.body.isDefault === 'boolean') data.isDefault = req.body.isDefault;
    const r = await prisma.resume.update({ where: { id }, data });
    if (data.isDefault) await prisma.resume.updateMany({ where: { id: { not: id } }, data: { isDefault: false } });
    res.json(r);
  } catch (e) { next(e); }
});

resumesRouter.delete('/:id', async (req, res, next) => {
  try {
    const r = await prisma.resume.findUnique({ where: { id: Number(req.params.id) } });
    if (!r) return res.status(404).json({ error: 'Resume not found' });
    await prisma.resume.delete({ where: { id: r.id } });
    // delete file best-effort
    try { if (r.filePath && fs.existsSync(r.filePath)) fs.unlinkSync(r.filePath); } catch {}
    res.json({ ok: true });
  } catch (e) { next(e); }
});

resumesRouter.post('/:id/default', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    await prisma.resume.updateMany({ data: { isDefault: false } });
    const r = await prisma.resume.update({ where: { id }, data: { isDefault: true } });
    res.json(r);
  } catch (e) { next(e); }
});

