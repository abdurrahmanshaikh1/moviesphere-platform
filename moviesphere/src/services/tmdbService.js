import { TMDB_API_KEY, TMDB_BASE_URL } from '../utils/constants';

// Base fetch with error handling
const tmdbFetch = async (endpoint, params = {}) => {
  const url = new URL(`${TMDB_BASE_URL}${endpoint}`);
  url.searchParams.set('api_key', TMDB_API_KEY);
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== '') url.searchParams.set(k, v);
  });

  const res = await fetch(url.toString());
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.status_message || `TMDB Error: ${res.status}`);
  }
  return res.json();
};

// ─── Movies ──────────────────────────────────────────────────────────────────

export const fetchTrending = (timeWindow = 'week', page = 1) =>
  tmdbFetch(`/trending/movie/${timeWindow}`, { page });

export const fetchPopularMovies = (page = 1) =>
  tmdbFetch('/movie/popular', { page });

export const fetchTopRatedMovies = (page = 1) =>
  tmdbFetch('/movie/top_rated', { page });

export const fetchNowPlayingMovies = (page = 1) =>
  tmdbFetch('/movie/now_playing', { page });

export const fetchUpcomingMovies = (page = 1) =>
  tmdbFetch('/movie/upcoming', { page });

export const fetchMovieDetails = (movieId) =>
  tmdbFetch(`/movie/${movieId}`, {
    append_to_response: 'videos,credits,similar,recommendations,keywords',
  });

export const fetchMovieVideos = (movieId) =>
  tmdbFetch(`/movie/${movieId}/videos`);

export const fetchMovieCredits = (movieId) =>
  tmdbFetch(`/movie/${movieId}/credits`);

export const fetchSimilarMovies = (movieId, page = 1) =>
  tmdbFetch(`/movie/${movieId}/similar`, { page });

export const fetchMovieRecommendations = (movieId, page = 1) =>
  tmdbFetch(`/movie/${movieId}/recommendations`, { page });

// ─── Search ──────────────────────────────────────────────────────────────────

export const searchMovies = (query, page = 1) =>
  tmdbFetch('/search/movie', { query, page, include_adult: false });

export const searchMulti = (query, page = 1) =>
  tmdbFetch('/search/multi', { query, page, include_adult: false });

// ─── Genres ──────────────────────────────────────────────────────────────────

export const fetchGenres = () =>
  tmdbFetch('/genre/movie/list');

// ─── Discover ────────────────────────────────────────────────────────────────

export const discoverMovies = (params = {}) =>
  tmdbFetch('/discover/movie', { sort_by: 'popularity.desc', ...params });
