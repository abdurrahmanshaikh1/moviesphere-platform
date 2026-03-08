/**
 * Wraps an async Express route handler and forwards any rejected promise
 * to Express's next() — eliminating the need for try/catch in every controller.
 *
 * @param {Function} fn - async (req, res, next) => {}
 * @returns {Function}
 */
const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);

module.exports = asyncHandler;
