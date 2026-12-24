# Setup (Ubuntu / Linux / macOS)

## Prerequisites
- Node.js 20+ (tested with Node 22)
- npm 10+
- Git

## Install
```bash
git clone <your-repo-url>
cd ai-job-application-assistant
cp .env.example .env
npm install
npm run setup
npm run dev
```

## URLs
- Frontend: http://localhost:5173
- Backend API: http://localhost:3001/api/health

## Production
```bash
npm run build
npm run start
```

## Notes
- SQLite DB is created at `prisma/dev.db` (gitignored).
- Uploaded resumes are stored in `backend/uploads/` (gitignored).
- AI features are optional; configure `AI_*` vars in `.env`.
- Adzuna requires `ADZUNA_APP_ID` and `ADZUNA_APP_KEY`.
- LinkedIn/Naukri/Indeed/Glassdoor are manual search/import only (no unauthorized scraping).
