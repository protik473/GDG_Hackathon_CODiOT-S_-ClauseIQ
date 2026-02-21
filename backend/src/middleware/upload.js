// ══════════════════════════════════════════════
// ClauseIQ — src/middleware/upload.js
// Multer configuration for policy document uploads
// Accepts: PDF, DOCX, DOC, TXT
// Max size: 25 MB (configurable via env)
// ══════════════════════════════════════════════

import multer from 'multer';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';
import { ApiError } from '../utils/apiError.js';

const ALLOWED_MIME_TYPES = {
  'application/pdf':                                             'pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 'docx',
  'application/msword':                                          'doc',
  'text/plain':                                                  'txt',
};

const MAX_SIZE = parseInt(process.env.MAX_FILE_SIZE_MB || '25') * 1024 * 1024;

// Disk storage — files saved to /uploads/<userId>/<uuid>.<ext>
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = path.join(process.env.UPLOAD_DIR || './uploads', req.user?.id || 'anonymous');
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    const ext = ALLOWED_MIME_TYPES[file.mimetype] || 'bin';
    cb(null, `${uuidv4()}.${ext}`);
  },
});

const fileFilter = (req, file, cb) => {
  if (ALLOWED_MIME_TYPES[file.mimetype]) {
    cb(null, true);
  } else {
    cb(ApiError.unprocessable(
      `File type not supported: ${file.mimetype}. Allowed: PDF, DOCX, DOC, TXT.`
    ));
  }
};

// Single document upload
export const uploadSingle = multer({
  storage,
  fileFilter,
  limits: { fileSize: MAX_SIZE, files: 1 },
}).single('document');

// Multiple documents (max 5)
export const uploadMultiple = multer({
  storage,
  fileFilter,
  limits: { fileSize: MAX_SIZE, files: 5 },
}).array('documents', 5);

// Wrap multer to convert errors to ApiError
export const handleUpload = (multerMiddleware) => (req, res, next) => {
  // Ensure upload directory exists per user
  import('fs').then(({ mkdirSync }) => {
    const dir = path.join(process.env.UPLOAD_DIR || './uploads', req.user?.id || 'anonymous');
    mkdirSync(dir, { recursive: true });

    multerMiddleware(req, res, (err) => {
      if (!err) return next();
      if (err.code === 'LIMIT_FILE_SIZE') return next(ApiError.tooLarge(`File must be under ${process.env.MAX_FILE_SIZE_MB || 25} MB.`));
      if (err.isApiError) return next(err);
      next(ApiError.unprocessable(err.message));
    });
  });
};
