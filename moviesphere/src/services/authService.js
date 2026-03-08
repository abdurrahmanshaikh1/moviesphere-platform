/**
 * authService.js
 * ─────────────────────────────────────────────────────────────────────────────
 * Wraps all auth-related backend calls.
 * Token storage is handled HERE, not in components or thunks.
 */

import apiClient from './apiClient';

/** POST /api/auth/register */
export const registerUser = async ({ name, email, password }) => {
  const result = await apiClient.post('/auth/register', { name, email, password });
  if (result.data?.accessToken) {
    localStorage.setItem('accessToken', result.data.accessToken);
  }
  return result;
};

/** POST /api/auth/login */
export const loginUser = async ({ email, password }) => {
  const result = await apiClient.post('/auth/login', { email, password });
  if (result.data?.accessToken) {
    localStorage.setItem('accessToken', result.data.accessToken);
  }
  return result;
};

/** POST /api/auth/logout */
export const logoutUser = async () => {
  try {
    await apiClient.post('/auth/logout');
  } finally {
    localStorage.removeItem('accessToken');
  }
};

/** GET /api/auth/me */
export const fetchCurrentUser = () => apiClient.get('/auth/me');

/** POST /api/auth/refresh — called by apiClient interceptor automatically */
export const refreshToken = () => apiClient.post('/auth/refresh');
