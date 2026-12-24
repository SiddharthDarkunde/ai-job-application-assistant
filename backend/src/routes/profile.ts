import { Router } from 'express';
import { prisma } from '../db/prisma.js';

export const profileRouter = Router();

profileRouter.get('/', async (_req, res, next) => {
  try {
    const p = await prisma.userProfile.upsert({ where: { id: 1 }, update: {}, create: { id: 1 } });
    res.json({ ...p, skills: JSON.parse(p.skillsJson||'[]'), preferredTitles: JSON.parse(p.preferredTitles||'[]'), preferredLocations: JSON.parse(p.preferredLocations||'[]') });
  } catch (e) { next(e); }
});

profileRouter.put('/', async (req, res, next) => {
  try {
    const b = req.body || {};
    const data: any = {};
    for (const k of ['fullName','email','phone','currentLocation','totalExperience','expectedSalary','noticePeriod','workPreference']) if (typeof b[k] === 'string') data[k] = b[k];
    if (Array.isArray(b.skills)) data.skillsJson = JSON.stringify(b.skills);
    if (Array.isArray(b.preferredTitles)) data.preferredTitles = JSON.stringify(b.preferredTitles);
    if (Array.isArray(b.preferredLocations)) data.preferredLocations = JSON.stringify(b.preferredLocations);
    if (b.defaultResumeId !== undefined) data.defaultResumeId = b.defaultResumeId;
    const p = await prisma.userProfile.upsert({ where: { id: 1 }, update: data, create: { id: 1, ...data } });
    res.json({ ...p, skills: JSON.parse(p.skillsJson||'[]'), preferredTitles: JSON.parse(p.preferredTitles||'[]'), preferredLocations: JSON.parse(p.preferredLocations||'[]') });
  } catch (e) { next(e); }
});
