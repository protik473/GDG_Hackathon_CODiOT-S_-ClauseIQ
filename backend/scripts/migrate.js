// ══════════════════════════════════════════════
// ClauseIQ — scripts/migrate.js
// Run: node scripts/migrate.js
// Run: node scripts/migrate.js --reset  (drops all tables first)
// ══════════════════════════════════════════════

import 'dotenv/config';
import pg from 'pg';

const { Pool } = pg;
const pool = new Pool({
  host:     process.env.DB_HOST     || 'localhost',
  port:     parseInt(process.env.DB_PORT || '5432'),
  database: process.env.DB_NAME     || 'clauseiq',
  user:     process.env.DB_USER     || 'clauseiq_user',
  password: process.env.DB_PASSWORD,
});

const RESET = process.argv.includes('--reset');

const DROP_SQL = `
  DROP TABLE IF EXISTS audit_logs     CASCADE;
  DROP TABLE IF EXISTS violations     CASCADE;
  DROP TABLE IF EXISTS clauses        CASCADE;
  DROP TABLE IF EXISTS audits         CASCADE;
  DROP TABLE IF EXISTS documents      CASCADE;
  DROP TABLE IF EXISTS refresh_tokens CASCADE;
  DROP TABLE IF EXISTS users          CASCADE;
  DROP TYPE  IF EXISTS risk_level;
  DROP TYPE  IF EXISTS audit_status;
  DROP TYPE  IF EXISTS doc_status;
  DROP TYPE  IF EXISTS user_role;
  DROP TYPE  IF EXISTS plan_type;
  DROP TYPE  IF EXISTS violation_status;
`;

