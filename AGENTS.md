# AGENTS.md

## Project
AI Job Application Assistant - local-first personal job search and application management app.

## Rules for agents/contributors
- Never commit secrets, `.env`, resumes, uploads, SQLite DBs, or personal application data.
- Never bypass CAPTCHA, login, rate limits, or anti-bot protections.
- Never auto-submit job applications. Always stop before final submit and require manual user action.
- Keep job-source integrations modular (one adapter per source).
- Prefer official APIs / public endpoints / manual import over unauthorized scraping.
- Use simple, clear code and TypeScript types.
- Run tests and build before publishing.

## Dev commands
- `npm install`
- `npm run setup`
- `npm run dev`
- `npm run test`
- `npm run build`
