// ══════════════════════════════════════════════
// ClauseIQ — src/controllers/documentController.js
// ══════════════════════════════════════════════

import * as documentService from '../services/documentService.js';
import DocumentModel from '../models/Document.js';
import { ok, created, noContent } from '../utils/apiResponse.js';
import { ApiError } from '../utils/apiError.js';

// POST /documents — upload a document
export const upload = async (req, res) => {
  if (!req.file) throw ApiError.badRequest('No file uploaded.');
  const doc = await documentService.createDocument(req.user.id, req.file);
  created(res, {
    id:            doc.id,
    original_name: doc.original_name,
    file_size:     doc.file_size,
    mime_type:     doc.mime_type,
    status:        doc.status,
    created_at:    doc.created_at,
  });
};

// GET /documents — list user's documents
export const list = async (req, res) => {
  const { limit = 20, offset = 0 } = req.query;
  const docs = await DocumentModel.listByUser(req.user.id, {
    limit:  parseInt(limit),
    offset: parseInt(offset),
  });
  ok(res, docs, { limit, offset });
};

// GET /documents/:id — get document status
export const get = async (req, res) => {
  const doc = await DocumentModel.findById(req.params.id, req.user.id);
  if (!doc) throw ApiError.notFound('Document');
  ok(res, {
    id:            doc.id,
    original_name: doc.original_name,
    file_size:     doc.file_size,
    page_count:    doc.page_count,
    status:        doc.status,
    audit_count:   doc.audit_count,
    created_at:    doc.created_at,
  });
};

// DELETE /documents/:id
export const remove = async (req, res) => {
  const doc = await DocumentModel.delete(req.params.id, req.user.id);
  if (!doc) throw ApiError.notFound('Document');
  await documentService.deleteDocumentFile(doc.file_path);
  noContent(res);
};
