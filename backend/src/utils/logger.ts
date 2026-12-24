/* Simple logger (no secrets) */
const levels = ['debug','info','warn','error'] as const;
type Level = typeof levels[number];
const current = (process.env.LOG_LEVEL || 'info') as Level;
const should = (l: Level) => levels.indexOf(l) >= levels.indexOf(current);
const fmt = (l: Level, msg: string, meta?: unknown) => {
  const base = `[${new Date().toISOString()}] [${l.toUpperCase()}] ${msg}`;
  return meta === undefined ? base : `${base} ${JSON.stringify(meta)}`;
};
export const logger = {
  debug: (msg: string, meta?: unknown) => should('debug') && console.debug(fmt('debug', msg, meta)),
  info: (msg: string, meta?: unknown) => should('info') && console.info(fmt('info', msg, meta)),
  warn: (msg: string, meta?: unknown) => should('warn') && console.warn(fmt('warn', msg, meta)),
  error: (msg: string, meta?: unknown) => should('error') && console.error(fmt('error', msg, meta)),
};
