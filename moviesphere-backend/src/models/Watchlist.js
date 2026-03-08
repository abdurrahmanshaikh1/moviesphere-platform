const mongoose = require('mongoose');

const mediaItemSchema = new mongoose.Schema(
  {
    tmdbId: { type: Number, required: true },
    mediaType: { type: String, enum: ['movie', 'tv'], required: true },
    title: { type: String, required: true, trim: true },
    posterPath: { type: String, default: null },
    backdropPath: { type: String, default: null },
    releaseDate: { type: String, default: null },
    voteAverage: { type: Number, default: 0, min: 0, max: 10 },
    overview: { type: String, default: null },
    genreIds: { type: [Number], default: [] },
    addedAt: { type: Date, default: Date.now },
  },
  { _id: false } // no subdoc _id needed
);

const watchlistSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true, // one watchlist doc per user
    },
    items: {
      type: [mediaItemSchema],
      default: [],
    },
  },
  { timestamps: true }
);

// ─── Compound index: fast lookup by user + tmdbId ─────────────────────────────
watchlistSchema.index({ user: 1, 'items.tmdbId': 1 });

module.exports = mongoose.model('Watchlist', watchlistSchema);
