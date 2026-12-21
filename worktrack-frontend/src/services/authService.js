import { apiRequest } from './api';

export async function loginUser({ email, password }) {
  const data = await apiRequest('/api/users/login', {
    method: 'POST',
    body: { email, password },
    skipAuth: true
  });

  const token = data?.token || data?.Token;
  const user = data?.user || null;

  if (!token || !user) {
    throw new Error(data?.message || 'Unexpected login response from server.');
  }

  return {
    message: data.message,
    token,
    user
  };
}

export async function registerEmployee({ name, email, phone, password }) {
  // Public registration is strictly for employees; backend defaults role to "employee".
  const data = await apiRequest('/api/users/register', {
    method: 'POST',
    body: { name, email, phone, password },
    skipAuth: true
  });

  return data;
}

export async function getCurrentProfile() {
  return apiRequest('/api/users/me', { method: 'GET' });
}
