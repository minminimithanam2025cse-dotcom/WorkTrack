import { apiRequest } from './api';

export async function getDepartments(params = {}) {
  const query = new URLSearchParams();
  if (params.status) query.set('status', params.status);
  const qs = query.toString();
  return apiRequest(`/api/departments/getdepartments${qs ? `?${qs}` : ''}`, {
    method: 'GET'
  });
}

export async function getDepartmentById(id) {
  return apiRequest(`/api/departments/getdepartmentById/${id}`, { method: 'GET' });
}

export async function createDepartment(payload) {
  return apiRequest('/api/departments/createdepartment', {
    method: 'POST',
    body: payload
  });
}

export async function updateDepartment(id, payload) {
  return apiRequest(`/api/departments/updatedepartment/${id}`, {
    method: 'PUT',
    body: payload
  });
}

export async function deleteDepartment(id) {
  return apiRequest(`/api/departments/deletedepartment/${id}`, {
    method: 'DELETE'
  });
}
