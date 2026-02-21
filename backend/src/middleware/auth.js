// ══════════════════════════════════════════════
// ClauseIQ — src/middleware/auth.js
// JWT authentication + role-based access control
// ══════════════════════════════════════════════

import jwt from 'jsonwebtoken';
import { ApiError } from '../utils/apiError.js';
import db from '../config/database.js';

// ── Verify JWT and attach user to req ────────
export const authenticate = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader?.startsWith('Bearer ')) {
      throw ApiError.unauthorized('No token provided.');
    }

    const token = authHeader.slice(7);
    const payload = jwt.verify(token, process.env.JWT_SECRET);

    // Fetch fresh user from DB (catches deleted/suspended accounts)
    const { rows } = await db.query(
      'SELECT id, email, name, role, plan, is_active FROM users WHERE id = $1',
      [payload.sub]
    );

    if (!rows.length || !rows[0].is_active) {
      throw ApiError.unauthorized('Account not found or deactivated.');
    }

    req.user = rows[0];
    next();
  } catch (err) {
    next(err);
  }
};

// ── Role guard — use after authenticate ──────
export const requireRole = (...roles) => (req, res, next) => {
  if (!req.user) return next(ApiError.unauthorized());
  if (!roles.includes(req.user.role)) {
    return next(ApiError.forbidden('Insufficient permissions.'));
  }
  next();
};

// ── Plan guard — enforce feature gating ──────
export const requirePlan = (...plans) => (req, res, next) => {
  if (!req.user) return next(ApiError.unauthorized());
  if (!plans.includes(req.user.plan)) {
    return next(ApiError.forbidden(
      `This feature requires one of: ${plans.join(', ')} plan.`
    ));
  }
  next();
};

// ── Optional auth (does not fail if no token) ─
export const optionalAuth = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader?.startsWith('Bearer ')) return next();

    const token = authHeader.slice(7);
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    const { rows } = await db.query(
      'SELECT id, email, name, role, plan FROM users WHERE id = $1 AND is_active = true',
      [payload.sub]
    );
    if (rows.length) req.user = rows[0];
  } catch (_) { /* ignore — optional */ }
  next();
};
