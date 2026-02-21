// ══════════════════════════════════════════════
// ClauseIQ — src/server.js
// Express application entry point
// ══════════════════════════════════════════════

import 'dotenv/config';
import 'express-async-errors';
import express      from 'express';
import cors         from 'cors';
import helmet       from 'helmet';
import morgan       from 'morgan';
import compression  from 'compression';
import rateLimit    from 'express-rate-limit';
import path         from 'path';
import { fileURLToPath } from 'url';

import routes        from './routes/index.js';
import errorHandler  from './middleware/errorHandler.js';
import { connectRedis } from './config/redis.js';
import db            from './config/database.js';
import logger        from './utils/logger.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app       = express();
const PORT      = parseInt(process.env.PORT || '4000');
const API_BASE  = `/api/${process.env.API_VERSION || 'v1'}`;

// ── Security ──────────────────────────────────
app.use(helmet({
  crossOriginResourcePolicy: { policy: 'cross-origin' }, // allow file serving
}));

// ── CORS ──────────────────────────────────────
const ALLOWED_ORIGINS = [
  process.env.FRONTEND_URL || 'http://localhost:3000',
  'https://clauseiq.com',
  'https://www.clauseiq.com',
];

app.use(cors({
  origin: (origin, cb) => {
    // allow no-origin (mobile, curl, Postman)
    if (!origin || ALLOWED_ORIGINS.includes(origin)) return cb(null, true);
    cb(new Error(`CORS: origin ${origin} not allowed`));
  },
  credentials:      true,
  allowedHeaders:   ['Content-Type','Authorization'],
  exposedHeaders:   ['X-Total-Count'],
}));

// ── Body parsing ──────────────────────────────
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));
app.use(compression());

// ── HTTP logging ──────────────────────────────
app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev', {
  stream: { write: (msg) => logger.http(msg.trim()) },
}));

// ── Global rate limiting ──────────────────────
app.use(rateLimit({
  windowMs:  parseInt(process.env.RATE_LIMIT_WINDOW_MS || String(15 * 60 * 1000)),
  max:       parseInt(process.env.RATE_LIMIT_MAX_REQUESTS || '100'),
  standardHeaders: true,
  legacyHeaders:   false,
  message:   { success: false, error: { message: 'Too many requests. Please slow down.' } },
}));

// ── Trust proxy (for correct IP behind load balancer) ──
app.set('trust proxy', 1);

// ── Routes ────────────────────────────────────
app.use(API_BASE, routes);

// ── Serve uploaded files (dev only — use CDN/S3 in production) ──
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// ── Root ──────────────────────────────────────
app.get('/', (req, res) => {
  res.json({
    service:     'ClauseIQ API',
    version:     process.env.API_VERSION || 'v1',
    docs:        `${API_BASE}/health`,
    environment: process.env.NODE_ENV,
  });
});

// ── Global error handler (must be last) ───────
app.use(errorHandler);

// ── Start server ──────────────────────────────
const start = async () => {
  try {
    // Verify DB connection
    const dbTime = await db.ping();
    logger.info(`PostgreSQL connected (${dbTime})`);

    // Connect Redis (non-fatal — app works without it)
    try {
      await connectRedis();
    } catch (err) {
      logger.warn('Redis not available — caching disabled', { error: err.message });
    }

    app.listen(PORT, () => {
      logger.info(`ClauseIQ API running`, {
        port:        PORT,
        base:        API_BASE,
        environment: process.env.NODE_ENV || 'development',
      });
      console.log(`\n🚀 ClauseIQ API → http://localhost:${PORT}${API_BASE}\n`);
    });
  } catch (err) {
    logger.error('Failed to start server', { error: err.message });
    process.exit(1);
  }
};

// ── Graceful shutdown ─────────────────────────
const shutdown = async (signal) => {
  logger.info(`${signal} received — shutting down gracefully`);
  process.exit(0);
};
process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT',  () => shutdown('SIGINT'));
process.on('uncaughtException',  (err) => { logger.error('Uncaught exception',  { error: err.message, stack: err.stack }); process.exit(1); });
process.on('unhandledRejection', (err) => { logger.error('Unhandled rejection', { error: err?.message }); process.exit(1); });

start();

export default app;
