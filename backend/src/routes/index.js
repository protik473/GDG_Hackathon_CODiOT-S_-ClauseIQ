// ══════════════════════════════════════════════
// ClauseIQ — src/routes/index.js
// Master API router — mounts all route modules
// All routes are prefixed: /api/v1
// ══════════════════════════════════════════════

import { Router } from 'express';
import authRoutes     from './auth.js';
import documentRoutes from './documents.js';
import auditRoutes    from './audits.js';
import db             from '../config/database.js';
import { ok }         from '../utils/apiResponse.js';

const router = Router();

// ── Health check ──────────────────────────────
router.get('/health', async (req, res) => {
  try {
    const dbTime = await db.ping();
    ok(res, {
      status:    'ok',
      version:   process.env.API_VERSION || 'v1',
      timestamp: new Date().toISOString(),
      db:        { status: 'connected', time: dbTime },
      uptime:    Math.floor(process.uptime()) + 's',
    });
  } catch (err) {
    res.status(503).json({
      success: false,
      error:   { message: 'Service unavailable', detail: err.message },
    });
  }
});

// ── API routes ────────────────────────────────
router.use('/auth',      authRoutes);
router.use('/documents', documentRoutes);
router.use('/audits',    auditRoutes);

// ── Catch-all for unknown API routes ─────────
router.all('*', (req, res) => {
  res.status(404).json({
    success: false,
    error: {
      message: `Route ${req.method} /api/v1${req.path} not found.`,
      available: [
        'POST   /api/v1/auth/register',
        'POST   /api/v1/auth/login',
        'GET    /api/v1/auth/me',
        'POST   /api/v1/documents',
        'GET    /api/v1/documents',
        'GET    /api/v1/documents/:id',
        'POST   /api/v1/audits',
        'GET    /api/v1/audits',
        'GET    /api/v1/audits/:id',
        'GET    /api/v1/audits/:id/status',
        'GET    /api/v1/audits/:id/report',
        'PATCH  /api/v1/audits/:id/violations/:vid',
      ],
    },
  });
});

export default router;
