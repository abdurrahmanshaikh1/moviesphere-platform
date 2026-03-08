/**
 * movieService.js
 * ─────────────────────────────────────────────────────────────────────────────
 * Every function calls the BACKEND, not TMDB directly.
 * The backend is the source of truth — it proxies TMDB and adds auth/caching.
 *
 * Return shape from apiClient: { data, meta, message, success }
 *   data  → array of movies or single movie object (already unwrapped from envelope)
 *   meta  → { page, totalPages, totalResults, hasNextPage, hasPrevPage }
 */

import apiClient from './apiClient';

// ─── Movie Lists ──────────────────────────────────────────────────────────────

/**
 * GET /api/movies/trending
 * @param {object} params - { timeWindow?: 'day'|'week', mediaType?: 'movie'|'all', page?: number }
 */
export const fetchTrendingFromBackend = ({ timeWindow = 'week', mediaType = 'movie', page = 1 } = {}) =>
  apiClient.get('/movies/trending', {
    params: { time_window: timeWindow, media_type: mediaType, page },
  });

/**
 * GET /api/movies/popular
 * @param {object} params - { page?: number, region?: string }
 */
export const fetchPopularFromBackend = ({ page = 1, region } = {}) =>
  apiClient.get('/movies/popular', { params: { page, region } });

/**
 * GET /api/movies/top-rated
 */
export const fetchTopRatedFromBackend = ({ page = 1 } = {}) =>
  apiClient.get('/movies/top-rated', { params: { page } });

/**
 * GET /api/movies/now-playing
 */
export const fetchNowPlayingFromBackend = ({ page = 1 } = {}) =>
  apiClient.get('/movies/now-playing', { params: { page } });

/**
 * GET /api/movies/upcoming
 */
export const fetchUpcomingFromBackend = ({ page = 1 } = {}) =>
  apiClient.get('/movies/upcoming', { params: { page } });

/**
 * GET /api/movies/discover
 * @param {object} params - { page, genre, year, sort_by, vote_average_gte }
 */
export const discoverMoviesFromBackend = (params = {}) =>
  apiClient.get('/movies/discover', { params });

// ─── Single Movie ─────────────────────────────────────────────────────────────

/**
 * GET /api/movies/:id
 * Returns full details with videos, credits, similar, recommendations appended.
 */
export const fetchMovieDetailsFromBackend = (movieId) =>
  apiClient.get(`/movies/${movieId}`);

/**
 * GET /api/movies/:id/trailer
 * Returns { key, name, type, url, embedUrl, thumbnailUrl } or null
 */
export const fetchMovieTrailerFromBackend = (movieId) =>
  apiClient.get(`/movies/${movieId}/trailer`);

/**
 * GET /api/movies/:id/similar
 */
export const fetchSimilarMoviesFromBackend = (movieId, page = 1) =>
  apiClient.get(`/movies/${movieId}/similar`, { params: { page } });

/**
 * GET /api/movies/:id/recommendations
 */
export const fetchRecommendationsFromBackend = (movieId, page = 1) =>
  apiClient.get(`/movies/${movieId}/recommendations`, { params: { page } });

/**
 * GET /api/movies/:id/credits
 */
export const fetchMovieCreditsFromBackend = (movieId) =>
  apiClient.get(`/movies/${movieId}/credits`);

/**
 * GET /api/movies/:id/images
 */
export const fetchMovieImagesFromBackend = (movieId) =>
  apiClient.get(`/movies/${movieId}/images`);

/**
 * GET /api/movies/genres
 */
export const fetchMovieGenresFromBackend = () =>
  apiClient.get('/movies/genres');
