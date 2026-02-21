// ══════════════════════════════════════════════
// ClauseIQ — src/routes/audits.js
// POST  /api/v1/audits                     — start audit
// GET   /api/v1/audits                     — list audits
// GET   /api/v1/audits/:id                 — get audit + violations
// GET   /api/v1/audits/:id/status          — poll status
// GET   /api/v1/audits/:id/report          — HTML/PDF report
// PATCH /api/v1/audits/:id/violations/:vid — resolve/escalate
// ══════════════════════════════════════════════

import { Router } from 'express';
import { z } from 'zod';
import * as ctrl         from '../controllers/auditController.js';
import * as reportCtrl   from '../controllers/reportController.js';
import { authenticate }  from '../middleware/auth.js';
import { validateBody, validateQuery } from '../middleware/validate.js';

const router = Router();
router.use(authenticate);

const VALID_FRAMEWORKS = ['GDPR','CCPA','HIPAA','ISO 27001','PECR','SOC 2','PCI-DSS','PDPA'];

const createAuditSchema = z.object({
  documentId: z.string().uuid('documentId must be a valid UUID'),
  frameworks: z.array(z.enum(VALID_FRAMEWORKS)).min(1).max(8).default(['GDPR']),
  scanType:   z.enum(['full','quick']).default('full'),
});

const violationActionSchema = z.object({
  action:  z.enum(['resolve','escalate','ignore']),
  comment: z.string().max(500).optional(),
});

const paginationSchema = z.object({
  limit:  z.coerce.number().int().min(1).max(100).default(20),
  offset: z.coerce.number().int().min(0).default(0),
});

const reportQuerySchema = z.object({
  format: z.enum(['html','pdf']).default('html'),
});

router.post ('/',                         validateBody(createAuditSchema),    ctrl.create);
router.get  ('/',                         validateQuery(paginationSchema),    ctrl.list);
router.get  ('/:id',                                                          ctrl.get);
router.get  ('/:id/status',                                                   ctrl.status);
router.get  ('/:id/report',               validateQuery(reportQuerySchema),   reportCtrl.generate);
router.patch('/:id/violations/:vid',      validateBody(violationActionSchema), ctrl.updateViolation);

export default router;
