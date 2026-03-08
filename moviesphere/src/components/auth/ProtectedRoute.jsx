import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { selectIsAuthenticated, selectAuthStatus } from '../../features/auth/authSlice';
import PageLoader from '../ui/PageLoader';

const ProtectedRoute = ({ children, redirectTo = '/login' }) => {
  const isAuth   = useSelector(selectIsAuthenticated);
  const status   = useSelector(selectAuthStatus);
  const location = useLocation();

  if (status === 'loading') return <PageLoader message="Verifying session…" />;
  if (!isAuth) return <Navigate to={redirectTo} state={{ from: location }} replace />;
  return children;
};
export default ProtectedRoute;
