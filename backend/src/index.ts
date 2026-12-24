import './loadEnv.js';
import app from './app.js';
import { env } from './utils/env.js';
import { logger } from './utils/logger.js';

app.listen(env.PORT, () => {
  logger.info(`Backend listening on http://localhost:${env.PORT}`);
});

