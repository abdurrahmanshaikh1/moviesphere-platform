const tmdb = require('../services/tmdbService');
const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess, buildPaginationMeta } = require('../utils/ApiResponse');
const ApiError = require('../utils/ApiError');

const parsePage = (q) => Math.max(1, parseInt(q) || 1);

// GET /api/tv/popular
const getPopular = asyncHandler(async (req, res) => {
  const data = await tmdb.getPopularTVShows(parsePage(req.query.page));
  sendSuccess(res, 200, 'Popular TV shows fetched', data.results,
    buildPaginationMeta(data.page, data.total_pages, data.total_results));
});

// GET /api/tv/top-rated
const getTopRated = asyncHandler(async (req, res) => {
  const data = await tmdb.getTopRatedTVShows(parsePage(req.query.page));
  sendSuccess(res, 200, 'Top-rated TV shows fetched', data.results,
    buildPaginationMeta(data.page, data.total_pages, data.total_results));
});

// GET /api/tv/airing-today
const getAiringToday = asyncHandler(async (req, res) => {
  const data = await tmdb.getAiringTodayTVShows(parsePage(req.query.page));
  sendSuccess(res, 200, 'Airing today fetched', data.results,
    buildPaginationMeta(data.page, data.total_pages, data.total_results));
});

// GET /api/tv/on-air
const getOnAir = asyncHandler(async (req, res) => {
  const data = await tmdb.getOnAirTVShows(parsePage(req.query.page));
  sendSuccess(res, 200, 'On-air TV shows fetched', data.results,
    buildPaginationMeta(data.page, data.total_pages, data.total_results));
});

// GET /api/tv/:id
const getTVById = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!id || isNaN(id)) throw new ApiError(400, 'Invalid TV show ID');
  const data = await tmdb.getTVDetails(id);
  sendSuccess(res, 200, 'TV show details fetched', data);
});

// GET /api/tv/:id/trailer
const getTVTrailer = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!id || isNaN(id)) throw new ApiError(400, 'Invalid TV show ID');
  const trailer = await tmdb.getTVTrailer(id);
  if (!trailer) {
    return sendSuccess(res, 200, 'Trailer for this TV show is currently unavailable.', null);
  }
  sendSuccess(res, 200, 'Trailer fetched', trailer);
});

// GET /api/tv/genres
const getGenres = asyncHandler(async (req, res) => {
  const data = await tmdb.getTVGenres();
  sendSuccess(res, 200, 'TV genres fetched', data.genres);
});

module.exports = { getPopular, getTopRated, getAiringToday, getOnAir, getTVById, getTVTrailer, getGenres };