const SCHEMA_SQL = `
  -- ─── Enums ────────────────────────────────────────────────────
  CREATE TYPE user_role        AS ENUM ('user','admin','superadmin');
  CREATE TYPE plan_type        AS ENUM ('starter','professional','enterprise');
  CREATE TYPE doc_status       AS ENUM ('uploaded','extracting','extracted','error');
  CREATE TYPE audit_status     AS ENUM ('pending','extracting','scanning','complete','failed');
  CREATE TYPE risk_level       AS ENUM ('critical','high','medium','low');
  CREATE TYPE violation_status AS ENUM ('open','resolved','escalated','ignored');

  -- ─── Users ────────────────────────────────────────────────────
  CREATE TABLE IF NOT EXISTS users (
    id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email            TEXT NOT NULL UNIQUE,
    name             TEXT NOT NULL,
    password_hash    TEXT NOT NULL,
    role             user_role  NOT NULL DEFAULT 'user',
    plan             plan_type  NOT NULL DEFAULT 'starter',
    organisation     TEXT,
    job_title        TEXT,
    avatar_url       TEXT,
    is_active        BOOLEAN NOT NULL DEFAULT true,
    email_verified   BOOLEAN NOT NULL DEFAULT false,
    last_login_at    TIMESTAMPTZ,
    created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at       TIMESTAMPTZ NOT NULL DEFAULT NOW()
  );
  CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);

  -- ─── Refresh Tokens ───────────────────────────────────────────
  CREATE TABLE IF NOT EXISTS refresh_tokens (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id     UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    token       TEXT NOT NULL UNIQUE,
    revoked     BOOLEAN NOT NULL DEFAULT false,
    expires_at  TIMESTAMPTZ NOT NULL,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
  );
  CREATE INDEX IF NOT EXISTS idx_refresh_tokens_token   ON refresh_tokens(token);
  CREATE INDEX IF NOT EXISTS idx_refresh_tokens_user_id ON refresh_tokens(user_id);

  -- ─── Documents ────────────────────────────────────────────────
  CREATE TABLE IF NOT EXISTS documents (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id         UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    original_name   TEXT NOT NULL,
    stored_name     TEXT NOT NULL,
    file_path       TEXT NOT NULL,
    file_size       BIGINT NOT NULL,
    mime_type       TEXT NOT NULL,
    page_count      INT,
    extracted_text  TEXT,
    status          doc_status NOT NULL DEFAULT 'uploaded',
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
  );
  CREATE INDEX IF NOT EXISTS idx_documents_user_id ON documents(user_id);

  -- ─── Audits ───────────────────────────────────────────────────
  CREATE TABLE IF NOT EXISTS audits (
    id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id        UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    document_id    UUID NOT NULL REFERENCES documents(id) ON DELETE CASCADE,
    frameworks     TEXT[] NOT NULL DEFAULT ARRAY['GDPR'],
    scan_type      TEXT NOT NULL DEFAULT 'full',
    status         audit_status NOT NULL DEFAULT 'pending',
    ai_confidence  NUMERIC(5,2),
    duration_ms    INT,
    completed_at   TIMESTAMPTZ,
    created_at     TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at     TIMESTAMPTZ NOT NULL DEFAULT NOW()
  );
  CREATE INDEX IF NOT EXISTS idx_audits_user_id     ON audits(user_id);
  CREATE INDEX IF NOT EXISTS idx_audits_document_id ON audits(document_id);
  CREATE INDEX IF NOT EXISTS idx_audits_status      ON audits(status);

  -- ─── Clauses ──────────────────────────────────────────────────
  CREATE TABLE IF NOT EXISTS clauses (
    id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    audit_id   UUID NOT NULL REFERENCES audits(id) ON DELETE CASCADE,
    type       TEXT NOT NULL,           -- 'retention','consent','transfer','rights','security','governance'
    text       TEXT NOT NULL,
    page       INT,
    position   INT NOT NULL DEFAULT 0,  -- order in document
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  );
  CREATE INDEX IF NOT EXISTS idx_clauses_audit_id ON clauses(audit_id);

  -- ─── Violations ───────────────────────────────────────────────
  CREATE TABLE IF NOT EXISTS violations (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    audit_id            UUID NOT NULL REFERENCES audits(id) ON DELETE CASCADE,
    clause_id           UUID REFERENCES clauses(id) ON DELETE SET NULL,
    risk                risk_level       NOT NULL,
    status              violation_status NOT NULL DEFAULT 'open',
    type                TEXT NOT NULL,
    title               TEXT NOT NULL,
    snippet             TEXT NOT NULL,
    analysis            TEXT NOT NULL,
    framework           TEXT NOT NULL,
    article             TEXT NOT NULL,
    remediation_steps   JSONB,
    regulation_refs     JSONB,
    resolved_by         UUID REFERENCES users(id) ON DELETE SET NULL,
    resolved_at         TIMESTAMPTZ,
    resolution_comment  TEXT,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
  );
  CREATE INDEX IF NOT EXISTS idx_violations_audit_id ON violations(audit_id);
  CREATE INDEX IF NOT EXISTS idx_violations_risk      ON violations(risk);
  CREATE INDEX IF NOT EXISTS idx_violations_status    ON violations(status);

  -- ─── Audit Logs (immutable activity trail) ────────────────────
  CREATE TABLE IF NOT EXISTS audit_logs (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id     UUID REFERENCES users(id) ON DELETE SET NULL,
    action      TEXT NOT NULL,           -- 'violation.resolved','audit.started', etc.
    entity_type TEXT,                    -- 'violation','audit','document'
    entity_id   UUID,
    metadata    JSONB,
    ip_address  INET,
    user_agent  TEXT,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
  );
  CREATE INDEX IF NOT EXISTS idx_audit_logs_user_id     ON audit_logs(user_id);
  CREATE INDEX IF NOT EXISTS idx_audit_logs_action      ON audit_logs(action);
  CREATE INDEX IF NOT EXISTS idx_audit_logs_created_at  ON audit_logs(created_at DESC);

  -- ─── updated_at trigger ───────────────────────────────────────
  CREATE OR REPLACE FUNCTION set_updated_at()
  RETURNS TRIGGER AS $$
  BEGIN NEW.updated_at = NOW(); RETURN NEW; END;
  $$ LANGUAGE plpgsql;

  DO $$ DECLARE tbl TEXT;
  BEGIN
    FOREACH tbl IN ARRAY ARRAY['users','documents','audits','violations'] LOOP
      EXECUTE format('
        DROP TRIGGER IF EXISTS trg_updated_at ON %I;
        CREATE TRIGGER trg_updated_at
        BEFORE UPDATE ON %I
        FOR EACH ROW EXECUTE FUNCTION set_updated_at();
      ', tbl, tbl);
    END LOOP;
  END $$;
`;

async function migrate() {
  const client = await pool.connect();
  try {
    console.log('🔌 Connected to PostgreSQL');

    if (RESET) {
      console.log('⚠️  Dropping all tables (--reset mode)...');
      await client.query(DROP_SQL);
      console.log('✓  Tables dropped');
    }

    console.log('📦 Running migrations...');
    await client.query(SCHEMA_SQL);
    console.log('✅ Migration complete — all tables created');

  } catch (err) {
    console.error('❌ Migration failed:', err.message);
    process.exit(1);
  } finally {
    client.release();
    await pool.end();
  }
}

migrate();
