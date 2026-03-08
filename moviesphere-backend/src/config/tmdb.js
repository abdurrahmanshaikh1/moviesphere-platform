const axios = require('axios');

/**
 * Pre-configured Axios instance for TMDB API v3.
 * Every request automatically includes the api_key query param.
 */
const tmdbClient = axios.create({
  baseURL: process.env.TMDB_BASE_URL || 'https://api.themoviedb.org/3',
  timeout: 10000,
  params: {
    api_key: process.env.TMDB_API_KEY,
  },
});

// Request interceptor — useful for logging / additional headers
tmdbClient.interceptors.request.use(
  (config) => config,
  (error) => Promise.reject(error)
);

// Response interceptor — normalise TMDB errors into JS Errors
tmdbClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const message = error.response?.data?.status_message || error.message;

    const err = new Error(message);
    err.status = status || 503;
    err.source = 'TMDB';
    return Promise.reject(err);
  }
);

module.exports = tmdbClient;
