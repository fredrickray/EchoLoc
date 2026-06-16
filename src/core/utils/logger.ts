import { env } from '@/core/config/env';

type LogLevel = 'debug' | 'info' | 'warn' | 'error';

const log = (level: LogLevel, message: string, meta?: Record<string, unknown>) => {
  if (!env.isDev && level === 'debug') {
    return;
  }

  const payload = meta ? { message, ...meta } : message;
  // eslint-disable-next-line no-console
  console[level](`[${level.toUpperCase()}]`, payload);
};

export const logger = {
  debug: (message: string, meta?: Record<string, unknown>) =>
    log('debug', message, meta),
  info: (message: string, meta?: Record<string, unknown>) =>
    log('info', message, meta),
  warn: (message: string, meta?: Record<string, unknown>) =>
    log('warn', message, meta),
  error: (message: string, meta?: Record<string, unknown>) =>
    log('error', message, meta),
};
