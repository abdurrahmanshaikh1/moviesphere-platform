/**
 * watchlistSlice.js
 * ─────────────────────────────────────────────────────────────────────────────
 * Manages Watchlist AND Favorites — both stored in MongoDB via the backend.
 * Falls back gracefully when the user is not logged in (operations no-op).
 */

import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import {
  getWatchlist, addToWatchlist, removeFromWatchlist,
  getFavorites, addToFavorites, removeFromFavorites,
  buildMediaPayload,
} from '../../services/userService';

// ─── Watchlist Thunks ─────────────────────────────────────────────────────────

export const fetchWatchlist = createAsyncThunk(
  'watchlist/fetch',
  async (_, { rejectWithValue }) => {
    try { return (await getWatchlist()).data; }
    catch (err) { return rejectWithValue(err.message); }
  }
);

export const addMovieToWatchlist = createAsyncThunk(
  'watchlist/add',
  async ({ movie, mediaType = 'movie' }, { rejectWithValue }) => {
    try { return (await addToWatchlist(buildMediaPayload(movie, mediaType))).data; }
    catch (err) { return rejectWithValue(err.message); }
  }
);

export const removeMovieFromWatchlist = createAsyncThunk(
  'watchlist/remove',
  async (tmdbId, { rejectWithValue }) => {
    try { return (await removeFromWatchlist(tmdbId)).data; }
    catch (err) { return rejectWithValue(err.message); }
  }
);

// ─── Favorites Thunks ─────────────────────────────────────────────────────────

export const fetchFavorites = createAsyncThunk(
  'watchlist/fetchFavorites',
  async (_, { rejectWithValue }) => {
    try { return (await getFavorites()).data; }
    catch (err) { return rejectWithValue(err.message); }
  }
);

export const addMovieToFavorites = createAsyncThunk(
  'watchlist/addFavorite',
  async ({ movie, mediaType = 'movie' }, { rejectWithValue }) => {
    try { return (await addToFavorites(buildMediaPayload(movie, mediaType))).data; }
    catch (err) { return rejectWithValue(err.message); }
  }
);

export const removeMovieFromFavorites = createAsyncThunk(
  'watchlist/removeFavorite',
  async (tmdbId, { rejectWithValue }) => {
    try { return (await removeFromFavorites(tmdbId)).data; }
    catch (err) { return rejectWithValue(err.message); }
  }
);

// ─── Slice ────────────────────────────────────────────────────────────────────

const watchlistSlice = createSlice({
  name: 'watchlist',
  initialState: {
    items:          [],
    favItems:       [],
    status:         'idle',
    favStatus:      'idle',
    error:          null,
    favError:       null,
    pendingIds:     [],   // tmdbIds currently being added/removed (for UI spinners)
    pendingFavIds:  [],
  },
  reducers: {
    clearWatchlistError(state) { state.error = null; },
    clearFavError(state)       { state.favError = null; },
  },
  extraReducers: (builder) => {
    // ── Watchlist ─────────────────────────────────────────────────────────────
    builder
      .addCase(fetchWatchlist.pending,   (state) => { state.status = 'loading'; })
      .addCase(fetchWatchlist.fulfilled, (state, { payload }) => {
        state.status = 'succeeded';
        state.items  = payload ?? [];
      })
      .addCase(fetchWatchlist.rejected,  (state, { payload }) => {
        state.status = 'failed';
        state.error  = payload;
      });

    builder
      .addCase(addMovieToWatchlist.pending, (state, { meta }) => {
        state.pendingIds.push(meta.arg.movie?.id);
      })
      .addCase(addMovieToWatchlist.fulfilled, (state, { payload, meta }) => {
        state.pendingIds = state.pendingIds.filter((id) => id !== meta.arg.movie?.id);
        state.items      = payload ?? state.items;
      })
      .addCase(addMovieToWatchlist.rejected, (state, { payload, meta }) => {
        state.pendingIds = state.pendingIds.filter((id) => id !== meta.arg.movie?.id);
        state.error      = payload;
      });

    builder
      .addCase(removeMovieFromWatchlist.pending, (state, { meta }) => {
        state.pendingIds.push(meta.arg);
      })
      .addCase(removeMovieFromWatchlist.fulfilled, (state, { payload, meta }) => {
        state.pendingIds = state.pendingIds.filter((id) => id !== meta.arg);
        state.items      = payload ?? state.items;
      })
      .addCase(removeMovieFromWatchlist.rejected, (state, { payload, meta }) => {
        state.pendingIds = state.pendingIds.filter((id) => id !== meta.arg);
        state.error      = payload;
      });

    // ── Favorites ─────────────────────────────────────────────────────────────
    builder
      .addCase(fetchFavorites.pending,   (state) => { state.favStatus = 'loading'; })
      .addCase(fetchFavorites.fulfilled, (state, { payload }) => {
        state.favStatus = 'succeeded';
        state.favItems  = payload ?? [];
      })
      .addCase(fetchFavorites.rejected,  (state, { payload }) => {
        state.favStatus = 'failed';
        state.favError  = payload;
      });

    builder
      .addCase(addMovieToFavorites.pending, (state, { meta }) => {
        state.pendingFavIds.push(meta.arg.movie?.id);
      })
      .addCase(addMovieToFavorites.fulfilled, (state, { payload, meta }) => {
        state.pendingFavIds = state.pendingFavIds.filter((id) => id !== meta.arg.movie?.id);
        state.favItems      = payload ?? state.favItems;
      })
      .addCase(addMovieToFavorites.rejected, (state, { payload, meta }) => {
        state.pendingFavIds = state.pendingFavIds.filter((id) => id !== meta.arg.movie?.id);
        state.favError      = payload;
      });

    builder
      .addCase(removeMovieFromFavorites.pending, (state, { meta }) => {
        state.pendingFavIds.push(meta.arg);
      })
      .addCase(removeMovieFromFavorites.fulfilled, (state, { payload, meta }) => {
        state.pendingFavIds = state.pendingFavIds.filter((id) => id !== meta.arg);
        state.favItems      = payload ?? state.favItems;
      })
      .addCase(removeMovieFromFavorites.rejected, (state, { payload, meta }) => {
        state.pendingFavIds = state.pendingFavIds.filter((id) => id !== meta.arg);
        state.favError      = payload;
      });
  },
});

export const { clearWatchlistError, clearFavError } = watchlistSlice.actions;

export const selectWatchlist      = (s) => s.watchlist.items;
export const selectWatchlistStatus = (s) => s.watchlist.status;
export const selectFavItems       = (s) => s.watchlist.favItems;
export const selectFavStatus      = (s) => s.watchlist.favStatus;
export const selectIsInWatchlist  = (tmdbId) => (s) =>
  s.watchlist.items.some((i) => i.tmdbId === Number(tmdbId));
export const selectIsInFavorites  = (tmdbId) => (s) =>
  s.watchlist.favItems.some((i) => i.tmdbId === Number(tmdbId));
export const selectIsWatchlistPending = (tmdbId) => (s) =>
  s.watchlist.pendingIds.includes(tmdbId);
export const selectIsFavPending = (tmdbId) => (s) =>
  s.watchlist.pendingFavIds.includes(tmdbId);

export default watchlistSlice.reducer;
