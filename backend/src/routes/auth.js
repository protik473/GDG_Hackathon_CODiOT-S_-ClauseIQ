// ══════════════════════════════════════════════
// ClauseIQ — src/routes/auth.js
// POST /api/v1/auth/register
// POST /api/v1/auth/login
// POST /api/v1/auth/refresh
// POST /api/v1/auth/logout
// GET  /api/v1/auth/me
// PUT  /api/v1/auth/me
// ══════════════════════════════════════════════

import { Router } from 'express';
import { z } from 'zod';
import * as ctrl from '../controllers/authController.js';
import { authenticate } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';
import rateLimit from 'express-rate-limit';

const router = Router();

// Strict rate limit on auth endpoints
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,   // 15 min
  max:      parseInt(process.env.RATE_LIMIT_AUTH_MAX || '10'),
  message:  { success: false, error: { message: 'Too many attempts. Try again in 15 minutes.' } },
  standardHeaders: true,
  legacyHeaders:   false,
});

// ── Zod schemas ───────────────────────────────
const registerSchema = z.object({
  name:         z.string().min(2).max(100),
  email:        z.string().email(),
  password:     z.string().min(8).max(128)
                 .regex(/[A-Z]/, 'Password must contain an uppercase letter')
                 .regex(/[0-9]/, 'Password must contain a number'),
  organisation: z.string().max(200).optional(),
  job_title:    z.string().max(100).optional(),
});

const loginSchema = z.object({
  email:    z.string().email(),
  password: z.string().min(1),
});

const refreshSchema = z.object({
  refreshToken: z.string().uuid(),
});

const profileSchema = z.object({
  name:         z.string().min(2).max(100).optional(),
  organisation: z.string().max(200).optional(),
  job_title:    z.string().max(100).optional(),
});

// ── Routes ────────────────────────────────────
router.post('/register', authLimiter, validateBody(registerSchema), ctrl.register);
router.post('/login',    authLimiter, validateBody(loginSchema),    ctrl.login);
router.post('/refresh',              validateBody(refreshSchema),   ctrl.refresh);
router.post('/logout',                                              ctrl.logout);
router.get ('/me',       authenticate,                             ctrl.me);
router.put ('/me',       authenticate, validateBody(profileSchema), ctrl.updateProfile);

export default router;
