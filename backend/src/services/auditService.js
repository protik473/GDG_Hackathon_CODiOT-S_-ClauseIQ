// ══════════════════════════════════════════════
// ClauseIQ — src/services/auditService.js
// Full audit pipeline orchestrator
// Document → Extract Text → AI Clauses → AI Violations → Store
// ══════════════════════════════════════════════

import { AuditModel, ClauseModel, ViolationModel } from '../models/Audit.js';
import DocumentModel from '../models/Document.js';
import { extractClauses, analyseClauses } from './aiService.js';
import { ApiError } from '../utils/apiError.js';
import logger from '../utils/logger.js';
import db from '../config/database.js';

// ── Valid frameworks ───────────────────────────
const VALID_FRAMEWORKS = ['GDPR','CCPA','HIPAA','ISO 27001','PECR','SOC 2','PCI-DSS','PDPA'];

// ── Plan limits ───────────────────────────────
const PLAN_LIMITS = {
  starter:      { auditsPerMonth: 3,  frameworks: ['GDPR','CCPA'] },
  professional: { auditsPerMonth: null, frameworks: VALID_FRAMEWORKS },
  enterprise:   { auditsPerMonth: null, frameworks: VALID_FRAMEWORKS },
};

// ── Create and run a full audit ───────────────
export const runAudit = async ({ userId, documentId, frameworks, scanType, userPlan }) => {
  // Validate frameworks against plan
  const allowed = PLAN_LIMITS[userPlan]?.frameworks || ['GDPR','CCPA'];
  const validFrameworks = frameworks.filter(f => VALID_FRAMEWORKS.includes(f) && allowed.includes(f));
  if (!validFrameworks.length) throw ApiError.badRequest('No valid frameworks selected for your plan.');

  // Check monthly audit limit for starter plan
  if (userPlan === 'starter') {
    const { rows } = await db.query(
      `SELECT COUNT(*) FROM audits
       WHERE user_id = $1
         AND created_at > date_trunc('month', NOW())`,
      [userId]
    );
    if (parseInt(rows[0].count) >= 3) {
      throw ApiError.forbidden('Monthly audit limit reached (3/3). Upgrade to Professional for unlimited audits.');
    }
  }

  // Fetch document
  const doc = await DocumentModel.findById(documentId, userId);
  if (!doc)                           throw ApiError.notFound('Document');
  if (doc.status !== 'extracted')     throw ApiError.unprocessable('Document text not yet extracted. Please wait a moment and retry.');
  if (!doc.extracted_text?.length)    throw ApiError.unprocessable('Document has no extractable text.');

  // Create audit record
  const audit = await AuditModel.create({
    user_id:     userId,
    document_id: documentId,
    frameworks:  validFrameworks,
    scan_type:   scanType || 'full',
  });

  logger.info('Audit started', { auditId: audit.id, userId, frameworks: validFrameworks });

  // Run pipeline (async — returns audit id immediately, processes in background)
  runAuditPipeline(audit.id, doc.extracted_text, validFrameworks).catch((err) => {
    logger.error('Audit pipeline failed', { auditId: audit.id, error: err.message });
    AuditModel.updateStatus(audit.id, 'failed');
  });

  return { auditId: audit.id, status: 'pending', message: 'Audit started. Poll /audits/:id for status.' };
};

// ── Pipeline (runs in background) ────────────
const runAuditPipeline = async (auditId, documentText, frameworks) => {
  const startedAt = Date.now();

  try {
    // Phase 1: Extract clauses
    await AuditModel.updateStatus(auditId, 'extracting');
    const rawClauses = await extractClauses(documentText, frameworks);
    const storedClauses = await ClauseModel.bulkCreate(auditId, rawClauses);
    logger.info('Pipeline: clauses stored', { auditId, count: storedClauses.length });

    // Phase 2: AI analysis — batch in groups of 15 to stay within context limits
    await AuditModel.updateStatus(auditId, 'scanning');
    const batchSize = 15;
    const allViolations = [];
    let totalConfidence = 0;
    let batches = 0;

    for (let i = 0; i < storedClauses.length; i += batchSize) {
      const batch = storedClauses.slice(i, i + batchSize);
      const { violations, confidence } = await analyseClauses(batch, frameworks);

      // Map AI violation back to stored clause IDs
      const mapped = violations.map(v => {
        const clause = storedClauses[v.clause_index - 1] || storedClauses[i];
        return { ...v, clause_id: clause?.id || null };
      });

      allViolations.push(...mapped);
      totalConfidence += confidence;
      batches++;
    }

    // Phase 3: Store violations
    const storedViolations = await ViolationModel.bulkCreate(auditId, allViolations);
    logger.info('Pipeline: violations stored', { auditId, count: storedViolations.length });

    // Add remediation steps to each violation
    for (const v of storedViolations) {
      if (v.remediation_steps || v.is_compliant) continue;
      const violation = allViolations.find(av => av.title === v.title);
      if (violation?.remediation_steps) {
        await ViolationModel.addRemediation(v.id, violation.remediation_steps, violation.regulation_refs);
      }
    }

    // Phase 4: Mark complete
    const duration = Date.now() - startedAt;
    const avgConfidence = batches > 0 ? totalConfidence / batches : 0;

    await AuditModel.updateStatus(auditId, 'complete', {
      completed_at:  new Date(),
      duration_ms:   duration,
      ai_confidence: parseFloat(avgConfidence.toFixed(2)),
    });

    logger.info('Audit pipeline complete', { auditId, duration, violations: storedViolations.length });

  } catch (err) {
    await AuditModel.updateStatus(auditId, 'failed');
    throw err;
  }
};

// ── Get full audit with violations ────────────
export const getAuditDetails = async (auditId, userId) => {
  const audit = await AuditModel.findById(auditId, userId);
  if (!audit) throw ApiError.notFound('Audit');

  const violations = await ViolationModel.findByAudit(auditId);
  const clauses    = await ClauseModel.findByAudit(auditId);

  return { audit, violations, clauses };
};

// ── Resolve / escalate a violation ────────────
export const updateViolationStatus = async (violationId, userId, { action, comment }) => {
  const statusMap = { resolve: 'resolved', escalate: 'escalated', ignore: 'ignored' };
  const status = statusMap[action];
  if (!status) throw ApiError.badRequest(`Invalid action: ${action}. Use resolve|escalate|ignore.`);

  const violation = await ViolationModel.updateStatus(violationId, userId, { status, comment });
  if (!violation) throw ApiError.notFound('Violation');

  // Log to audit trail
  await db.query(
    `INSERT INTO audit_logs (user_id, action, entity_type, entity_id, metadata)
     VALUES ($1, $2, 'violation', $3, $4)`,
    [userId, `violation.${action}d`, violationId, JSON.stringify({ comment })]
  );

  return violation;
};
