import type { NormalizedJob, JobSearchFilters } from '../types/shared.js';

export interface JobSourceAdapter {
  key: string;
  name: string;
  type: 'api' | 'manual' | 'public';
  enabled(): boolean;
  status(): { key: string; name: string; enabled: boolean; mode: string; note: string };
  search(filters: JobSearchFilters): Promise<NormalizedJob[]>;
  searchLink?(filters: JobSearchFilters): string;
}



