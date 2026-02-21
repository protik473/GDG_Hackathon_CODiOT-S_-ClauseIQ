// ══════════════════════════════════════════════
// ClauseIQ — src/middleware/validate.js
// Zod schema validation middleware
// ══════════════════════════════════════════════

import { ApiError } from '../utils/apiError.js';

// Validate req.body against a Zod schema
export const validateBody = (schema) => (req, res, next) => {
  const result = schema.safeParse(req.body);
  if (!result.success) {
    const details = result.error.errors.map(e => ({
      field:   e.path.join('.'),
      message: e.message,
    }));
    return next(ApiError.unprocessable('Validation failed.', details));
  }
  req.body = result.data; // use parsed (coerced) data
  next();
};

// Validate req.query
export const validateQuery = (schema) => (req, res, next) => {
  const result = schema.safeParse(req.query);
  if (!result.success) {
    const details = result.error.errors.map(e => ({
      field: e.path.join('.'), message: e.message,
    }));
    return next(ApiError.unprocessable('Invalid query parameters.', details));
  }
  req.query = result.data;
  next();
};

// Validate req.params
export const validateParams = (schema) => (req, res, next) => {
  const result = schema.safeParse(req.params);
  if (!result.success) {
    return next(ApiError.badRequest('Invalid URL parameters.'));
  }
  req.params = result.data;
  next();
};
