// ══════════════════════════════════════════════
// ClauseIQ — src/models/Audit.js
// Audits + Violations + Clauses
// ══════════════════════════════════════════════

import db from '../config/database.js';

// ── Audits ────────────────────────────────────
export const AuditModel = {

  create: async ({ user_id, document_id, frameworks, scan_type }) => {
    const { rows } = await db.query(
      `INSERT INTO audits (user_id, document_id, frameworks, scan_type, status)
       VALUES ($1, $2, $3, $4, 'pending')
       RETURNING *`,
      [user_id, document_id, frameworks, scan_type]
    );
    return rows[0];
  },

  findById: async (id, userId = null) => {
    const params = [id];
    let q = `
      SELECT a.*,
             d.original_name AS document_name,
             d.page_count,
             COUNT(v.id) AS violation_count,
             COUNT(v.id) FILTER (WHERE v.risk = 'critical') AS critical_count,
             COUNT(v.id) FILTER (WHERE v.risk = 'high')     AS high_count,
             COUNT(v.id) FILTER (WHERE v.risk = 'medium')   AS medium_count,
             COUNT(v.id) FILTER (WHERE v.risk = 'low')      AS low_count
      FROM audits a
      LEFT JOIN documents d  ON d.id = a.document_id
      LEFT JOIN violations v ON v.audit_id = a.id
      WHERE a.id = $1`;
    if (userId) { q += ` AND a.user_id = $2`; params.push(userId); }
    q += ` GROUP BY a.id, d.original_name, d.page_count`;
    const { rows } = await db.query(q, params);
    return rows[0] || null;
  },

  listByUser: async (userId, { limit = 20, offset = 0 } = {}) => {
    const { rows } = await db.query(
      `SELECT a.*,
              d.original_name AS document_name,
              COUNT(v.id) AS violation_count,
              COUNT(v.id) FILTER (WHERE v.risk = 'critical') AS critical_count
       FROM audits a
       LEFT JOIN documents d  ON d.id = a.document_id
       LEFT JOIN violations v ON v.audit_id = a.id
       WHERE a.user_id = $1
       GROUP BY a.id, d.original_name
       ORDER BY a.created_at DESC
       LIMIT $2 OFFSET $3`,
      [userId, limit, offset]
    );
    return rows;
  },

  updateStatus: async (id, status, { completed_at, duration_ms, ai_confidence } = {}) => {
    const { rows } = await db.query(
      `UPDATE audits
       SET status       = $2,
           completed_at = COALESCE($3, completed_at),
           duration_ms  = COALESCE($4, duration_ms),
           ai_confidence = COALESCE($5, ai_confidence),
           updated_at   = NOW()
       WHERE id = $1
       RETURNING *`,
      [id, status, completed_at, duration_ms, ai_confidence]
    );
    return rows[0];
  },
};

// ── Clauses ───────────────────────────────────
export const ClauseModel = {

  bulkCreate: async (auditId, clauses) => {
    if (!clauses.length) return [];
    const values = clauses.map((c, i) => {
      const base = i * 5;
      return `($${base+1}, $${base+2}, $${base+3}, $${base+4}, $${base+5})`;
    }).join(', ');
    const params = clauses.flatMap(c => [auditId, c.type, c.text, c.page, c.position]);
    const { rows } = await db.query(
      `INSERT INTO clauses (audit_id, type, text, page, position)
       VALUES ${values} RETURNING *`,
      params
    );
    return rows;
  },

  findByAudit: async (auditId) => {
    const { rows } = await db.query(
      `SELECT * FROM clauses WHERE audit_id = $1 ORDER BY position`,
      [auditId]
    );
    return rows;
  },
};

// ── Violations ────────────────────────────────
export const ViolationModel = {

  bulkCreate: async (auditId, violations) => {
    if (!violations.length) return [];
    const values = violations.map((_, i) => {
      const b = i * 9;
      return `($${b+1},$${b+2},$${b+3},$${b+4},$${b+5},$${b+6},$${b+7},$${b+8},$${b+9})`;
    }).join(', ');
    const params = violations.flatMap(v => [
      auditId, v.clause_id, v.risk, v.type, v.title,
      v.snippet, v.analysis, v.framework, v.article,
    ]);
    const { rows } = await db.query(
      `INSERT INTO violations
         (audit_id, clause_id, risk, type, title, snippet, analysis, framework, article)
       VALUES ${values} RETURNING *`,
      params
    );
    return rows;
  },

  findByAudit: async (auditId, { risk, framework } = {}) => {
    let q = `
      SELECT v.*, c.text AS clause_text, c.page
      FROM violations v
      LEFT JOIN clauses c ON c.id = v.clause_id
      WHERE v.audit_id = $1`;
    const params = [auditId];
    if (risk) { q += ` AND v.risk = $${params.length+1}`; params.push(risk); }
    if (framework) { q += ` AND v.framework = $${params.length+1}`; params.push(framework); }
    q += ` ORDER BY ARRAY_POSITION(ARRAY['critical','high','medium','low'], v.risk), v.id`;
    const { rows } = await db.query(q, params);
    return rows;
  },

  updateStatus: async (violationId, userId, { status, comment }) => {
    const { rows } = await db.query(
      `UPDATE violations
       SET status = $2, resolved_by = $3, resolved_at = NOW(),
           resolution_comment = $4, updated_at = NOW()
       WHERE id = $1
       RETURNING *`,
      [violationId, status, userId, comment]
    );
    return rows[0];
  },

  addRemediation: async (violationId, steps, regulations) => {
    const { rows } = await db.query(
      `UPDATE violations
       SET remediation_steps = $2, regulation_refs = $3, updated_at = NOW()
       WHERE id = $1 RETURNING *`,
      [violationId, JSON.stringify(steps), JSON.stringify(regulations)]
    );
    return rows[0];
  },
};

export default { AuditModel, ClauseModel, ViolationModel };
