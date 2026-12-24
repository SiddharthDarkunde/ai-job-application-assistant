# AI Job Application Assistant

A local-first, personal web app to discover jobs from multiple sources, match them to your resume with AI, generate tailored documents, and track applications.

> **Important:** This app is designed for personal use. It does **not** bypass CAPTCHA/login/rate limits/anti-bot protections, and it never auto-submits applications.

## Features (implemented in this scaffold)
- Modular job-source adapter system (API/authorized/public + manual import fallback)
- Job search filters, dedupe model, save/search history data model
- Resume upload/parsing pipeline (PDF/DOCX) and multi-resume support (DB schema + API stubs)
- AI matching/cover-letter/resume-customization service interfaces (OpenAI-compatible, configurable)
- Application tracker with statuses and notes
- Dashboard/profile/settings pages (React + Vite + Tailwind)
- Prisma + SQLite schema and seed script
- Safe environment-based config (`.env.example`)

## Tech stack
- Frontend: React, TypeScript, Vite, Tailwind CSS
- Backend: Node.js, TypeScript, Express.js, REST APIs
- DB: SQLite + Prisma ORM
- Validation: Zod
- Browser automation (permitted only): Playwright (optional)
- Tests: Vitest (backend/frontend), Playwright test scaffold

## Project structure
```text
ai-job-application-assistant/
  frontend/        # React + Vite UI
  backend/         # Express API + services + adapters
  shared/          # shared types/constants
  prisma/          # Prisma schema, migrations, seed
  tests/           # backend/frontend/playwright tests
  docs/            # setup and architecture docs
  scripts/         # helper scripts
  .env.example
```

## Quick start (Ubuntu)
```bash
npm install
npm run setup
npm run dev
```
- Frontend: http://localhost:5173
- Backend: http://localhost:3001

## Commands
- `npm install` - install dependencies
- `npm run setup` - install + generate Prisma client + migrate + seed
- `npm run dev` - run backend and frontend together
- `npm run build` - production build
- `npm run start` - start backend (serves API; serve frontend build separately or via configured static hosting)
- `npm run db:migrate` - run Prisma migrations
- `npm run db:generate` - generate Prisma client
- `npm run db:seed` - seed development data
- `npm run test` - run tests

## Environment setup
1. Copy `.env.example` to `.env`.
2. Fill only the values you need.
3. **Never commit `.env`** or personal data.

### Optional credentials
- `OPENAI_API_KEY` (or compatible provider key): enables AI matching/generation. Without it, the app uses a deterministic heuristic fallback and marks AI as "not configured".
- `ADZUNA_APP_ID` / `ADZUNA_APP_KEY`: enables Adzuna API adapter.
- `REMOTIVE_API` requires no key (public endpoint, subject to terms/rate limits).
- LinkedIn/Naukri/Indeed/Glassdoor: no unauthorized scraping. App provides search links + manual import.

## Security & privacy
- No API keys/passwords/OTPs in logs or git.
- `.env`, DB files, uploads/resumes are gitignored.
- Resume files stored locally under `backend/uploads/` (gitignored) and never exposed as public static files.
- Input/file validation via Zod and upload checks.
- Application submission is manual-only; automation stops before final submit.

## Job sources status
| Source | Mode | Status | Notes |
|---|---|---|---|
| Remotive | Public API | Implemented adapter | No key; respects rate limits |
| Adzuna | Official API | Implemented adapter | Needs API id/key |
| Greenhouse | Public company board endpoint | Implemented adapter | Public ATS endpoint |
| Lever | Public company postings endpoint | Implemented adapter | Public ATS endpoint |
| LinkedIn | Manual/search link | Manual import only | No unauthorized scraping/automation |
| Naukri | Manual/search link | Manual import only | No unauthorized scraping/automation |
| Indeed | Manual/search link | Manual import only | No unauthorized scraping/automation |
| Glassdoor | Manual/search link | Manual import only | No unauthorized scraping/automation |

## Known limitations
- AI features require a configured LLM provider.
- Some platforms restrict automated access; manual import is provided.
- Browser-assisted form fill is guarded and stops before submit; it is not a full auto-apply system.
- PDF/DOCX parsing quality depends on document format.

## License
Personal project. Review third-party API/platform terms before use.
