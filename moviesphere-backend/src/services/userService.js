const Watchlist = require('../models/Watchlist');
const Favorite = require('../models/Favorite');
const ApiError = require('../utils/ApiError');

// ─── Generic helpers ──────────────────────────────────────────────────────────

/**
 * Find or create the user's list document (Watchlist or Favorite).
 */
const getOrCreate = async (Model, userId) => {
  let doc = await Model.findOne({ user: userId });
  if (!doc) doc = await Model.create({ user: userId, items: [] });
  return doc;
};

const itemExists = (items, tmdbId) =>
  items.some((i) => i.tmdbId === Number(tmdbId));

// ─── Watchlist ────────────────────────────────────────────────────────────────

const getWatchlist = async (userId) => {
  const doc = await getOrCreate(Watchlist, userId);
  return doc.items.sort((a, b) => new Date(b.addedAt) - new Date(a.addedAt));
};

const addToWatchlist = async (userId, itemData) => {
  const doc = await getOrCreate(Watchlist, userId);

  if (itemExists(doc.items, itemData.tmdbId)) {
    throw new ApiError(409, 'This title is already in your watchlist');
  }

  doc.items.push({ ...itemData, addedAt: new Date() });
  await doc.save();
  return doc.items;
};

const removeFromWatchlist = async (userId, tmdbId) => {
  const doc = await getOrCreate(Watchlist, userId);
  const before = doc.items.length;
  doc.items = doc.items.filter((i) => i.tmdbId !== Number(tmdbId));

  if (doc.items.length === before) {
    throw new ApiError(404, 'This title was not found in your watchlist');
  }

  await doc.save();
  return doc.items;
};

const isInWatchlist = async (userId, tmdbId) => {
  const doc = await Watchlist.findOne({ user: userId });
  return doc ? itemExists(doc.items, tmdbId) : false;
};

// ─── Favorites ────────────────────────────────────────────────────────────────

const getFavorites = async (userId) => {
  const doc = await getOrCreate(Favorite, userId);
  return doc.items.sort((a, b) => new Date(b.addedAt) - new Date(a.addedAt));
};

const addToFavorites = async (userId, itemData) => {
  const doc = await getOrCreate(Favorite, userId);

  if (itemExists(doc.items, itemData.tmdbId)) {
    throw new ApiError(409, 'This title is already in your favorites');
  }

  doc.items.push({ ...itemData, addedAt: new Date() });
  await doc.save();
  return doc.items;
};

const removeFromFavorites = async (userId, tmdbId) => {
  const doc = await getOrCreate(Favorite, userId);
  const before = doc.items.length;
  doc.items = doc.items.filter((i) => i.tmdbId !== Number(tmdbId));

  if (doc.items.length === before) {
    throw new ApiError(404, 'This title was not found in your favorites');
  }

  await doc.save();
  return doc.items;
};

const isInFavorites = async (userId, tmdbId) => {
  const doc = await Favorite.findOne({ user: userId });
  return doc ? itemExists(doc.items, tmdbId) : false;
};

module.exports = {
  getWatchlist,
  addToWatchlist,
  removeFromWatchlist,
  isInWatchlist,
  getFavorites,
  addToFavorites,
  removeFromFavorites,
  isInFavorites,
};
