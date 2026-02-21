// ══════════════════════════════════════════════
// ClauseIQ — src/models/Document.js
// Uploaded policy documents
// ══════════════════════════════════════════════

import db from '../config/database.js';

export const DocumentModel = {

  create: async ({ user_id, original_name, stored_name, file_path, file_size, mime_type, page_count }) => {
    const { rows } = await db.query(
      `INSERT INTO documents
         (user_id, original_name, stored_name, file_path, file_size, mime_type, page_count, status)
       VALUES ($1,$2,$3,$4,$5,$6,$7,'uploaded')
       RETURNING *`,
      [user_id, original_name, stored_name, file_path, file_size, mime_type, page_count]
    );
    return rows[0];
  },

  findById: async (id, userId = null) => {
    const params = [id];
    let q = `SELECT * FROM documents WHERE id = $1`;
    if (userId) { q += ` AND user_id = $2`; params.push(userId); }
    const { rows } = await db.query(q, params);
    return rows[0] || null;
  },

  listByUser: async (userId, { limit = 20, offset = 0 } = {}) => {
    const { rows } = await db.query(
      `SELECT d.*, COUNT(a.id) AS audit_count
       FROM documents d
       LEFT JOIN audits a ON a.document_id = d.id
       WHERE d.user_id = $1
       GROUP BY d.id
       ORDER BY d.created_at DESC
       LIMIT $2 OFFSET $3`,
      [userId, limit, offset]
    );
    return rows;
  },

  updateStatus: async (id, status, extractedText = null) => {
    const { rows } = await db.query(
      `UPDATE documents
       SET status = $2,
           extracted_text = COALESCE($3, extracted_text),
           updated_at = NOW()
       WHERE id = $1
       RETURNING *`,
      [id, status, extractedText]
    );
    return rows[0];
  },

  delete: async (id, userId) => {
    const { rows } = await db.query(
      `DELETE FROM documents WHERE id = $1 AND user_id = $2 RETURNING file_path`,
      [id, userId]
    );
    return rows[0] || null;
  },
};

export default DocumentModel;
