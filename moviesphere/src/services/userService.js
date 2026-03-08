/**
 * userService.js
 * ─────────────────────────────────────────────────────────────────────────────
 * Watchlist and Favorites — persisted in MongoDB via the backend.
 */

import apiClient from './apiClient';

// ─── Watchlist ────────────────────────────────────────────────────────────────

export const getWatchlist = () =>
  apiClient.get('/user/watchlist');

export const addToWatchlist = (movieData) =>
  apiClient.post('/user/watchlist', movieData);

export const removeFromWatchlist = (tmdbId) =>
  apiClient.delete(`/user/watchlist/${tmdbId}`);

export const checkWatchlist = (tmdbId) =>
  apiClient.get(`/user/watchlist/${tmdbId}/check`);

// ─── Favorites ────────────────────────────────────────────────────────────────

export const getFavorites = () =>
  apiClient.get('/user/favorites');

export const addToFavorites = (movieData) =>
  apiClient.post('/user/favorites', movieData);

export const removeFromFavorites = (tmdbId) =>
  apiClient.delete(`/user/favorites/${tmdbId}`);

export const checkFavorite = (tmdbId) =>
  apiClient.get(`/user/favorites/${tmdbId}/check`);

// ─── Profile ──────────────────────────────────────────────────────────────────

export const getProfile = () =>
  apiClient.get('/user/profile');

export const updateProfile = (updates) =>
  apiClient.patch('/user/profile', updates);

// ─── Helper: build the movie payload the backend expects ─────────────────────
/**
 * Converts a TMDB-shaped movie object into the shape the backend
 * Watchlist/Favorite models expect.
 *
 * @param {object} movie - Movie object from Redux state (TMDB shape)
 * @param {'movie'|'tv'} mediaType
 */
export const buildMediaPayload = (movie, mediaType = 'movie') => ({
  tmdbId: movie.id,
  mediaType,
  title: movie.title || movie.name || '',
  posterPath: movie.poster_path || null,
  backdropPath: movie.backdrop_path || null,
  releaseDate: movie.release_date || movie.first_air_date || null,
  voteAverage: movie.vote_average || 0,
  overview: movie.overview || null,
  genreIds: movie.genre_ids || [],
});
