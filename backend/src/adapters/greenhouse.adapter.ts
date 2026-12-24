import type { JobSearchFilters, NormalizedJob } from '../types/shared.js';
import type { JobSourceAdapter } from './types.js';
import { env } from '../utils/env.js';

export class GreenhouseAdapter implements JobSourceAdapter {
  key = 'greenhouse'; name = 'Greenhouse'; type: 'public' = 'public';
  boards() { return env.GREENHOUSE_BOARDS.split(',').map(s => s.trim()).filter(Boolean); }
  enabled() { return this.boards().length > 0; }
  status() { return { key: this.key, name: this.name, enabled: this.enabled(), mode: 'public-ats', note: this.enabled() ? `Boards: ${this.boards().join(', ')}` : 'Set GREENHOUSE_BOARDS (comma-separated board tokens) to enable.' }; }
  async search(filters: JobSearchFilters): Promise<NormalizedJob[]> {
    const boards = this.boards();
    const out: NormalizedJob[] = [];
    for (const board of boards) {
      const resp = await fetch(`https://boards-api.greenhouse.io/v1/boards/${encodeURIComponent(board)}/jobs?content=true`);
      if (!resp.ok) continue;
      const data: any = await resp.json();
      for (const j of (data.jobs || [])) {
        const text = `${j.title || ''} ${(j.content || '').replace(/<[^>]+>/g,' ')}`.toLowerCase();
        const q = (filters.title || filters.q || '').toLowerCase();
        if (q && !text.includes(q)) continue;
        out.push({
          externalId: String(j.id),
          sourceName: 'Greenhouse',
          title: j.title || '',
          company: board,
          location: j.location?.name || '',
          description: (j.content || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 8000),
          requiredSkills: [],
          employmentType: '',
          postedDate: j.updated_at || undefined,
          url: j.absolute_url,
          raw: { board }
        });
      }
    }
    return out;
  }
}



