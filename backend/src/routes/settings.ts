import { Router } from 'express';
import { prisma } from '../db/prisma.js';
import { env, isAiConfigured } from '../utils/env.js';
import { getAdapterStatuses } from '../services/jobSearchService.js';

export const settingsRouter = Router();

settingsRouter.get('/', async (_req, res) => {
  const prefs = await prisma.searchPreference.findFirst({ orderBy: { id: 'asc' } });
  res.json({
    ai: { provider: env.AI_PROVIDER, baseUrl: env.AI_BASE_URL, model: env.AI_MODEL, configured: isAiConfigured() },
    features: { browserAssist: env.ENABLE_BROWSER_ASSIST === 'true', dailyDigestScheduler: env.ENABLE_DAILY_DIGEST_SCHEDULER === 'true' },
    sources: getAdapterStatuses(),
    searchPreference: prefs ? { ...prefs, jobTitles: JSON.parse(prefs.jobTitlesJson||'[]'), locations: JSON.parse(prefs.locationsJson||'[]'), skills: JSON.parse(prefs.skillsJson||'[]') } : null
  });
});

settingsRouter.put('/search-preferences', async (req, res, next) => {
  try {
    const b = req.body || {};
    const data: any = {
      name: b.name || 'Default',
      jobTitlesJson: JSON.stringify(b.jobTitles || []),
      locationsJson: JSON.stringify(b.locations || []),
      skillsJson: JSON.stringify(b.skills || []),
      minMatchScore: Number(b.minMatchScore || 60),
      remoteOnly: !!b.remoteOnly,
      frequency: b.frequency || 'manual',
      enabled: !!b.enabled,
    };
    const existing = await prisma.searchPreference.findFirst({ orderBy: { id: 'asc' } });
    const pref = existing ? await prisma.searchPreference.update({ where: { id: existing.id }, data }) : await prisma.searchPreference.create({ data });
    res.json(pref);
  } catch (e) { next(e); }
});
