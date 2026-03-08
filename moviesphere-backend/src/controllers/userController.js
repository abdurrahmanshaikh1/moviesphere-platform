const userService = require('../services/userService');
const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/ApiResponse');
const ApiError = require('../utils/ApiError');

// ─── Profile ──────────────────────────────────────────────────────────────────

// GET /api/user/profile
const getProfile = asyncHandler(async (req, res) => {
  sendSuccess(res, 200, 'Profile fetched', req.user);
});

// PATCH /api/user/profile
const updateProfile = asyncHandler(async (req, res) => {
  const { name, avatar } = req.body;
  const updates = {};
  if (name) updates.name = name;
  if (avatar !== undefined) updates.avatar = avatar;

  const User = require('../models/User');
  const updated = await User.findByIdAndUpdate(req.user._id, updates, {
    new: true, runValidators: true,
  });

  if (!updated) throw new ApiError(404, 'User not found');
  sendSuccess(res, 200, 'Profile updated', updated);
});

// ─── Watchlist ────────────────────────────────────────────────────────────────

// GET /api/user/watchlist
const getWatchlist = asyncHandler(async (req, res) => {
  const items = await userService.getWatchlist(req.user._id);
  sendSuccess(res, 200, 'Watchlist fetched', items, { count: items.length });
});

// POST /api/user/watchlist
const addToWatchlist = asyncHandler(async (req, res) => {
  const items = await userService.addToWatchlist(req.user._id, req.body);
  sendSuccess(res, 201, 'Added to watchlist', items, { count: items.length });
});

// DELETE /api/user/watchlist/:tmdbId
const removeFromWatchlist = asyncHandler(async (req, res) => {
  const { tmdbId } = req.params;
  if (!tmdbId || isNaN(tmdbId)) throw new ApiError(400, 'Invalid tmdbId');

  const items = await userService.removeFromWatchlist(req.user._id, tmdbId);
  sendSuccess(res, 200, 'Removed from watchlist', items, { count: items.length });
});

// GET /api/user/watchlist/:tmdbId/check
const checkWatchlist = asyncHandler(async (req, res) => {
  const inList = await userService.isInWatchlist(req.user._id, req.params.tmdbId);
  sendSuccess(res, 200, 'Watchlist status checked', { inWatchlist: inList });
});

// ─── Favorites ────────────────────────────────────────────────────────────────

// GET /api/user/favorites
const getFavorites = asyncHandler(async (req, res) => {
  const items = await userService.getFavorites(req.user._id);
  sendSuccess(res, 200, 'Favorites fetched', items, { count: items.length });
});

// POST /api/user/favorites
const addToFavorites = asyncHandler(async (req, res) => {
  const items = await userService.addToFavorites(req.user._id, req.body);
  sendSuccess(res, 201, 'Added to favorites', items, { count: items.length });
});

// DELETE /api/user/favorites/:tmdbId
const removeFromFavorites = asyncHandler(async (req, res) => {
  const { tmdbId } = req.params;
  if (!tmdbId || isNaN(tmdbId)) throw new ApiError(400, 'Invalid tmdbId');

  const items = await userService.removeFromFavorites(req.user._id, tmdbId);
  sendSuccess(res, 200, 'Removed from favorites', items, { count: items.length });
});

// GET /api/user/favorites/:tmdbId/check
const checkFavorite = asyncHandler(async (req, res) => {
  const inList = await userService.isInFavorites(req.user._id, req.params.tmdbId);
  sendSuccess(res, 200, 'Favorite status checked', { isFavorite: inList });
});

module.exports = {
  getProfile,
  updateProfile,
  getWatchlist,
  addToWatchlist,
  removeFromWatchlist,
  checkWatchlist,
  getFavorites,
  addToFavorites,
  removeFromFavorites,
  checkFavorite,
};
