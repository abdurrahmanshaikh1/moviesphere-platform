const express = require('express');
const router = express.Router();
const mc = require('../controllers/movieController');

// ── Discovery ──────────────────────────────────────────────────────────────────
// GET /api/movies/trending?time_window=week&media_type=movie&page=1
router.get('/trending', mc.getTrending);

// GET /api/movies/popular?page=1&region=US
router.get('/popular', mc.getPopular);

// GET /api/movies/top-rated?page=1
router.get('/top-rated', mc.getTopRated);

// GET /api/movies/now-playing?page=1
router.get('/now-playing', mc.getNowPlaying);

// GET /api/movies/upcoming?page=1
router.get('/upcoming', mc.getUpcoming);

// GET /api/movies/discover?genre=28&year=2023&sort_by=popularity.desc
router.get('/discover', mc.discoverMovies);

// GET /api/movies/genres
router.get('/genres', mc.getGenres);

// ── Single movie ──────────────────────────────────────────────────────────────
// GET /api/movies/:id
router.get('/:id', mc.getMovieById);

// GET /api/movies/:id/trailer
router.get('/:id/trailer', mc.getMovieTrailer);

// GET /api/movies/:id/similar?page=1
router.get('/:id/similar', mc.getSimilar);

// GET /api/movies/:id/recommendations?page=1
router.get('/:id/recommendations', mc.getRecommendations);

// GET /api/movies/:id/credits
router.get('/:id/credits', mc.getCredits);

// GET /api/movies/:id/images
router.get('/:id/images', mc.getImages);

module.exports = router;
