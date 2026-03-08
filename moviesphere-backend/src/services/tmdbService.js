/**
 * TMDB Service Layer
 * ──────────────────
 * All communication with the TMDB API happens here.
 * Controllers never call TMDB directly — they call this service.
 *
 * Every public method returns the raw TMDB `data` object so callers
 * can shape the response however they like.
 */

const tmdb = require('../config/tmdb');
const ApiError = require('../utils/ApiError');
const logger = require('../utils/logger');

// ─── Helpers ─────────────────────────────────────────────────────────────────

/**
 * Wraps a TMDB call and re-throws as ApiError with a friendly message.
 * @param {Function} fn - () => Promise<AxiosResponse>
 * @param {string} label - For logging
 */
const call = async (fn, label = 'TMDB') => {
  try {
    const { data } = await fn();
    return data;
  } catch (err) {
    logger.warn(`[${label}] ${err.message}`);
    // Propagate operational errors; wrap unknown ones as 502
    if (err.isOperational || err.source === 'TMDB') {
      throw new ApiError(err.status || 502, err.message);
    }
    throw new ApiError(502, 'External API is temporarily unavailable. Please try again later.');
  }
};

// ─── Movies ──────────────────────────────────────────────────────────────────

const getTrending = (mediaType = 'all', timeWindow = 'week', page = 1) =>
  call(() => tmdb.get(`/trending/${mediaType}/${timeWindow}`, { params: { page } }), 'getTrending');

const getPopularMovies = (page = 1, region) =>
  call(() => tmdb.get('/movie/popular', { params: { page, region } }), 'getPopularMovies');

const getTopRatedMovies = (page = 1) =>
  call(() => tmdb.get('/movie/top_rated', { params: { page } }), 'getTopRatedMovies');

const getNowPlayingMovies = (page = 1) =>
  call(() => tmdb.get('/movie/now_playing', { params: { page } }), 'getNowPlayingMovies');

const getUpcomingMovies = (page = 1) =>
  call(() => tmdb.get('/movie/upcoming', { params: { page } }), 'getUpcomingMovies');

const getMovieDetails = (movieId) =>
  call(
    () =>
      tmdb.get(`/movie/${movieId}`, {
        params: {
          append_to_response: 'videos,credits,images,similar,recommendations,keywords,release_dates',
        },
      }),
    'getMovieDetails'
  );

const getMovieVideos = (movieId) =>
  call(() => tmdb.get(`/movie/${movieId}/videos`), 'getMovieVideos');

const getMovieCredits = (movieId) =>
  call(() => tmdb.get(`/movie/${movieId}/credits`), 'getMovieCredits');

const getMovieImages = (movieId) =>
  call(() => tmdb.get(`/movie/${movieId}/images`), 'getMovieImages');

const getSimilarMovies = (movieId, page = 1) =>
  call(() => tmdb.get(`/movie/${movieId}/similar`, { params: { page } }), 'getSimilarMovies');

const getMovieRecommendations = (movieId, page = 1) =>
  call(
    () => tmdb.get(`/movie/${movieId}/recommendations`, { params: { page } }),
    'getMovieRecommendations'
  );

const discoverMovies = (params = {}) =>
  call(
    () => tmdb.get('/discover/movie', { params: { sort_by: 'popularity.desc', ...params } }),
    'discoverMovies'
  );

// ─── TV Shows ────────────────────────────────────────────────────────────────

const getPopularTVShows = (page = 1) =>
  call(() => tmdb.get('/tv/popular', { params: { page } }), 'getPopularTVShows');

const getTopRatedTVShows = (page = 1) =>
  call(() => tmdb.get('/tv/top_rated', { params: { page } }), 'getTopRatedTVShows');

const getAiringTodayTVShows = (page = 1) =>
  call(() => tmdb.get('/tv/airing_today', { params: { page } }), 'getAiringTodayTVShows');

const getOnAirTVShows = (page = 1) =>
  call(() => tmdb.get('/tv/on_the_air', { params: { page } }), 'getOnAirTVShows');

const getTVDetails = (tvId) =>
  call(
    () =>
      tmdb.get(`/tv/${tvId}`, {
        params: { append_to_response: 'videos,credits,images,similar,recommendations' },
      }),
    'getTVDetails'
  );

