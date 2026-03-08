// ─── TMDB API Configuration ───────────────────────────────────────────────────
// Replace with your TMDB API key from https://www.themoviedb.org/settings/api
export const TMDB_API_KEY = process.env.REACT_APP_TMDB_API_KEY || 'YOUR_TMDB_API_KEY_HERE';
export const TMDB_BASE_URL = 'https://api.themoviedb.org/3';
export const TMDB_IMAGE_BASE = 'https://image.tmdb.org/t/p';

// Image sizes
export const IMAGE_SIZES = {
  poster: {
    small: `${TMDB_IMAGE_BASE}/w185`,
    medium: `${TMDB_IMAGE_BASE}/w342`,
    large: `${TMDB_IMAGE_BASE}/w500`,
    original: `${TMDB_IMAGE_BASE}/original`,
  },
  backdrop: {
    small: `${TMDB_IMAGE_BASE}/w300`,
    medium: `${TMDB_IMAGE_BASE}/w780`,
    large: `${TMDB_IMAGE_BASE}/w1280`,
    original: `${TMDB_IMAGE_BASE}/original`,
  },
  profile: {
    small: `${TMDB_IMAGE_BASE}/w45`,
    medium: `${TMDB_IMAGE_BASE}/w185`,
    large: `${TMDB_IMAGE_BASE}/h632`,
  },
};

// Routes
export const ROUTES = {
  HOME: '/',
  SEARCH: '/search',
  MOVIE_DETAIL: '/movie/:id',
  NOT_FOUND: '*',
};

// Pagination
export const ITEMS_PER_PAGE = 20;
export const DEBOUNCE_DELAY = 400;

// Movie categories
export const MOVIE_CATEGORIES = {
  TRENDING: 'trending',
  POPULAR: 'popular',
  TOP_RATED: 'top_rated',
  UPCOMING: 'upcoming',
  NOW_PLAYING: 'now_playing',
};

// Genre map (for display)
export const GENRE_MAP = {
  28: 'Action', 12: 'Adventure', 16: 'Animation', 35: 'Comedy',
  80: 'Crime', 99: 'Documentary', 18: 'Drama', 10751: 'Family',
  14: 'Fantasy', 36: 'History', 27: 'Horror', 10402: 'Music',
  9648: 'Mystery', 10749: 'Romance', 878: 'Sci-Fi', 10770: 'TV Movie',
  53: 'Thriller', 10752: 'War', 37: 'Western',
};

export const PLACEHOLDER_POSTER = 'https://via.placeholder.com/300x450/2a1414/ec1313?text=No+Image';
export const PLACEHOLDER_BACKDROP = 'https://via.placeholder.com/1280x720/120808/ec1313?text=MovieSphere';
export const PLACEHOLDER_PROFILE = 'https://via.placeholder.com/185x278/2a1414/ec1313?text=?';

// ─── Backend API ──────────────────────────────────────────────────────────────
// Consumed by apiClient.js — set REACT_APP_API_URL in your .env file.
export const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';
