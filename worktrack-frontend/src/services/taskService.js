import { apiRequest } from './api';

export async function getTasks(params = {}) {
  const query = new URLSearchParams();
  if (params.status) query.set('status', params.status);
  if (params.priority) query.set('priority', params.priority);
  if (params.department) query.set('department', params.department);
  const qs = query.toString();
  return apiRequest(`/api/tasks/gettasks${qs ? `?${qs}` : ''}`, { method: 'GET' });
}

export async function getTaskById(id) {
  return apiRequest(`/api/tasks/gettaskById/${id}`, { method: 'GET' });
}

export async function createTask(payload) {
  return apiRequest('/api/tasks/createtask', {
    method: 'POST',
    body: payload
  });
}

export async function updateTask(id, payload) {
  return apiRequest(`/api/tasks/updatetask/${id}`, {
    method: 'PUT',
    body: payload
  });
}

export async function deleteTask(id) {
  return apiRequest(`/api/tasks/deletetask/${id}`, {
    method: 'DELETE'
  });
}
