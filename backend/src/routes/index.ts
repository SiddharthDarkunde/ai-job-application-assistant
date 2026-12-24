import { Router } from 'express';
import { jobsRouter } from './jobs.js';
import { resumesRouter } from './resumes.js';
import { applicationsRouter } from './applications.js';
import { profileRouter } from './profile.js';
import { settingsRouter } from './settings.js';
import { dashboardRouter } from './dashboard.js';
import { aiRouter } from './ai.js';

export const apiRouter = Router();
apiRouter.use('/jobs', jobsRouter);
apiRouter.use('/resumes', resumesRouter);
apiRouter.use('/applications', applicationsRouter);
apiRouter.use('/profile', profileRouter);
apiRouter.use('/settings', settingsRouter);
apiRouter.use('/dashboard', dashboardRouter);
apiRouter.use('/ai', aiRouter);
