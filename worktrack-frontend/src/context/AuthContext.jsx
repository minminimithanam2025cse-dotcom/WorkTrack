import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  clearAuthSession,
  getStoredToken,
  getStoredUser,
  saveAuthSession,
  setUnauthorizedHandler
} from '../services/api';
import { getCurrentProfile, loginUser, registerEmployee } from '../services/authService';

const AuthContext = createContext(null);

export function getRoleDashboardPath(role) {
  switch (role) {
    case 'admin':
      return '/admin/dashboard';
    case 'manager':
      return '/manager/dashboard';
    case 'employee':
      return '/employee/dashboard';
    default:
      return '/login';
  }
}

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => getStoredToken());
  const [user, setUser] = useState(() => getStoredUser());
  const [loading, setLoading] = useState(() => Boolean(getStoredToken()));

  const logout = useCallback(() => {
    clearAuthSession();
    setToken(null);
    setUser(null);
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(logout);
    return () => setUnauthorizedHandler(null);
  }, [logout]);

  useEffect(() => {
    let isMounted = true;

    async function verifySession() {
      const existingToken = getStoredToken();
      if (!existingToken) {
        if (isMounted) setLoading(false);
        return;
      }

      try {
        const profile = await getCurrentProfile();
        if (!isMounted) return;
        const normalizedUser = {
          ...profile,
          id: profile._id || profile.id
        };
        setUser(normalizedUser);
        const rememberInLocal = Boolean(localStorage.getItem('worktrack_token'));
        saveAuthSession(existingToken, normalizedUser, rememberInLocal);
      } catch (err) {
        if (!isMounted) return;
        if (err.status === 401 || err.status === 403 || err.status === 404) {
          logout();
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    verifySession();
    return () => {
      isMounted = false;
    };
  }, [logout]);

  const login = useCallback(async ({ email, password, rememberMe = true }) => {
    const result = await loginUser({ email, password });
    saveAuthSession(result.token, result.user, rememberMe);
    setToken(result.token);
    setUser(result.user);
    return result;
  }, []);

  const register = useCallback(async ({ name, email, phone, password }) => {
    return registerEmployee({ name, email, phone, password });
  }, []);

  const updateUserState = useCallback((updatedUser) => {
    if (!updatedUser) return;
    const normalized = {
      ...updatedUser,
      id: updatedUser._id || updatedUser.id
    };
    setUser(normalized);
    const activeToken = getStoredToken();
    const rememberInLocal = Boolean(localStorage.getItem('worktrack_token'));
    if (activeToken) {
      saveAuthSession(activeToken, normalized, rememberInLocal);
    }
  }, []);

  const value = {
    user,
    token,
    loading,
    isAuthenticated: Boolean(token && user),
    login,
    register,
    logout,
    updateUserState
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return context;
}
