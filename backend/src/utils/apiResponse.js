// ══════════════════════════════════════════════
// ClauseIQ — src/utils/apiResponse.js
// Standardised JSON response envelope
//
// Every API response follows this shape:
// { success, data?, error?, meta? }
// ══════════════════════════════════════════════

export const ok = (res, data = null, meta = null, statusCode = 200) => {
  const body = { success: true };
  if (data !== null)        body.data = data;
  if (meta !== null)        body.meta = meta;
  return res.status(statusCode).json(body);
};

export const created = (res, data, meta = null) => ok(res, data, meta, 201);

export const noContent = (res) => res.status(204).send();

export const fail = (res, statusCode, message, details = null) => {
  const body = { success: false, error: { message } };
  if (details) body.error.details = details;
  return res.status(statusCode).json(body);
};

export default { ok, created, noContent, fail };
