// ══════════════════════════════════════════════
// ClauseIQ — src/routes/documents.js
// POST   /api/v1/documents         — upload
// GET    /api/v1/documents         — list
// GET    /api/v1/documents/:id     — get status
// DELETE /api/v1/documents/:id     — delete
// ══════════════════════════════════════════════

import { Router } from 'express';
import { z } from 'zod';
import * as ctrl from '../controllers/documentController.js';
import { authenticate } from '../middleware/auth.js';
import { validateQuery } from '../middleware/validate.js';
import { uploadSingle, handleUpload } from '../middleware/upload.js';

const router = Router();

// All document routes require auth
router.use(authenticate);

const paginationSchema = z.object({
  limit:  z.coerce.number().int().min(1).max(100).default(20),
  offset: z.coerce.number().int().min(0).default(0),
});

router.post('/',   handleUpload(uploadSingle), ctrl.upload);
router.get ('/',   validateQuery(paginationSchema), ctrl.list);
router.get ('/:id', ctrl.get);
router.delete('/:id', ctrl.remove);

export default router;
