// ══════════════════════════════════════════════
// ClauseIQ — src/utils/logger.js
// Structured logging with Winston
// ══════════════════════════════════════════════

import winston from 'winston';
import DailyRotateFile from 'winston-daily-rotate-file';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const LOG_DIR   = path.join(__dirname, '../../', process.env.LOG_DIR || 'logs');

const { combine, timestamp, errors, json, colorize, printf } = winston.format;

// Pretty format for dev console
const devFormat = printf(({ level, message, timestamp, ...meta }) => {
  const metaStr = Object.keys(meta).length ? '\n' + JSON.stringify(meta, null, 2) : '';
  return `${timestamp} [${level}] ${message}${metaStr}`;
});

const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || 'info',
  format: combine(timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }), errors({ stack: true }), json()),
  defaultMeta: { service: 'clauseiq-api' },
  transports: [
    // Rotating file — all logs
    new DailyRotateFile({
      dirname:       LOG_DIR,
      filename:      'app-%DATE%.log',
      datePattern:   'YYYY-MM-DD',
      maxFiles:      '14d',
      maxSize:       '20m',
      zippedArchive: true,
    }),
    // Rotating file — errors only
    new DailyRotateFile({
      dirname:     LOG_DIR,
      filename:    'error-%DATE%.log',
      datePattern: 'YYYY-MM-DD',
      level:       'error',
      maxFiles:    '30d',
    }),
  ],
});

// Console output in dev
if (process.env.NODE_ENV !== 'production') {
  logger.add(new winston.transports.Console({
    format: combine(colorize(), timestamp({ format: 'HH:mm:ss' }), devFormat),
  }));
}

export default logger;
