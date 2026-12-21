import React from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { getRoleDashboardPath, useAuth } from '../context/AuthContext';
import Loading from '../components/Loading';

function ProtectedRoute({ allowedRoles }) {
  const { isAuthenticated, user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return <Loading message="Verifying your WorkTrack session..." />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user?.role)) {
    return <Navigate to={getRoleDashboardPath(user?.role)} replace />;
  }

  return <Outlet />;
}

export default ProtectedRoute;
