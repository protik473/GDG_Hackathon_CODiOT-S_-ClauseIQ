// ══════════════════════════════════════════════
// ClauseIQ — src/config/database.js
// PostgreSQL connection pool via node-postgres
// ══════════════════════════════════════════════

import pg from 'pg';
import logger from '../utils/logger.js';

const { Pool } = pg;

const pool = new Pool({
  host:               process.env.DB_HOST     || 'localhost',
  port:               parseInt(process.env.DB_PORT || '5432'),
  database:           process.env.DB_NAME     || 'clauseiq',
  user:               process.env.DB_USER     || 'clauseiq_user',
  password:           process.env.DB_PASSWORD,
  max:                parseInt(process.env.DB_POOL_MAX || '20'),
  idleTimeoutMillis:  parseInt(process.env.DB_POOL_IDLE_TIMEOUT || '30000'),
  connectionTimeoutMillis: parseInt(process.env.DB_POOL_CONN_TIMEOUT || '2000'),
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false,
});

// Log pool errors (they would otherwise be silent)
pool.on('error', (err) => {
  logger.error('Unexpected PostgreSQL pool error', { error: err.message });
});

// ── query helper ─────────────────────────────
// Usage: const { rows } = await db.query('SELECT ...', [params])
export const db = {
  query: (text, params) => pool.query(text, params),

  // transaction helper — pass async callback receiving client
  transaction: async (callback) => {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      const result = await callback(client);
      await client.query('COMMIT');
      return result;
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  },

  // health check
  ping: async () => {
    const { rows } = await pool.query('SELECT NOW() AS now');
    return rows[0].now;
  },
};

export default db;
