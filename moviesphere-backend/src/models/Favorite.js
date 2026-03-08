const mongoose = require('mongoose');

// Re-uses the same shape as Watchlist — kept as a separate collection
// so favourites and watchlist can be managed independently.
const mediaItemSchema = new mongoose.Schema(
  {
    tmdbId: { type: Number, required: true },
    mediaType: { type: String, enum: ['movie', 'tv'], required: true },
    title: { type: String, required: true, trim: true },
    posterPath: { type: String, default: null },
    backdropPath: { type: String, default: null },
    releaseDate: { type: String, default: null },
    voteAverage: { type: Number, default: 0 },
    overview: { type: String, default: null },
    genreIds: { type: [Number], default: [] },
    addedAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const favoriteSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    items: {
      type: [mediaItemSchema],
      default: [],
    },
  },
  { timestamps: true }
);

favoriteSchema.index({ user: 1, 'items.tmdbId': 1 });

module.exports = mongoose.model('Favorite', favoriteSchema);
