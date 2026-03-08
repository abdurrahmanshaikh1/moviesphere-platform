const tmdb = require('../services/tmdbService');
const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess, buildPaginationMeta } = require('../utils/ApiResponse');
const ApiError = require('../utils/ApiError');

// Helper — parse and clamp page param
const parsePage = (query) => Math.max(1, parseInt(query) || 1);

// ─── GET /api/movies/trending ─────────────────────────────────────────────────
const getTrending = asyncHandler(async (req, res) => {
  const { time_window = 'week', media_type = 'movie', page } = req.query;
  const data = await tmdb.getTrending(media_type, time_window, parsePage(page));
  sendSuccess(
    res, 200, 'Trending movies fetched',
    data.results,
    buildPaginationMeta(data.page, data.total_pages, data.total_results)
  );
});

// ─── GET /api/movies/popular ──────────────────────────────────────────────────
const getPopular = asyncHandler(async (req, res) => {
  const { page, region } = req.query;
  const data = await tmdb.getPopularMovies(parsePage(page), region);
  sendSuccess(
    res, 200, 'Popular movies fetched',
    data.results,
    buildPaginationMeta(data.page, data.total_pages, data.total_results)
  );
});

// ─── GET /api/movies/top-rated ────────────────────────────────────────────────
const getTopRated = asyncHandler(async (req, res) => {
  const data = await tmdb.getTopRatedMovies(parsePage(req.query.page));
  sendSuccess(
    res, 200, 'Top-rated movies fetched',
    data.results,
    buildPaginationMeta(data.page, data.total_pages, data.total_results)
  );
});

// ─── GET /api/movies/now-playing ──────────────────────────────────────────────
const getNowPlaying = asyncHandler(async (req, res) => {
  const data = await tmdb.getNowPlayingMovies(parsePage(req.query.page));
  sendSuccess(
    res, 200, 'Now-playing movies fetched',
    data.results,
    buildPaginationMeta(data.page, data.total_pages, data.total_results)
  );
});

// ─── GET /api/movies/upcoming ─────────────────────────────────────────────────
const getUpcoming = asyncHandler(async (req, res) => {
  const data = await tmdb.getUpcomingMovies(parsePage(req.query.page));
  sendSuccess(
    res, 200, 'Upcoming movies fetched',
    data.results,
    buildPaginationMeta(data.page, data.total_pages, data.total_results)
  );
});

// ─── GET /api/movies/discover ─────────────────────────────────────────────────
const discoverMovies = asyncHandler(async (req, res) => {
  const { page, genre, year, sort_by, vote_average_gte } = req.query;
  const params = {
    page: parsePage(page),
    ...(genre && { with_genres: genre }),
    ...(year && { primary_release_year: year }),
    ...(sort_by && { sort_by }),
    ...(vote_average_gte && { 'vote_average.gte': vote_average_gte }),
  };
  const data = await tmdb.discoverMovies(params);
  sendSuccess(
    res, 200, 'Movies discovered',
    data.results,
    buildPaginationMeta(data.page, data.total_pages, data.total_results)
  );
});

// ─── GET /api/movies/:id ──────────────────────────────────────────────────────
const getMovieById = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!id || isNaN(id)) throw new ApiError(400, 'Invalid movie ID');

  const data = await tmdb.getMovieDetails(id);
  sendSuccess(res, 200, 'Movie details fetched', data);
});

// ─── GET /api/movies/:id/trailer ─────────────────────────────────────────────
const getMovieTrailer = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!id || isNaN(id)) throw new ApiError(400, 'Invalid movie ID');

  const trailer = await tmdb.getMovieTrailer(id);

  if (!trailer) {
    return sendSuccess(res, 200, 'Trailer for this movie is currently unavailable.', null);
  }

  sendSuccess(res, 200, 'Trailer fetched successfully', trailer);
});

// ─── GET /api/movies/:id/similar ─────────────────────────────────────────────
const getSimilar = asyncHandler(async (req, res) => {
  const data = await tmdb.getSimilarMovies(req.params.id, parsePage(req.query.page));
  sendSuccess(
    res, 200, 'Similar movies fetched',
    data.results,
    buildPaginationMeta(data.page, data.total_pages, data.total_results)
  );
});

// ─── GET /api/movies/:id/recommendations ─────────────────────────────────────
const getRecommendations = asyncHandler(async (req, res) => {
  const data = await tmdb.getMovieRecommendations(req.params.id, parsePage(req.query.page));
  sendSuccess(
    res, 200, 'Recommendations fetched',
    data.results,
    buildPaginationMeta(data.page, data.total_pages, data.total_results)
  );
});

// ─── GET /api/movies/:id/credits ─────────────────────────────────────────────
const getCredits = asyncHandler(async (req, res) => {
  const data = await tmdb.getMovieCredits(req.params.id);
  sendSuccess(res, 200, 'Credits fetched', {
    cast: data.cast?.slice(0, 20) || [],
    crew: data.crew?.filter((c) => ['Director', 'Producer', 'Screenplay'].includes(c.job)) || [],
  });
});

// ─── GET /api/movies/:id/images ──────────────────────────────────────────────
const getImages = asyncHandler(async (req, res) => {
  const data = await tmdb.getMovieImages(req.params.id);
  sendSuccess(res, 200, 'Images fetched', {
    backdrops: data.backdrops?.slice(0, 10) || [],
    posters: data.posters?.slice(0, 10) || [],
  });
});

// ─── GET /api/movies/genres ───────────────────────────────────────────────────
const getGenres = asyncHandler(async (req, res) => {
  const data = await tmdb.getMovieGenres();
  sendSuccess(res, 200, 'Genres fetched', data.genres);
});

module.exports = {
  getTrending,
  getPopular,
  getTopRated,
  getNowPlaying,
  getUpcoming,
  discoverMovies,
  getMovieById,
  getMovieTrailer,
  getSimilar,
  getRecommendations,
  getCredits,
  getImages,
  getGenres,
};
