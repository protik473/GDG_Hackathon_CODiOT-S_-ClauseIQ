// ══════════════════════════════════════════════
// ClauseIQ — src/services/documentService.js
// Parse uploaded files → extract raw text
// Supports PDF, DOCX, TXT
// ══════════════════════════════════════════════

import fs from 'fs/promises';
import path from 'path';
import pdfParse from 'pdf-parse';
import mammoth from 'mammoth';
import DocumentModel from '../models/Document.js';
import { ApiError } from '../utils/apiError.js';
import logger from '../utils/logger.js';

// ── Extract raw text from file ────────────────
export const extractText = async (filePath, mimeType) => {
  const buffer = await fs.readFile(filePath);

  if (mimeType === 'application/pdf') {
    const result = await pdfParse(buffer);
    return { text: result.text, pageCount: result.numpages };
  }

  if (
    mimeType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
    mimeType === 'application/msword'
  ) {
    const result = await mammoth.extractRawText({ buffer });
    return { text: result.value, pageCount: null };
  }

  if (mimeType === 'text/plain') {
    return { text: buffer.toString('utf-8'), pageCount: null };
  }

  throw ApiError.unprocessable(`Unsupported file type: ${mimeType}`);
};

// ── Create document record + trigger extraction
export const createDocument = async (userId, file) => {
  const doc = await DocumentModel.create({
    user_id:       userId,
    original_name: file.originalname,
    stored_name:   file.filename,
    file_path:     file.path,
    file_size:     file.size,
    mime_type:     file.mimetype,
    page_count:    null,
  });

  // Extract text asynchronously (don't await — return doc immediately)
  extractAndStore(doc.id, file.path, file.mimetype).catch((err) => {
    logger.error('Background text extraction failed', { docId: doc.id, error: err.message });
    DocumentModel.updateStatus(doc.id, 'error');
  });

  return doc;
};

// ── Background extraction ─────────────────────
const extractAndStore = async (docId, filePath, mimeType) => {
  await DocumentModel.updateStatus(docId, 'extracting');
  const { text, pageCount } = await extractText(filePath, mimeType);
  await DocumentModel.updateStatus(docId, 'extracted', text);
  if (pageCount) {
    await DocumentModel.query(
      'UPDATE documents SET page_count = $2 WHERE id = $1',
      [docId, pageCount]
    );
  }
  logger.info('Document text extracted', { docId, chars: text.length });
};

// ── Delete document file from disk ────────────
export const deleteDocumentFile = async (filePath) => {
  try {
    await fs.unlink(filePath);
    logger.info('Document file deleted', { filePath });
  } catch (err) {
    logger.warn('Could not delete file', { filePath, error: err.message });
  }
};
