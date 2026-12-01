'use strict';

const logger = require('../config/logger');
const { AppError } = require('../utils/errors');
const { fail } = require('../utils/response');

function notFoundHandler(req, res) {
  return fail(res, 404, 'NOT_FOUND', `Route not found: ${req.method} ${req.originalUrl}`);
}

// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err);

  let status = err.status || 500;
  let code = err.code || 'INTERNAL_ERROR';
  let message = err.message;
  let details = err.details || null;

  // Postgres error codes we can translate into something actionable.
  switch (err.code) {
    case '23505':
      status = 409;
      code = 'DUPLICATE';
      message = 'A record with these values already exists';
      details = { constraint: err.constraint, detail: err.detail };
      break;
    case '23503':
      status = 409;
      code = 'REFERENCE_VIOLATION';
      message = 'This record is referenced by other data and cannot be changed';
      details = { constraint: err.constraint, detail: err.detail };
      break;
    case '23502':
      status = 400;
      code = 'MISSING_FIELD';
      message = `Missing required value for ${err.column || 'a field'}`;
      break;
    case '22P02':
      status = 400;
      code = 'INVALID_INPUT';
      message = 'Invalid identifier or value format';
      break;
    default:
      break;
  }

  if (err.name === 'ZodError') {
    status = 422;
    code = 'VALIDATION_FAILED';
    message = 'Validation failed';
    details = err.issues;
  }

  if (status >= 500) {
    logger.error({ err, reqId: req.id, path: req.originalUrl }, 'Unhandled request error');
    message = 'Something went wrong, please try again';
    details = null;
  } else if (!(err instanceof AppError)) {
    logger.debug({ err, reqId: req.id }, 'Request rejected');
  }

  return fail(res, status, code, message, details);
}

module.exports = { notFoundHandler, errorHandler };
