/**
 * moviesSlice.js
 * ─────────────────────────────────────────────────────────────────────────────
 * All thunks now call the BACKEND service layer.
 * Backend response envelope: { data, meta, message, success }
 * data  → array of movies or single movie object
 * meta  → { page, totalPages, totalResults, hasNextPage, hasPrevPage }
 */

import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import {
  fetchTrendingFromBackend,
  fetchPopularFromBackend,
  fetchTopRatedFromBackend,
  fetchNowPlayingFromBackend,
  fetchMovieDetailsFromBackend,
  fetchMovieTrailerFromBackend,
} from '../../services/movieService';

// ─── Helpers ──────────────────────────────────────────────────────────────────

const buildListHandlers = (key) => ({
  pending: (state) => {
    state[key].status = 'loading';
    state[key].error = null;
  },
  fulfilled: (state, { payload, meta }) => {
    state[key].status = 'succeeded';
    const isFirstPage = !meta.arg?.page || meta.arg.page === 1;
    state[key].items = isFirstPage
      ? payload.data
      : [...state[key].items, ...payload.data];
    state[key].page         = payload.meta?.page         ?? 1;
    state[key].totalPages   = payload.meta?.totalPages   ?? 1;
    state[key].totalResults = payload.meta?.totalResults ?? 0;
    state[key].hasNextPage  = payload.meta?.hasNextPage  ?? false;
  },
  rejected: (state, { payload }) => {
    state[key].status = 'failed';
    state[key].error = payload;
  },
});

// ─── Async Thunks ─────────────────────────────────────────────────────────────

export const loadTrendingMovies = createAsyncThunk(
  'movies/loadTrending',
  async (args = {}, { rejectWithValue }) => {
    try { return await fetchTrendingFromBackend(args); }
    catch (err) { return rejectWithValue(err.message); }
  }
);

export const loadPopularMovies = createAsyncThunk(
  'movies/loadPopular',
  async (args = {}, { rejectWithValue }) => {
    try { return await fetchPopularFromBackend(args); }
    catch (err) { return rejectWithValue(err.message); }
  }
);

export const loadTopRatedMovies = createAsyncThunk(
  'movies/loadTopRated',
  async (args = {}, { rejectWithValue }) => {
    try { return await fetchTopRatedFromBackend(args); }
    catch (err) { return rejectWithValue(err.message); }
  }
);

export const loadNowPlayingMovies = createAsyncThunk(
  'movies/loadNowPlaying',
  async (args = {}, { rejectWithValue }) => {
    try { return await fetchNowPlayingFromBackend(args); }
    catch (err) { return rejectWithValue(err.message); }
  }
);

export const loadMovieDetails = createAsyncThunk(
  'movies/loadDetails',
  async (movieId, { rejectWithValue }) => {
    try { return await fetchMovieDetailsFromBackend(movieId); }
    catch (err) { return rejectWithValue(err.message); }
  }
);

export const loadMovieTrailer = createAsyncThunk(
  'movies/loadTrailer',
  async (movieId, { rejectWithValue }) => {
    try { return await fetchMovieTrailerFromBackend(movieId); }
    catch (err) { return rejectWithValue(err.message); }
  }
);

// ─── Initial State ────────────────────────────────────────────────────────────

const listState = () => ({
  items: [], page: 1, totalPages: 1, totalResults: 0,
  hasNextPage: false, status: 'idle', error: null,
});

const initialState = {
  trending:   listState(),
  popular:    listState(),
  topRated:   listState(),
  nowPlaying: listState(),
  detail: {
    data: null, trailer: null,
    status: 'idle', error: null,
    trailerStatus: 'idle', trailerError: null,
  },
  favorites: [],
};

// ─── Slice ────────────────────────────────────────────────────────────────────

const moviesSlice = createSlice({
  name: 'movies',
  initialState,
  reducers: {
    toggleFavorite(state, { payload }) {
      const idx = state.favorites.findIndex((m) => m.id === payload.id);
      if (idx >= 0) state.favorites.splice(idx, 1);
      else state.favorites.push(payload);
    },
    clearDetail(state) { state.detail = initialState.detail; },
    resetList(state, { payload }) {
      if (state[payload]) state[payload] = listState();
    },
  },
  extraReducers: (builder) => {
    const attach = (thunk, key) => {
      const h = buildListHandlers(key);
      builder
        .addCase(thunk.pending,   h.pending)
        .addCase(thunk.fulfilled, h.fulfilled)
        .addCase(thunk.rejected,  h.rejected);
    };
    attach(loadTrendingMovies,   'trending');
    attach(loadPopularMovies,    'popular');
    attach(loadTopRatedMovies,   'topRated');
    attach(loadNowPlayingMovies, 'nowPlaying');

    builder
      .addCase(loadMovieDetails.pending,   (state) => { state.detail.status = 'loading'; state.detail.error = null; })
      .addCase(loadMovieDetails.fulfilled, (state, { payload }) => { state.detail.status = 'succeeded'; state.detail.data = payload.data; })
      .addCase(loadMovieDetails.rejected,  (state, { payload }) => { state.detail.status = 'failed'; state.detail.error = payload; });

    builder
      .addCase(loadMovieTrailer.pending,   (state) => { state.detail.trailerStatus = 'loading'; state.detail.trailerError = null; })
      .addCase(loadMovieTrailer.fulfilled, (state, { payload }) => { state.detail.trailerStatus = 'succeeded'; state.detail.trailer = payload.data; })
      .addCase(loadMovieTrailer.rejected,  (state, { payload }) => { state.detail.trailerStatus = 'failed'; state.detail.trailerError = payload; state.detail.trailer = null; });
  },
});

export const { toggleFavorite, clearDetail, resetList } = moviesSlice.actions;

export const selectTrending      = (s) => s.movies.trending;
export const selectPopular       = (s) => s.movies.popular;
export const selectTopRated      = (s) => s.movies.topRated;
export const selectNowPlaying    = (s) => s.movies.nowPlaying;
export const selectMovieDetail   = (s) => s.movies.detail;
export const selectFavorites     = (s) => s.movies.favorites;
export const selectIsFavorite    = (id) => (s) => s.movies.favorites.some((m) => m.id === id);
export const selectMovieTrailer  = (s) => s.movies.detail.trailer;
export const selectTrailerStatus = (s) => s.movies.detail.trailerStatus;

export default moviesSlice.reducer;
