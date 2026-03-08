import { GENRE_MAP, IMAGE_SIZES, PLACEHOLDER_POSTER, PLACEHOLDER_BACKDROP, PLACEHOLDER_PROFILE } from './constants';

// Format runtime in hours and minutes
export const formatRuntime = (minutes) => {
  if (!minutes) return 'N/A';
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return h > 0 ? `${h}h ${m}m` : `${m}m`;
};

// Format release year
export const formatYear = (dateString) => {
  if (!dateString) return 'N/A';
  return new Date(dateString).getFullYear();
};

// Format full date
export const formatDate = (dateString) => {
  if (!dateString) return 'N/A';
  return new Date(dateString).toLocaleDateString('en-US', {
    month: 'long', day: 'numeric', year: 'numeric',
  });
};

// Format vote average
export const formatRating = (vote) => {
  if (!vote) return '0.0';
  return parseFloat(vote).toFixed(1);
};

// Format vote count
export const formatVoteCount = (count) => {
  if (!count) return '0';
  if (count >= 1000) return `${(count / 1000).toFixed(1)}k`;
  return count.toString();
};

// Get genres from IDs
export const getGenreNames = (genreIds = [], genreObjects = []) => {
  if (genreObjects.length > 0) return genreObjects.map((g) => g.name);
  return genreIds.map((id) => GENRE_MAP[id]).filter(Boolean);
};

// Get poster URL
export const getPosterUrl = (path, size = 'medium') => {
  if (!path) return PLACEHOLDER_POSTER;
  return `${IMAGE_SIZES.poster[size]}${path}`;
};

// Get backdrop URL
export const getBackdropUrl = (path, size = 'large') => {
  if (!path) return PLACEHOLDER_BACKDROP;
  return `${IMAGE_SIZES.backdrop[size]}${path}`;
};

// Get profile URL
export const getProfileUrl = (path, size = 'medium') => {
  if (!path) return PLACEHOLDER_PROFILE;
  return `${IMAGE_SIZES.profile[size]}${path}`;
};

// Get YouTube trailer key from videos
export const getTrailerKey = (videos) => {
  if (!videos?.results?.length) return null;
  const trailer = videos.results.find(
    (v) => v.type === 'Trailer' && v.site === 'YouTube'
  ) || videos.results.find((v) => v.site === 'YouTube');
  return trailer?.key || null;
};

// Clamp text
export const clampText = (text, maxLength = 150) => {
  if (!text) return '';
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength).trim() + '…';
};

// Format budget/revenue
export const formatCurrency = (amount) => {
  if (!amount) return 'N/A';
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(amount);
};
