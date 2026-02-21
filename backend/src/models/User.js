// ══════════════════════════════════════════════
// ClauseIQ — src/models/User.js
// ══════════════════════════════════════════════

import db from '../config/database.js';

export const UserModel = {

  findById: async (id) => {
    const { rows } = await db.query(
      `SELECT id, email, name, role, plan, organisation, job_title,
              is_active, email_verified, created_at, last_login_at
       FROM users WHERE id = $1`,
      [id]
    );
    return rows[0] || null;
  },

  findByEmail: async (email) => {
    const { rows } = await db.query(
      `SELECT * FROM users WHERE email = $1`,
      [email.toLowerCase().trim()]
    );
    return rows[0] || null;
  },

  create: async ({ name, email, password_hash, organisation, job_title, plan = 'starter' }) => {
    const { rows } = await db.query(
      `INSERT INTO users (name, email, password_hash, organisation, job_title, plan)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING id, email, name, role, plan, organisation, created_at`,
      [name, email.toLowerCase().trim(), password_hash, organisation, job_title, plan]
    );
    return rows[0];
  },

  updateLastLogin: async (id) => {
    await db.query(
      `UPDATE users SET last_login_at = NOW() WHERE id = $1`,
      [id]
    );
  },

  updateProfile: async (id, { name, organisation, job_title }) => {
    const { rows } = await db.query(
      `UPDATE users SET name = $2, organisation = $3, job_title = $4, updated_at = NOW()
       WHERE id = $1
       RETURNING id, email, name, organisation, job_title`,
      [id, name, organisation, job_title]
    );
    return rows[0];
  },

  updatePassword: async (id, password_hash) => {
    await db.query(
      `UPDATE users SET password_hash = $2, updated_at = NOW() WHERE id = $1`,
      [id, password_hash]
    );
  },

  saveRefreshToken: async (userId, token, expiresAt) => {
    await db.query(
      `INSERT INTO refresh_tokens (user_id, token, expires_at)
       VALUES ($1, $2, $3)`,
      [userId, token, expiresAt]
    );
  },

  findRefreshToken: async (token) => {
    const { rows } = await db.query(
      `SELECT rt.*, u.id AS user_id, u.email, u.role, u.plan, u.is_active
       FROM refresh_tokens rt
       JOIN users u ON u.id = rt.user_id
       WHERE rt.token = $1 AND rt.expires_at > NOW() AND rt.revoked = false`,
      [token]
    );
    return rows[0] || null;
  },

  revokeRefreshToken: async (token) => {
    await db.query(
      `UPDATE refresh_tokens SET revoked = true WHERE token = $1`,
      [token]
    );
  },
};

export default UserModel;
