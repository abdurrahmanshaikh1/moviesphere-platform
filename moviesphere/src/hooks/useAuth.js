/**
 * useAuth.js
 * ─────────────────────────────────────────────────────────────────────────────
 * Convenience hook for auth state and actions.
 *
 * Usage:
 *   const { user, isAuthenticated, login, logout, register, isLoading, error } = useAuth();
 */

import { useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  login as loginThunk,
  logout as logoutThunk,
  register as registerThunk,
  clearAuthError,
  selectUser,
  selectIsAuthenticated,
  selectAuthStatus,
  selectAuthError,
} from '../features/auth/authSlice';

const useAuth = () => {
  const dispatch        = useDispatch();
  const user            = useSelector(selectUser);
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const status          = useSelector(selectAuthStatus);
  const error           = useSelector(selectAuthError);

  const login    = useCallback((credentials) => dispatch(loginThunk(credentials)),    [dispatch]);
  const logout   = useCallback(() => dispatch(logoutThunk()),                         [dispatch]);
  const register = useCallback((credentials) => dispatch(registerThunk(credentials)), [dispatch]);
  const clearError = useCallback(() => dispatch(clearAuthError()),                    [dispatch]);

  return {
    user,
    isAuthenticated,
    isLoading: status === 'loading',
    error,
    login,
    logout,
    register,
    clearError,
  };
};

export default useAuth;
