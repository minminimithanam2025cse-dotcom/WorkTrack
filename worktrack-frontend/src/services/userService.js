import { apiRequest } from './api';

export async function getMyProfile() {
  return apiRequest('/api/users/me', { method: 'GET' });
}

export async function getAllUsers(params = {}) {
  const query = new URLSearchParams();
  if (params.role) query.set('role', params.role);
  if (params.department) query.set('department', params.department);
  if (params.status) query.set('status', params.status);
  const qs = query.toString();
  return apiRequest(`/api/users${qs ? `?${qs}` : ''}`, { method: 'GET' });
}

export async function getEmployees() {
  return apiRequest('/api/users/employees', { method: 'GET' });
}

export async function getManagers() {
  return apiRequest('/api/users/managers', { method: 'GET' });
}

export async function getUserById(id) {
  return apiRequest(`/api/users/${id}`, { method: 'GET' });
}

export async function updateUserById(id, payload) {
  return apiRequest(`/api/users/${id}`, {
    method: 'PUT',
    body: payload
  });
}

export async function createUserAccount(payload) {
  return apiRequest('/api/users/register', {
    method: 'POST',
    body: payload
  });
}

export async function deleteUserById(id) {
  return apiRequest(`/api/users/${id}`, { method: 'DELETE' });
}
