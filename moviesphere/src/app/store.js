/**
 * store.js
 * ─────────────────────────────────────────────────────────────────────────────
 * Central Redux store — imports all feature slices.
 */

import { configureStore } from '@reduxjs/toolkit';
import moviesReducer    from '../features/movies/moviesSlice';
import searchReducer    from '../features/search/searchSlice';
import authReducer      from '../features/auth/authSlice';
import watchlistReducer from '../features/watchlist/watchlistSlice';

export const store = configureStore({
  reducer: {
    movies:    moviesReducer,
    search:    searchReducer,
    auth:      authReducer,
    watchlist: watchlistReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({ serializableCheck: false }),
});
