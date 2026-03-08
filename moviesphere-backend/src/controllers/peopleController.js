const tmdb = require('../services/tmdbService');
const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess, buildPaginationMeta } = require('../utils/ApiResponse');
const ApiError = require('../utils/ApiError');

// GET /api/people/popular
const getPopularPeople = asyncHandler(async (req, res) => {
  const page = Math.max(1, parseInt(req.query.page) || 1);
  const data = await tmdb.getPopularPeople(page);
  sendSuccess(res, 200, 'Popular people fetched', data.results,
    buildPaginationMeta(data.page, data.total_pages, data.total_results));
});

// GET /api/people/:id
const getPersonById = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!id || isNaN(id)) throw new ApiError(400, 'Invalid person ID');
  const data = await tmdb.getPersonDetails(id);
  sendSuccess(res, 200, 'Person details fetched', data);
});

module.exports = { getPopularPeople, getPersonById };
