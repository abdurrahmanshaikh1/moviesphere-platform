/**
 * authSlice.js
 * ─────────────────────────────────────────────────────────────────────────────
 * Manages authentication state: user object, token, loading, and error.
 * Listens for the auth:logout custom event fired by apiClient on 401.
 */

import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { registerUser, loginUser, logoutUser, fetchCurrentUser } from '../../services/authService';

// ─── Thunks ───────────────────────────────────────────────────────────────────

export const register = createAsyncThunk(
  'auth/register',
  async (credentials, { rejectWithValue }) => {
    try {
      const result = await registerUser(credentials);
      return result.data; // { user, accessToken }
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

export const login = createAsyncThunk(
  'auth/login',
  async (credentials, { rejectWithValue }) => {
    try {
      const result = await loginUser(credentials);
      return result.data; // { user, accessToken }
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

export const logout = createAsyncThunk(
  'auth/logout',
  async (_, { rejectWithValue }) => {
    try {
      await logoutUser();
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

export const loadCurrentUser = createAsyncThunk(
  'auth/loadCurrentUser',
  async (_, { rejectWithValue }) => {
    try {
      const result = await fetchCurrentUser();
      return result.data; // user object
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

// ─── Slice ────────────────────────────────────────────────────────────────────

const authSlice = createSlice({
  name: 'auth',
  initialState: {
    user:            null,
    isAuthenticated: !!localStorage.getItem('accessToken'),
    status:          'idle',
    error:           null,
  },
  reducers: {
    // Called by apiClient's auth:logout event listener in App.js
    forceLogout(state) {
      state.user            = null;
      state.isAuthenticated = false;
      state.status          = 'idle';
      state.error           = null;
    },
    clearAuthError(state) { state.error = null; },
  },
  extraReducers: (builder) => {
    const loading  = (state) => { state.status = 'loading'; state.error = null; };
    const rejected = (state, { payload }) => { state.status = 'failed'; state.error = payload; };

    // Register
    builder
      .addCase(register.pending,   loading)
      .addCase(register.fulfilled, (state, { payload }) => {
        state.status          = 'succeeded';
        state.user            = payload?.user ?? null;
        state.isAuthenticated = true;
      })
      .addCase(register.rejected, rejected);

    // Login
    builder
      .addCase(login.pending,   loading)
      .addCase(login.fulfilled, (state, { payload }) => {
        state.status          = 'succeeded';
        state.user            = payload?.user ?? null;
        state.isAuthenticated = true;
      })
      .addCase(login.rejected, rejected);

    // Logout
    builder
      .addCase(logout.pending,   loading)
      .addCase(logout.fulfilled, (state) => {
        state.status          = 'idle';
        state.user            = null;
        state.isAuthenticated = false;
      })
      .addCase(logout.rejected, (state) => {
        // Logout failed on server but clear client state anyway
        state.user            = null;
        state.isAuthenticated = false;
        state.status          = 'idle';
      });

    // Load current user on app boot
    builder
      .addCase(loadCurrentUser.pending,   loading)
      .addCase(loadCurrentUser.fulfilled, (state, { payload }) => {
        state.status          = 'succeeded';
        state.user            = payload;
        state.isAuthenticated = true;
      })
      .addCase(loadCurrentUser.rejected, (state) => {
        // Token invalid or expired — clear auth state silently
        state.status          = 'idle';
        state.user            = null;
        state.isAuthenticated = false;
        localStorage.removeItem('accessToken');
      });
  },
});

export const { forceLogout, clearAuthError } = authSlice.actions;

export const selectAuth            = (s) => s.auth;
export const selectUser            = (s) => s.auth.user;
export const selectIsAuthenticated = (s) => s.auth.isAuthenticated;
export const selectAuthStatus      = (s) => s.auth.status;
export const selectAuthError       = (s) => s.auth.error;

export default authSlice.reducer;
