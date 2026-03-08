/**
 * Operational (known) API error.
 * Throw this anywhere in the app — the global error handler will catch it
 * and respond with the correct HTTP status + message.
 */
class ApiError extends Error {
  /**
   * @param {number} statusCode - HTTP status code (e.g. 404, 401)
   * @param {string} message    - Human-readable error message
   * @param {boolean} isOperational - true = known error, false = programming bug
   */
  constructor(statusCode, message, isOperational = true) {
    super(message);
    this.statusCode = statusCode;
    this.status = `${statusCode}`.startsWith('4') ? 'fail' : 'error';
    this.isOperational = isOperational;
    Error.captureStackTrace(this, this.constructor);
  }
}

module.exports = ApiError;
