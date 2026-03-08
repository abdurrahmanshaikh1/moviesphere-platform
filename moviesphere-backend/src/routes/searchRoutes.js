const express = require('express');
const router = express.Router();
const sc = require('../controllers/searchController');
const { searchLimiter } = require('../middleware/rateLimiter');

// GET /api/search?query=inception&type=multi&page=1
router.get('/', searchLimiter, sc.search);

// GET /api/search/movies?query=inception&page=1
router.get('/movies', searchLimiter, sc.searchMovies);

// GET /api/search/tv?query=breaking+bad&page=1
router.get('/tv', searchLimiter, sc.searchTVShows);

// GET /api/search/people?query=nolan&page=1
router.get('/people', searchLimiter, sc.searchPeople);

module.exports = router;
