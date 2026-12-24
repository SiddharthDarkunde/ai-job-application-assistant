import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function main() {
  await prisma.userProfile.upsert({ where: { id: 1 }, update: {}, create: { id: 1, fullName: '', email: '', currentLocation: '', workPreference: 'Any' } });
  const sources = [
    { key: 'remotive', name: 'Remotive', type: 'public', enabled: true },
    { key: 'adzuna', name: 'Adzuna', type: 'api', enabled: false },
    { key: 'greenhouse', name: 'Greenhouse', type: 'public', enabled: false },
    { key: 'lever', name: 'Lever', type: 'public', enabled: false },
    { key: 'linkedin', name: 'LinkedIn', type: 'manual', enabled: true },
    { key: 'naukri', name: 'Naukri', type: 'manual', enabled: true },
    { key: 'indeed', name: 'Indeed', type: 'manual', enabled: true },
    { key: 'glassdoor', name: 'Glassdoor', type: 'manual', enabled: true },
  ];
  for (const s of sources) {
    await prisma.jobSource.upsert({ where: { key: s.key }, update: { name: s.name, type: s.type }, create: s as any });
  }
  const pref = await prisma.searchPreference.findFirst();
  if (!pref) {
    await prisma.searchPreference.create({ data: { name: 'Default', jobTitlesJson: '[]', locationsJson: '[]', skillsJson: '[]', minMatchScore: 60, frequency: 'manual', enabled: false } });
  }
  console.log('Seed complete');
}
main().catch(e => { console.error(e); process.exit(1); }).finally(() => prisma.$disconnect());
