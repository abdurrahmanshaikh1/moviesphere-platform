/**
 * searchService.js
 * ─────────────────────────────────────────────────────────────────────────────
 * Calls the backend search endpoints.
 * The backend validates the query (min 2 chars), applies rate limiting,
 * and sorts results by popularity — we just pass params through.
 */

import apiClient from './apiClient';

/**
 * GET /api/search
 * Multi-search: movies + TV shows + people in one call.
 *
 * @param {string} query        - Search term (min 2 chars)
 * @param {number} page         - Page number for pagination / infinite scroll
 * @param {'multi'|'movie'|'tv'|'person'} type - Filter by media type
 */
export const searchMultiFromBackend = (query, page = 1, type = 'multi') =>
  apiClient.get('/search', { params: { query, page, type } });

/**
 * GET /api/search/movies
 * Movies-only search.
 */
export const searchMoviesFromBackend = (query, page = 1) =>
  apiClient.get('/search/movies', { params: { query, page } });

/**
 * GET /api/search/tv
 */
export const searchTVFromBackend = (query, page = 1) =>
  apiClient.get('/search/tv', { params: { query, page } });

/**
 * GET /api/search/people
 */
export const searchPeopleFromBackend = (query, page = 1) =>
  apiClient.get('/search/people', { params: { query, page } });