const getTVVideos = (tvId) =>
  call(() => tmdb.get(`/tv/${tvId}/videos`), 'getTVVideos');

// ─── Search ──────────────────────────────────────────────────────────────────

const searchMovies = (query, page = 1) =>
  call(
    () => tmdb.get('/search/movie', { params: { query, page, include_adult: false } }),
    'searchMovies'
  );

const searchTVShows = (query, page = 1) =>
  call(
    () => tmdb.get('/search/tv', { params: { query, page, include_adult: false } }),
    'searchTVShows'
  );

const searchPeople = (query, page = 1) =>
  call(
    () => tmdb.get('/search/person', { params: { query, page, include_adult: false } }),
    'searchPeople'
  );

const searchMulti = (query, page = 1) =>
  call(
    () => tmdb.get('/search/multi', { params: { query, page, include_adult: false } }),
    'searchMulti'
  );

// ─── People ──────────────────────────────────────────────────────────────────

const getPersonDetails = (personId) =>
  call(
    () =>
      tmdb.get(`/person/${personId}`, {
        params: { append_to_response: 'movie_credits,tv_credits,images,external_ids' },
      }),
    'getPersonDetails'
  );

const getPopularPeople = (page = 1) =>
  call(() => tmdb.get('/person/popular', { params: { page } }), 'getPopularPeople');

// ─── Genres ──────────────────────────────────────────────────────────────────

const getMovieGenres = () =>
  call(() => tmdb.get('/genre/movie/list'), 'getMovieGenres');

const getTVGenres = () =>
  call(() => tmdb.get('/genre/tv/list'), 'getTVGenres');

// ─── Trailer extraction ───────────────────────────────────────────────────────

/**
 * Given an array of TMDB video objects, return the best YouTube trailer key.
 * Priority: official trailer → teaser → any YouTube video.
 * Returns null if nothing suitable is found.
 */
const extractTrailerKey = (videos = []) => {
  const yt = videos.filter((v) => v.site === 'YouTube');
  return (
    yt.find((v) => v.type === 'Trailer' && v.official) ||
    yt.find((v) => v.type === 'Trailer') ||
    yt.find((v) => v.type === 'Teaser') ||
    yt[0] ||
    null
  );
};

/**
 * Fetch the trailer for a movie.
 * Returns { key, name, url } or null if unavailable.
 */
const getMovieTrailer = async (movieId) => {
  const data = await getMovieVideos(movieId);
  const video = extractTrailerKey(data.results || []);
  if (!video) return null;
  return {
    key: video.key,
    name: video.name,
    type: video.type,
    url: `https://www.youtube.com/watch?v=${video.key}`,
    embedUrl: `https://www.youtube.com/embed/${video.key}`,
    thumbnailUrl: `https://img.youtube.com/vi/${video.key}/maxresdefault.jpg`,
  };
};

/**
 * Fetch the trailer for a TV show.
 */
const getTVTrailer = async (tvId) => {
  const data = await getTVVideos(tvId);
  const video = extractTrailerKey(data.results || []);
  if (!video) return null;
  return {
    key: video.key,
    name: video.name,
    type: video.type,
    url: `https://www.youtube.com/watch?v=${video.key}`,
    embedUrl: `https://www.youtube.com/embed/${video.key}`,
    thumbnailUrl: `https://img.youtube.com/vi/${video.key}/maxresdefault.jpg`,
  };
};

module.exports = {
  // Movies
  getTrending,
  getPopularMovies,
  getTopRatedMovies,
  getNowPlayingMovies,
  getUpcomingMovies,
  getMovieDetails,
  getMovieVideos,
  getMovieCredits,
  getMovieImages,
  getSimilarMovies,
  getMovieRecommendations,
  discoverMovies,
  getMovieTrailer,
  // TV
  getPopularTVShows,
  getTopRatedTVShows,
  getAiringTodayTVShows,
  getOnAirTVShows,
  getTVDetails,
  getTVTrailer,
  // Search
  searchMovies,
  searchTVShows,
  searchPeople,
  searchMulti,
  // People
  getPersonDetails,
  getPopularPeople,
  // Genres
  getMovieGenres,
  getTVGenres,
  // Utils
  extractTrailerKey,
};
