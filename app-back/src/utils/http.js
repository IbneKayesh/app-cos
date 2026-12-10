/** Error carrying an HTTP status code. */
export class ApiError extends Error {
  constructor(status, message, details) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

/** Wraps async route handlers so rejected promises reach the error handler. */
export function asyncHandler(handler) {
  return (req, res, next) => {
    Promise.resolve(handler(req, res, next)).catch(next);
  };
}

const STATUS_BY_PG_CODE = {
  23505: 409, // unique_violation
  23503: 400, // foreign_key_violation
  23502: 400, // not_null_violation
  23514: 400, // check_violation
  '22P02': 400, // invalid_text_representation (bad uuid / number)
  '22007': 400, // invalid_datetime_format
  '22008': 400, // datetime_field_overflow
};

const MESSAGE_BY_PG_CODE = {
  23505: 'A record with these unique values already exists',
  23503: 'A referenced record does not exist, or this record is still in use',
  23502: 'A required field is missing',
  23514: 'A value violates a database rule',
  '22P02': 'Invalid value format (check UUIDs and numbers)',
  '22007': 'Invalid date format',
  '22008': 'Date value is out of range',
};

/** Converts known Postgres errors into friendly 4xx responses. */
export function toHttpError(error) {
  if (error instanceof ApiError) return error;

  const status = STATUS_BY_PG_CODE[error.code];
  if (status) {
    const message = MESSAGE_BY_PG_CODE[error.code] || 'Invalid request';
    return new ApiError(status, message, error.detail);
  }

  return error;
}

export function notFoundHandler(req, res) {
  res.status(404).json({ error: `Route not found: ${req.method} ${req.originalUrl}` });
}

export function errorHandler(error, req, res, next) { // eslint-disable-line no-unused-vars
  const httpError = toHttpError(error);

  if (httpError instanceof ApiError) {
    return res.status(httpError.status).json({
      error: httpError.message,
      ...(httpError.details ? { details: httpError.details } : {}),
    });
  }

  console.error(error);
  return res.status(500).json({ error: 'Internal server error' });
}
