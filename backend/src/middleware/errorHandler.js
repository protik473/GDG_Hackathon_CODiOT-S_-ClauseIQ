// ══════════════════════════════════════════════
// ClauseIQ — src/middleware/errorHandler.js
// Global error handler — must be registered LAST
// ══════════════════════════════════════════════

import logger from '../utils/logger.js';
import { fail } from '../utils/apiResponse.js';

// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, next) => {
  // Known API errors (thrown with ApiError)
  if (err.isApiError) {
    if (err.statusCode >= 500) {
      logger.error(err.message, { stack: err.stack, path: req.path });
    } else {
      logger.warn(err.message, { statusCode: err.statusCode, path: req.path });
    }
    return fail(res, err.statusCode, err.message, err.details);
  }

  // Multer file size error
  if (err.code === 'LIMIT_FILE_SIZE') {
    return fail(res, 413, 'File exceeds maximum allowed size.');
  }

  // JWT errors
  if (err.name === 'JsonWebTokenError')  return fail(res, 401, 'Invalid token.');
  if (err.name === 'TokenExpiredError')  return fail(res, 401, 'Token expired. Please sign in again.');

  // PostgreSQL unique violation
  if (err.code === '23505') {
    return fail(res, 409, 'A record with this value already exists.', { pg_detail: err.detail });
  }

  // PostgreSQL foreign key violation
  if (err.code === '23503') {
    return fail(res, 400, 'Referenced record does not exist.', { pg_detail: err.detail });
  }

  // Validation errors from express-validator
  if (err.type === 'validation') {
    return fail(res, 422, 'Validation failed.', err.errors);
  }

  // Unexpected — log full stack
  logger.error('Unhandled error', {
    message: err.message,
    stack:   err.stack,
    path:    req.path,
    method:  req.method,
    body:    req.body,
  });

  return fail(res, 500, process.env.NODE_ENV === 'production'
    ? 'An unexpected error occurred.'
    : err.message
  );
};

export default errorHandler;
