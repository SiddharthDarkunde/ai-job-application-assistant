export type JobSourceType = 'api' | 'manual' | 'public';

export interface JobSearchFilters {
  q?: string;
  title?: string;
  skills?: string;
  location?: string;
  workMode?: 'remote' | 'hybrid' | 'onsite' | '';
  experienceLevel?: string;
  minSalary?: number;
  maxSalary?: number;
  employmentType?: string;
  datePosted?: string;
  source?: string;
  company?: string;
  page?: number;
  pageSize?: number;
  sort?: 'recent' | 'match' | 'company' | 'title';
  minMatch?: number;
}

export interface NormalizedJob {
  externalId?: string;
  sourceName: string;
  title: string;
  company: string;
  location: string;
  description: string;
  requiredSkills: string[];
  experienceRequired?: string;
  salary?: string;
  employmentType?: string;
  postedDate?: string;
  url: string;
  raw?: unknown;
}

export interface MatchResult {
  overallScore: number;
  matchedSkills: string[];
  missingSkills: string[];
  partialSkills: string[];
  experienceScore: number;
  explanation: string;
  details?: Record<string, unknown>;
}

export const APPLICATION_STATUSES = [
  'Interested','Saved','Preparing','Applied','Assessment','Interview','Offer','Rejected','Withdrawn'
] as const;
export type ApplicationStatus = typeof APPLICATION_STATUSES[number];
