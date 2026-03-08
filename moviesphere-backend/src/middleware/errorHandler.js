const ApiError = require('../utils/ApiError');
const logger = require('../utils/logger');

/**
 * Transform known Mongoose / JWT errors into ApiErrors before the final handler.
 */
const normaliseError = (err) => {
  // Mongoose: cast error (invalid ObjectId)
  if (err.name === 'CastError') {
    return new ApiError(400, `Invalid value for field: ${err.path}`);
  }

  // Mongoose: duplicate key
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue || {})[0] || 'field';
    return new ApiError(409, `A record with that ${field} already exists`);
  }

  // Mongoose: validation error
  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map((e) => e.message).join('. ');
    return new ApiError(422, messages);
  }

  // JWT errors
  if (err.name === 'JsonWebTokenError') return new ApiError(401, 'Invalid token');
  if (err.name === 'TokenExpiredError') return new ApiError(401, 'Token has expired');

  // CORS errors
  if (err.message && err.message.startsWith('CORS:')) {
    return new ApiError(403, err.message);
  }

  return err;
};

/**
 * Global Express error-handling middleware.
 * Must have 4 parameters so Express recognises it as an error handler.
 */
// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, next) => {
  const normalisedErr = normaliseError(err);

  const statusCode = normalisedErr.statusCode || 500;
  const isOperational = normalisedErr.isOperational ?? false;

  // Log non-operational (unexpected) errors
  if (!isOperational || statusCode >= 500) {
    logger.error(`[${req.method}] ${req.path} — ${statusCode}: ${normalisedErr.message}`, {
      stack: normalisedErr.stack,
    });
  }

  const payload = {
    success: false,
    status: normalisedErr.status || 'error',
    message: normalisedErr.message || 'Something went wrong on our end. Please try again later.',
  };

  // Include stack trace in development only
  if (process.env.NODE_ENV === 'development') {
    payload.stack = normalisedErr.stack;
  }

  res.status(statusCode).json(payload);
};

/**
 * 404 handler — catches any request that didn't match a route.
 */
const notFound = (req, res, next) => {
  next(new ApiError(404, `Cannot ${req.method} ${req.originalUrl}`));
};

module.exports = { errorHandler, notFound };
