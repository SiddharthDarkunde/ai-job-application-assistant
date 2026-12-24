import type { JobSearchFilters, NormalizedJob } from '../types/shared.js';
import type { JobSourceAdapter } from './types.js';
import { env } from '../utils/env.js';

export class LeverAdapter implements JobSourceAdapter {
  key = 'lever'; name = 'Lever'; type: 'public' = 'public';
  companies() { return env.LEVER_COMPANIES.split(',').map(s => s.trim()).filter(Boolean); }
  enabled() { return this.companies().length > 0; }
  status() { return { key: this.key, name: this.name, enabled: this.enabled(), mode: 'public-ats', note: this.enabled() ? `Companies: ${this.companies().join(', ')}` : 'Set LEVER_COMPANIES (comma-separated company tokens) to enable.' }; }
  async search(filters: JobSearchFilters): Promise<NormalizedJob[]> {
    const out: NormalizedJob[] = [];
    for (const company of this.companies()) {
      const resp = await fetch(`https://api.lever.co/v0/postings/${encodeURIComponent(company)}?mode=json`);
      if (!resp.ok) continue;
      const data: any = await resp.json();
      for (const j of (Array.isArray(data) ? data : [])) {
        const text = `${j.text || ''} ${(j.descriptionPlain || '')}`.toLowerCase();
        const q = (filters.title || filters.q || '').toLowerCase();
        if (q && !text.includes(q)) continue;
        out.push({
          externalId: String(j.id),
          sourceName: 'Lever',
          title: j.text || '',
          company,
          location: j.categories?.location || '',
          description: (j.descriptionPlain || '').slice(0, 8000),
          requiredSkills: [],
          employmentType: j.categories?.commitment || '',
          postedDate: j.createdAt ? new Date(j.createdAt).toISOString() : undefined,
          url: j.hostedUrl || j.applyUrl,
          raw: { company }
        });
      }
    }
    return out;
  }
}



