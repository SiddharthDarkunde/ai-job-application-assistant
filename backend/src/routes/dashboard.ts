import { Router } from 'express';
import { prisma } from '../db/prisma.js';

export const dashboardRouter = Router();

dashboardRouter.get('/', async (_req, res, next) => {
  try {
    const [totalJobs, savedJobs, applications, matches, recentJobs, bestMatches, upcomingInterviews, followUps] = await Promise.all([
      prisma.job.count(),
      prisma.savedJob.count(),
      prisma.application.findMany({ include: { job: true } }),
      prisma.jobMatch.findMany({ include: { job: true, resume: true }, orderBy: { overallScore: 'desc' }, take: 10 }),
      prisma.job.findMany({ orderBy: { dateDiscovered: 'desc' }, take: 10, include: { saved: true, matches: { take: 1, orderBy: { createdAt: 'desc' } } } }),
      prisma.jobMatch.findMany({ where: { overallScore: { gte: 60 } }, orderBy: { overallScore: 'desc' }, take: 10, include: { job: true } }),
      prisma.application.findMany({ where: { interviewDate: { not: null } }, include: { job: true }, orderBy: { interviewDate: 'asc' }, take: 10 }),
      prisma.application.findMany({ where: { followUpDate: { not: null } }, include: { job: true }, orderBy: { followUpDate: 'asc' }, take: 10 }),
    ]);
    const byStatus: Record<string, number> = {};
    for (const a of applications) byStatus[a.status] = (byStatus[a.status] || 0) + 1;
    const newJobs = await prisma.job.count({ where: { dateDiscovered: { gte: new Date(Date.now() - 24*60*60*1000) } } });
    const matchingJobs = await prisma.jobMatch.count({ where: { overallScore: { gte: 60 } } });
    res.json({
      stats: {
        totalJobs, newJobs, matchingJobs, savedJobs,
        prepared: byStatus['Preparing'] || 0,
        submitted: byStatus['Applied'] || 0,
        interviews: byStatus['Interview'] || 0,
        offers: byStatus['Offer'] || 0,
        rejections: byStatus['Rejected'] || 0,
      },
      byStatus,
      recentJobs,
      bestMatches,
      upcomingInterviews,
      followUps,
    });
  } catch (e) { next(e); }
});
