// ══════════════════════════════════════════════
// ClauseIQ — tests/unit/apiError.test.js
// ══════════════════════════════════════════════

import { ApiError } from '../../src/utils/apiError.js';

describe('ApiError', () => {
  it('creates a 400 bad request error', () => {
    const err = ApiError.badRequest('Invalid input', [{ field: 'email' }]);
    expect(err.statusCode).toBe(400);
    expect(err.message).toBe('Invalid input');
    expect(err.details).toHaveLength(1);
    expect(err.isApiError).toBe(true);
  });

  it('creates a 401 unauthorized error', () => {
    const err = ApiError.unauthorized();
    expect(err.statusCode).toBe(401);
  });

  it('creates a 404 not found error', () => {
    const err = ApiError.notFound('Document');
    expect(err.statusCode).toBe(404);
    expect(err.message).toBe('Document not found');
  });

  it('creates a 409 conflict error', () => {
    const err = ApiError.conflict('Email already exists');
    expect(err.statusCode).toBe(409);
  });

  it('creates a 500 internal error', () => {
    const err = ApiError.internal();
    expect(err.statusCode).toBe(500);
  });

  it('is an instance of Error', () => {
    const err = ApiError.badRequest('test');
    expect(err instanceof Error).toBe(true);
  });
});
