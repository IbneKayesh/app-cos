'use strict';

/**
 * Envelope: { data, error, meta }
 * Read paths always return the same shape so the React hooks can stay thin.
 */
function ok(res, data, meta = null, status = 200) {
  return res.status(status).json({ data, error: null, meta });
}

function created(res, data, meta = null) {
  return ok(res, data, meta, 201);
}

function paginated(res, data, { page, pageSize, total }) {
  return res.status(200).json({
    data,
    error: null,
    meta: { page, pageSize, total, totalPages: pageSize > 0 ? Math.ceil(total / pageSize) : 0 },
  });
}

function fail(res, status, code, message, details = null) {
  return res.status(status).json({ data: null, error: { code, message, details } });
}

module.exports = { ok, created, paginated, fail };
