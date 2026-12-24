import type { JobSearchFilters, NormalizedJob } from '../types/shared.js';
import type { JobSourceAdapter } from './types.js';

function link(base: string, q: string) { return `${base}${encodeURIComponent(q)}`; }

export class ManualSearchAdapter implements JobSourceAdapter {
  key: string; name: string; type: 'manual' = 'manual';
  private baseUrl: string;
  constructor(key: string, name: string, baseUrl: string) { this.key = key; this.name = name; this.baseUrl = baseUrl; }
  enabled() { return true; }
  status() { return { key: this.key, name: this.name, enabled: true, mode: 'manual-search-link', note: 'No unauthorized scraping. Use search link and manual import.' }; }
  async search(filters: JobSearchFilters): Promise<NormalizedJob[]> {
    // No automated scraping. Return empty results but UI can use searchLink().
    return [];
  }
  searchLink(filters: JobSearchFilters): string {
    const q = [filters.title || filters.q || '', filters.location || ''].filter(Boolean).join(' ');
    return link(this.baseUrl, q || 'software developer');
  }
}



