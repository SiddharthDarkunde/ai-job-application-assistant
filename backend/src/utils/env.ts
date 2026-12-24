import { z } from 'zod';

const envSchema = z.object({
  PORT: z.coerce.number().default(3001),
  NODE_ENV: z.string().default('development'),
  FRONTEND_URL: z.string().default('http://localhost:5173'),
  DATABASE_URL: z.string().default('file:./dev.db'),
  UPLOAD_DIR: z.string().default('./uploads'),
  AI_PROVIDER: z.string().default('openai-compatible'),
  AI_BASE_URL: z.string().default('https://api.openai.com/v1'),
  AI_API_KEY: z.string().optional().default(''),
  AI_MODEL: z.string().default('gpt-4o-mini'),
  ADZUNA_APP_ID: z.string().optional().default(''),
  ADZUNA_APP_KEY: z.string().optional().default(''),
  ADZUNA_COUNTRY: z.string().default('in'),
  REMOTIVE_ENABLED: z.string().default('true'),
  GREENHOUSE_BOARDS: z.string().optional().default(''),
  LEVER_COMPANIES: z.string().optional().default(''),
  ENABLE_BROWSER_ASSIST: z.string().default('false'),
  ENABLE_DAILY_DIGEST_SCHEDULER: z.string().default('false'),
  LOG_LEVEL: z.string().default('info'),
});

export const env = envSchema.parse(process.env);
export const isAiConfigured = () => !!env.AI_API_KEY && env.AI_API_KEY.length > 10;
