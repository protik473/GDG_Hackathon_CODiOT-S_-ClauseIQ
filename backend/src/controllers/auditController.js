// ══════════════════════════════════════════════
// ClauseIQ — src/controllers/auditController.js
// ══════════════════════════════════════════════

import * as auditService from '../services/auditService.js';
import { AuditModel } from '../models/Audit.js';
import { ok, created } from '../utils/apiResponse.js';
import { ApiError } from '../utils/apiError.js';

// POST /audits — start a new audit
export const create = async (req, res) => {
  const { documentId, frameworks, scanType } = req.body;
  const result = await auditService.runAudit({
    userId:     req.user.id,
    documentId,
    frameworks: frameworks || ['GDPR'],
    scanType,
    userPlan:   req.user.plan,
  });
  created(res, result);
};

// GET /audits — list user's audits
export const list = async (req, res) => {
  const { limit = 20, offset = 0 } = req.query;
  const audits = await AuditModel.listByUser(req.user.id, {
    limit:  parseInt(limit),
    offset: parseInt(offset),
  });
  ok(res, audits, { limit, offset });
};

// GET /audits/:id — get audit + violations
export const get = async (req, res) => {
  const data = await auditService.getAuditDetails(req.params.id, req.user.id);
  ok(res, data);
};

// GET /audits/:id/status — lightweight poll for scan progress
export const status = async (req, res) => {
  const audit = await AuditModel.findById(req.params.id, req.user.id);
  if (!audit) throw ApiError.notFound('Audit');
  ok(res, {
    id:              audit.id,
    status:          audit.status,
    violation_count: parseInt(audit.violation_count) || 0,
    critical_count:  parseInt(audit.critical_count)  || 0,
    high_count:      parseInt(audit.high_count)      || 0,
    medium_count:    parseInt(audit.medium_count)    || 0,
    low_count:       parseInt(audit.low_count)       || 0,
    ai_confidence:   audit.ai_confidence,
    duration_ms:     audit.duration_ms,
    completed_at:    audit.completed_at,
  });
};

// PATCH /audits/:auditId/violations/:id — resolve / escalate
export const updateViolation = async (req, res) => {
  const { action, comment } = req.body;
  const violation = await auditService.updateViolationStatus(
    req.params.id,
    req.user.id,
    { action, comment }
  );
  ok(res, violation);
};
