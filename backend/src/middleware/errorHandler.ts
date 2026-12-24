import { Request, Response, NextFunction } from 'express';
import { logger } from '../utils/logger.js';

export function errorHandler(err: any, _req: Request, res: Response, _next: NextFunction) {
  logger.error(err?.message || 'Unhandled error');
  const status = err?.status || 500;
  res.status(status).json({ error: err?.message || 'Internal server error' });
}
