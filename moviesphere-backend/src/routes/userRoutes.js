const express = require('express');
const router = express.Router();
const uc = require('../controllers/userController');
const { protect } = require('../middleware/auth');
const { validate, watchlistSchema, favoriteSchema } = require('../utils/validators');

// All user routes require authentication
router.use(protect);

// ── Profile ────────────────────────────────────────────────────────────────────
router.get('/profile',  uc.getProfile);
router.patch('/profile', uc.updateProfile);

// ── Watchlist ──────────────────────────────────────────────────────────────────
router.get('/watchlist',               uc.getWatchlist);
router.post('/watchlist',              validate(watchlistSchema), uc.addToWatchlist);
router.delete('/watchlist/:tmdbId',    uc.removeFromWatchlist);
router.get('/watchlist/:tmdbId/check', uc.checkWatchlist);

// ── Favorites ──────────────────────────────────────────────────────────────────
router.get('/favorites',               uc.getFavorites);
router.post('/favorites',              validate(favoriteSchema), uc.addToFavorites);
router.delete('/favorites/:tmdbId',    uc.removeFromFavorites);
router.get('/favorites/:tmdbId/check', uc.checkFavorite);

module.exports = router;
