// ══════════════════════════════════════════════
// ClauseIQ — src/utils/apiError.js
// Custom API error with HTTP status codes
// ══════════════════════════════════════════════

export class ApiError extends Error {
  constructor(statusCode, message, details = null) {
    super(message);
    this.statusCode = statusCode;
    this.details    = details;
    this.isApiError = true;
    Error.captureStackTrace(this, this.constructor);
  }

  static badRequest(msg, details)   { return new ApiError(400, msg, details); }
  static unauthorized(msg = 'Unauthorized')  { return new ApiError(401, msg); }
  static forbidden(msg = 'Forbidden')        { return new ApiError(403, msg); }
  static notFound(resource = 'Resource')     { return new ApiError(404, `${resource} not found`); }
  static conflict(msg)               { return new ApiError(409, msg); }
  static tooLarge(msg = 'File too large')    { return new ApiError(413, msg); }
  static unprocessable(msg, details) { return new ApiError(422, msg, details); }
  static tooManyRequests()           { return new ApiError(429, 'Too many requests. Slow down.'); }
  static internal(msg = 'Internal server error') { return new ApiError(500, msg); }
}

export default ApiError;
