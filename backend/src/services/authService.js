// ══════════════════════════════════════════════
// ClauseIQ — src/services/authService.js
// Registration, login, token refresh, logout
// ══════════════════════════════════════════════

import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { v4 as uuidv4 } from 'uuid';
import UserModel from '../models/User.js';
import { ApiError } from '../utils/apiError.js';
import logger from '../utils/logger.js';

const SALT_ROUNDS = 12;

// ── Generate token pair ───────────────────────
const generateTokens = (user) => {
  const payload = { sub: user.id, email: user.email, role: user.role, plan: user.plan };

  const accessToken = jwt.sign(payload, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });

  const refreshToken = uuidv4(); // opaque token stored in DB
  return { accessToken, refreshToken };
};

// ── Register ──────────────────────────────────
export const register = async ({ name, email, password, organisation, job_title }) => {
  const existing = await UserModel.findByEmail(email);
  if (existing) throw ApiError.conflict('An account with this email already exists.');

  const password_hash = await bcrypt.hash(password, SALT_ROUNDS);
  const user = await UserModel.create({ name, email, password_hash, organisation, job_title });

  const { accessToken, refreshToken } = generateTokens(user);

  const refreshExpiry = new Date();
  refreshExpiry.setDate(refreshExpiry.getDate() + 30);
  await UserModel.saveRefreshToken(user.id, refreshToken, refreshExpiry);

  logger.info('User registered', { userId: user.id, email: user.email });

  return {
    user: { id: user.id, name: user.name, email: user.email, role: user.role, plan: user.plan },
    accessToken,
    refreshToken,
  };
};

// ── Login ─────────────────────────────────────
export const login = async ({ email, password }) => {
  const user = await UserModel.findByEmail(email);

  // Constant-time comparison even when user not found (prevent timing attacks)
  const hash = user?.password_hash || '$2b$12$invalidhashusedfortimingprotect';
  const valid = await bcrypt.compare(password, hash);

  if (!user || !valid) throw ApiError.unauthorized('Invalid email or password.');
  if (!user.is_active)  throw ApiError.forbidden('Account suspended. Contact support.');

  const { accessToken, refreshToken } = generateTokens(user);

  const refreshExpiry = new Date();
  refreshExpiry.setDate(refreshExpiry.getDate() + 30);
  await UserModel.saveRefreshToken(user.id, refreshToken, refreshExpiry);
  await UserModel.updateLastLogin(user.id);

  logger.info('User logged in', { userId: user.id });

  return {
    user: { id: user.id, name: user.name, email: user.email, role: user.role, plan: user.plan, organisation: user.organisation },
    accessToken,
    refreshToken,
  };
};

// ── Refresh access token ──────────────────────
export const refreshAccessToken = async (refreshToken) => {
  const record = await UserModel.findRefreshToken(refreshToken);
  if (!record) throw ApiError.unauthorized('Invalid or expired refresh token.');

  // Rotate: revoke old, issue new pair
  await UserModel.revokeRefreshToken(refreshToken);

  const user = { id: record.user_id, email: record.email, role: record.role, plan: record.plan };
  const tokens = generateTokens(user);

  const expiry = new Date();
  expiry.setDate(expiry.getDate() + 30);
  await UserModel.saveRefreshToken(user.id, tokens.refreshToken, expiry);

  return tokens;
};

// ── Logout ────────────────────────────────────
export const logout = async (refreshToken) => {
  if (refreshToken) await UserModel.revokeRefreshToken(refreshToken);
};
