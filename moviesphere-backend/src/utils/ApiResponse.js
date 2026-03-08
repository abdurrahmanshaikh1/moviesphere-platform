/**
 * Sends a consistent success JSON response.
 *
 * @param {import('express').Response} res
 * @param {number} statusCode
 * @param {string} message
 * @param {*} data
 * @param {object} [meta]  - Optional pagination metadata
 */
const sendSuccess = (res, statusCode, message, data = null, meta = null) => {
  const payload = { success: true, message };
  if (data !== null) payload.data = data;
  if (meta !== null) payload.meta = meta;
  return res.status(statusCode).json(payload);
};

/**
 * Builds pagination metadata from a TMDB response.
 *
 * @param {number} page
 * @param {number} totalPages
 * @param {number} totalResults
 */
const buildPaginationMeta = (page, totalPages, totalResults) => ({
  page: Number(page),
  totalPages: Number(totalPages),
  totalResults: Number(totalResults),
  hasNextPage: Number(page) < Number(totalPages),
  hasPrevPage: Number(page) > 1,
});

module.exports = { sendSuccess, buildPaginationMeta };
