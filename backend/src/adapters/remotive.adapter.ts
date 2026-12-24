import type { JobSearchFilters, NormalizedJob } from '../types/shared.js';
import type { JobSourceAdapter } from './types.js';
import { env } from '../utils/env.js';

export class RemotiveAdapter implements JobSourceAdapter {
  key = 'remotive'; name = 'Remotive'; type: 'public' = 'public';
  enabled() { return env.REMOTIVE_ENABLED !== 'false'; }
  status() { return { key: this.key, name: this.name, enabled: this.enabled(), mode: 'public-api', note: 'Public API. No key required. Subject to Remotive terms/rate limits.' }; }
  async search(filters: JobSearchFilters): Promise<NormalizedJob[]> {
    if (!this.enabled()) return [];
    const q = encodeURIComponent(filters.title || filters.q || '');
    const url = `https://remotive.com/api/remote-jobs?search=${q}&limit=50`;
    const resp = await fetch(url, { headers: { 'Accept': 'application/json' } });
    if (!resp.ok) throw new Error(`Remotive API error ${resp.status}`);
    const data: any = await resp.json();
    const jobs = (data.jobs || []) as any[];
    return jobs.map(j => ({
      externalId: String(j.id),
      sourceName: 'Remotive',
      title: j.title || '',
      company: j.company_name || '',
      location: j.candidate_required_location || 'Remote',
      description: (j.description || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim(),
      requiredSkills: Array.isArray(j.tags) ? j.tags : [],
      experienceRequired: '',
      salary: j.salary || '',
      employmentType: j.job_type || '',
      postedDate: j.publication_date || undefined,
      url: j.url,
      raw: { id: j.id }
    })).filter(j => this.matchesFilters(j, filters));
  }
  private matchesFilters(job: NormalizedJob, f: JobSearchFilters) {
    const hay = `${job.title} ${job.company} ${job.location} ${job.description} ${job.requiredSkills.join(' ')}`.toLowerCase();
    if (f.location && !hay.includes(f.location.toLowerCase())) return false;
    if (f.company && !job.company.toLowerCase().includes(f.company.toLowerCase())) return false;
    if (f.workMode === 'remote' && !hay.includes('remote')) return false;
    return true;
  }
}



