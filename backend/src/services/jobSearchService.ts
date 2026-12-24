import type { JobSearchFilters, NormalizedJob } from '../types/shared.js';
import type { JobSourceAdapter } from '../adapters/types.js';
import { RemotiveAdapter } from '../adapters/remotive.adapter.js';
import { AdzunaAdapter } from '../adapters/adzuna.adapter.js';
import { GreenhouseAdapter } from '../adapters/greenhouse.adapter.js';
import { LeverAdapter } from '../adapters/lever.adapter.js';
import { ManualSearchAdapter } from '../adapters/manual.adapter.js';
import { prisma } from '../db/prisma.js';
import { logger } from '../utils/logger.js';

const adapters: JobSourceAdapter[] = [
  new RemotiveAdapter(),
  new AdzunaAdapter(),
  new GreenhouseAdapter(),
  new LeverAdapter(),
  new ManualSearchAdapter('linkedin', 'LinkedIn', 'https://www.linkedin.com/jobs/search/?keywords='),
  new ManualSearchAdapter('naukri', 'Naukri', 'https://www.naukri.com/jobs-in-india?keywords='),
  new ManualSearchAdapter('indeed', 'Indeed', 'https://www.indeed.com/jobs?q='),
  new ManualSearchAdapter('glassdoor', 'Glassdoor', 'https://www.glassdoor.com/Job/jobs.htm?sc.keyword='),
];

export function getAdapterStatuses() {
  return adapters.map(a => ({ ...a.status(), searchLinkTemplate: a.searchLink ? true : false }));
}

export function getSearchLinks(filters: JobSearchFilters) {
  return adapters.filter(a => a.searchLink).map(a => ({ key: a.key, name: a.name, url: a.searchLink!(filters) }));
}

function dedupeKey(job: NormalizedJob) {
  return `${job.sourceName}|${job.url}`.toLowerCase();
}

export async function searchJobs(filters: JobSearchFilters) {
  const selected: string[] = (filters.source ? filters.source.split(',').map((s: string)=>s.trim().toLowerCase()).filter(Boolean) : []);
  const active = adapters.filter(a => a.enabled() && (selected.length === 0 || selected.includes(a.key) || selected.includes(a.name.toLowerCase())));
  const errors: any[] = [];
  const results = await Promise.all(active.map(async (a) => {
    try { return await a.search(filters); }
    catch (e: any) { logger.warn(`Adapter ${a.key} failed`, { error: e?.message }); errors.push({ source: a.key, message: e?.message || 'failed' }); return []; }
  }));
  const flat = results.flat();
  const seen = new Set<string>();
  const unique: NormalizedJob[] = [];
  for (const j of flat) {
    const k = dedupeKey(j);
    if (seen.has(k)) continue;
    seen.add(k);
    unique.push(j);
  }

  // upsert sources and jobs
  for (const job of unique) {
    const sourceKey = job.sourceName.toLowerCase().replace(/[^a-z0-9]+/g,'-');
    const source = await prisma.jobSource.upsert({
      where: { key: sourceKey },
      update: { name: job.sourceName },
      create: { key: sourceKey, name: job.sourceName, type: 'api', enabled: true }
    });
    await prisma.job.upsert({
      where: { sourceName_url: { sourceName: job.sourceName, url: job.url } },
      update: {
        title: job.title, company: job.company, location: job.location, description: job.description,
        requiredSkillsJson: JSON.stringify(job.requiredSkills || []), experienceRequired: job.experienceRequired || '',
        salary: job.salary || '', employmentType: job.employmentType || '',
        postedDate: job.postedDate ? new Date(job.postedDate) : undefined,
        rawJson: JSON.stringify(job.raw || {}).slice(0, 10000)
      },
      create: {
        externalId: job.externalId, sourceId: source.id, sourceName: job.sourceName, title: job.title, company: job.company,
        location: job.location, description: job.description, requiredSkillsJson: JSON.stringify(job.requiredSkills || []),
        experienceRequired: job.experienceRequired || '', salary: job.salary || '', employmentType: job.employmentType || '',
        postedDate: job.postedDate ? new Date(job.postedDate) : undefined, url: job.url, rawJson: JSON.stringify(job.raw || {}).slice(0, 10000)
      }
    }).catch(() => {});
  }

  // return from DB with pagination/sort
  const page = Math.max(1, Number(filters.page || 1));
  const pageSize = Math.min(100, Math.max(1, Number(filters.pageSize || 20)));
  const where: any = {};
  if (filters.title || filters.q) where.title = { contains: String(filters.title || filters.q) };
  if (filters.company) where.company = { contains: String(filters.company) };
  if (filters.location) where.location = { contains: String(filters.location) };
  if (filters.source) where.sourceName = { in: filters.source.split(',').map((s: string)=>s.trim()).filter(Boolean).map((s: string) => s.length ? s[0].toUpperCase()+s.slice(1).toLowerCase() : s) };
  const orderBy = filters.sort === 'company' ? { company: 'asc' } : filters.sort === 'title' ? { title: 'asc' } : { dateDiscovered: 'desc' };
  const [total, jobs] = await Promise.all([
    prisma.job.count({ where }),
    prisma.job.findMany({ where, orderBy: orderBy as any, skip: (page-1)*pageSize, take: pageSize, include: { saved: true, matches: { orderBy: { createdAt: 'desc' }, take: 1 } } })
  ]);

  return { total, page, pageSize, jobs, sources: getAdapterStatuses(), searchLinks: getSearchLinks(filters), errors, fetchedNew: unique.length };
}




