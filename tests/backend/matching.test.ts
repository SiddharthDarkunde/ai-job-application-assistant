import { describe, it, expect } from 'vitest';
import { heuristicMatch } from '../../backend/src/services/matchingService';

describe('heuristicMatch', () => {
  it('scores higher when skills overlap', () => {
    const resume = 'Experienced developer with TypeScript, React, Node.js, SQL, Docker';
    const job = { title: 'Full Stack Developer', description: 'Need React, Node.js, TypeScript and SQL', requiredSkillsJson: '[]', location: 'Remote' };
    const r = heuristicMatch(resume, job as any, { totalExperience: '4 years', preferredTitles: '["Full Stack Developer"]', preferredLocations: '["Remote"]' });
    expect(r.overallScore).toBeGreaterThan(50);
    expect(r.matchedSkills.length).toBeGreaterThan(0);
  });

  it('returns 0-100 score', () => {
    const r = heuristicMatch('hello', { title: 'Manager', description: 'sales role', requiredSkillsJson: '[]' } as any);
    expect(r.overallScore).toBeGreaterThanOrEqual(0);
    expect(r.overallScore).toBeLessThanOrEqual(100);
  });
});
