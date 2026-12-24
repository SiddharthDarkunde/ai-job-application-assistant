import type { JobSearchFilters, NormalizedJob } from '../types/shared.js';
import type { JobSourceAdapter } from './types.js';
import { env } from '../utils/env.js';

export class AdzunaAdapter implements JobSourceAdapter {
  key = 'adzuna'; name = 'Adzuna'; type: 'api' = 'api';
  enabled() { return !!(env.ADZUNA_APP_ID && env.ADZUNA_APP_KEY); }
  status() { return { key: this.key, name: this.name, enabled: this.enabled(), mode: 'official-api', note: this.enabled() ? 'Adzuna API configured.' : 'Needs ADZUNA_APP_ID and ADZUNA_APP_KEY in .env.' }; }
  async search(filters: JobSearchFilters): Promise<NormalizedJob[]> {
    if (!this.enabled()) return [];
    const country = env.ADZUNA_COUNTRY || 'in';
    const page = filters.page || 1;
    const what = encodeURIComponent(filters.title || filters.q || 'software');
    const where = encodeURIComponent(filters.location || '');
    const url = `https://api.adzuna.com/v1/api/jobs/${country}/search/${page}?app_id=${encodeURIComponent(env.ADZUNA_APP_ID)}&app_key=${encodeURIComponent(env.ADZUNA_APP_KEY)}&results_per_page=20&what=${what}&where=${where}&content-type=application/json`;
    const resp = await fetch(url);
    if (!resp.ok) throw new Error(`Adzuna API error ${resp.status}`);
    const data: any = await resp.json();
    return (data.results || []).map((j: any) => ({
      externalId: String(j.id),
      sourceName: 'Adzuna',
      title: j.title || '',
      company: j.company?.display_name || '',
      location: (j.location?.display_name) || '',
      description: j.description || '',
      requiredSkills: [],
      experienceRequired: '',
      salary: j.salary_min || j.salary_max ? `${j.salary_min || ''}-${j.salary_max || ''}` : '',
      employmentType: j.contract_time || '',
      postedDate: j.created || undefined,
      url: j.redirect_url || j.url,
      raw: { id: j.id }
    }));
  }
}



