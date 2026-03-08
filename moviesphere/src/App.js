import React, { Suspense, lazy, useEffect } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { loadCurrentUser, forceLogout, selectIsAuthenticated } from './features/auth/authSlice';
import { fetchWatchlist, fetchFavorites } from './features/watchlist/watchlistSlice';
import ProtectedRoute from './components/auth/ProtectedRoute';
import PageLoader from './components/ui/PageLoader';

const HomePage         = lazy(() => import('./pages/HomePage'));
const SearchPage       = lazy(() => import('./pages/SearchPage'));
const MovieDetailPage  = lazy(() => import('./pages/MovieDetailPage'));
const LoginPage        = lazy(() => import('./pages/LoginPage'));
const SignupPage       = lazy(() => import('./pages/SignupPage'));
const AuthCallbackPage = lazy(() => import('./pages/AuthCallbackPage'));
const DashboardPage    = lazy(() => import('./pages/DashboardPage'));
const FavoritesPage    = lazy(() => import('./pages/FavoritesPage'));
const NotFoundPage     = lazy(() => import('./pages/NotFoundPage'));

const App = () => {
  const dispatch    = useDispatch();
  const isAuth      = useSelector(selectIsAuthenticated);

  // Rehydrate auth token on page load
  useEffect(() => {
    if (localStorage.getItem('accessToken')) dispatch(loadCurrentUser());
  }, [dispatch]);

  // Fetch server data after login
  useEffect(() => {
    if (isAuth) { dispatch(fetchWatchlist()); dispatch(fetchFavorites()); }
  }, [dispatch, isAuth]);

  // Listen for apiClient forced-logout event (unrecoverable 401)
  useEffect(() => {
    const fn = () => dispatch(forceLogout());
    window.addEventListener('auth:logout', fn);
    return () => window.removeEventListener('auth:logout', fn);
  }, [dispatch]);

  return (
    <BrowserRouter>
      <Suspense fallback={<PageLoader />}>
        <Routes>
          <Route path="/"              element={<HomePage />} />
          <Route path="/search"        element={<SearchPage />} />
          <Route path="/movie/:id"     element={<MovieDetailPage />} />
          <Route path="/login"         element={<LoginPage />} />
          <Route path="/signup"        element={<SignupPage />} />
          <Route path="/auth/callback" element={<AuthCallbackPage />} />
          <Route path="/dashboard"     element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />
          <Route path="/favorites"     element={<ProtectedRoute><FavoritesPage /></ProtectedRoute>} />
          <Route path="*"              element={<NotFoundPage />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
};
export default App;
