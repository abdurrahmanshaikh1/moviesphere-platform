/**
 * Generic Axios client for any third-party HTTP calls from the backend.
 * (Not used for TMDB — that has its own configured client in config/tmdb.js)
 *
 * NOTE: The frontend should have its own apiClient.js in the React project.
 * This backend file should never contain ES module `import` syntax.
 */
const axios = require('axios');

const apiClient = axios.create({
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

module.exports = apiClient;
