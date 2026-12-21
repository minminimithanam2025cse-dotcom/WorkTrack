const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8888';

export const TOKEN_KEY = 'worktrack_token';
export const USER_KEY = 'worktrack_user';

export function getStoredToken() {
  return localStorage.getItem(TOKEN_KEY) || sessionStorage.getItem(TOKEN_KEY) || null;
}

export function getStoredUser() {
  const raw = localStorage.getItem(USER_KEY) || sessionStorage.getItem(USER_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function saveAuthSession(token, user, rememberMe = true) {
  clearAuthSession();
  const targetStorage = rememberMe ? localStorage : sessionStorage;
  if (token) {
    targetStorage.setItem(TOKEN_KEY, token);
  }
  if (user) {
    targetStorage.setItem(USER_KEY, JSON.stringify(user));
  }
}

export function clearAuthSession() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
  sessionStorage.removeItem(TOKEN_KEY);
  sessionStorage.removeItem(USER_KEY);
}

let unauthorizedHandler = null;

export function setUnauthorizedHandler(handler) {
  unauthorizedHandler = handler;
}

export async function apiRequest(endpoint, options = {}) {
  const { method = 'GET', body, headers = {}, skipAuth = false } = options;
  const token = getStoredToken();

  const requestHeaders = {
    'Content-Type': 'application/json',
    ...headers
  };

  if (!skipAuth && token) {
    requestHeaders.Authorization = `Bearer ${token}`;
  }

  let response;
  try {
    response = await fetch(`${API_BASE_URL}${endpoint}`, {
      method,
      headers: requestHeaders,
      body: body !== undefined ? JSON.stringify(body) : undefined
    });
  } catch {
    throw new Error('Unable to reach WorkTrack server at http://localhost:8888. Please ensure the backend is running.');
  }

  let data = null;
  const text = await response.text();
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = { message: text };
    }
  }

  if (!response.ok) {
    if (response.status === 401 && !skipAuth && typeof unauthorizedHandler === 'function') {
      unauthorizedHandler();
    }
    const err = new Error(data?.message || `Request failed with status ${response.status}`);
    err.status = response.status;
    err.data = data;
    throw err;
  }

  return data;
}

export { API_BASE_URL };
