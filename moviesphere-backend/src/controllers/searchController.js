const tmdb = require('../services/tmdbService');
const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess, buildPaginationMeta } = require('../utils/ApiResponse');
const ApiError = require('../utils/ApiError');

const parsePage = (q) => Math.max(1, parseInt(q) || 1);

// ─── GET /api/search ──────────────────────────────────────────────────────────
// Supports ?query=&type=multi|movie|tv|person&page=
const search = asyncHandler(async (req, res) => {
  const { query, type = 'multi', page } = req.query;

  if (!query || query.trim().length < 1) {
    throw new ApiError(400, 'Search query is required');
  }
  if (query.trim().length < 2) {
    throw new ApiError(400, 'Search query must be at least 2 characters');
  }

  const q = query.trim();
  const p = parsePage(page);
  let data;

  switch (type) {
    case 'movie':
      data = await tmdb.searchMovies(q, p);
      break;
    case 'tv':
      data = await tmdb.searchTVShows(q, p);
      break;
    case 'person':
      data = await tmdb.searchPeople(q, p);
      break;
    case 'multi':
    default:
      data = await tmdb.searchMulti(q, p);
  }

  // Sort by popularity desc (TMDB already does this but make it explicit)
  const sorted = (data.results || []).sort((a, b) => (b.popularity || 0) - (a.popularity || 0));

  sendSuccess(
    res, 200,
    `Found ${data.total_results} result(s) for "${q}"`,
    sorted,
    buildPaginationMeta(data.page, data.total_pages, data.total_results)
  );
});

// ─── GET /api/search/movies ───────────────────────────────────────────────────
const searchMovies = asyncHandler(async (req, res) => {
  const { query, page } = req.query;
  if (!query?.trim()) throw new ApiError(400, 'Query is required');

  const data = await tmdb.searchMovies(query.trim(), parsePage(page));
  sendSuccess(res, 200, 'Movie search results', data.results,
    buildPaginationMeta(data.page, data.total_pages, data.total_results));
});

// ─── GET /api/search/tv ───────────────────────────────────────────────────────
const searchTVShows = asyncHandler(async (req, res) => {
  const { query, page } = req.query;
  if (!query?.trim()) throw new ApiError(400, 'Query is required');

  const data = await tmdb.searchTVShows(query.trim(), parsePage(page));
  sendSuccess(res, 200, 'TV search results', data.results,
    buildPaginationMeta(data.page, data.total_pages, data.total_results));
});

// ─── GET /api/search/people ───────────────────────────────────────────────────
const searchPeople = asyncHandler(async (req, res) => {
  const { query, page } = req.query;
  if (!query?.trim()) throw new ApiError(400, 'Query is required');

  const data = await tmdb.searchPeople(query.trim(), parsePage(page));
  sendSuccess(res, 200, 'People search results', data.results,
    buildPaginationMeta(data.page, data.total_pages, data.total_results));
});

module.exports = { search, searchMovies, searchTVShows, searchPeople };
