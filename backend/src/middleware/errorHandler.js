const { env } = require('../config/env');
const { AppError } = require('../utils/appError');

function notFoundHandler(req, _res, next) {
  next(
    new AppError(
      `Route not found: ${req.method} ${req.originalUrl}`,
      404,
      'NOT_FOUND'
    )
  );
}

function errorHandler(err, _req, res, _next) {
  // Handle malformed JSON request bodies sent by client
  if (err && err.type === 'entity.parse.failed') {
    return res.status(400).json({
      success: false,
      error: {
        code: 'INVALID_JSON',
        message: 'Malformed JSON in request body.',
      },
    });
  }

  // Handle CORS origin rejection cleanly
  if (err && err.message && err.message.startsWith('CORS blocked')) {
    return res.status(403).json({
      success: false,
      error: {
        code: 'CORS_FORBIDDEN',
        message: err.message,
      },
    });
  }

  const isOperational = Boolean(err && err.isOperational);
  const statusCode = isOperational && err.statusCode ? err.statusCode : 500;
  const code = isOperational && err.code ? err.code : 'INTERNAL_ERROR';
  const message = isOperational
    ? err.message
    : 'An unexpected server error occurred.';

  if (!isOperational && !env.isProduction) {
    console.error('[Unhandled Error]', err);
  }

  const payload = {
    success: false,
    error: {
      code,
      message,
      ...(err?.details ? { details: err.details } : {}),
      ...(!env.isProduction && !isOperational && err?.stack ? { stack: err.stack } : {}),
    },
  };

  return res.status(statusCode).json(payload);
}

module.exports = {
  notFoundHandler,
  errorHandler,
};
