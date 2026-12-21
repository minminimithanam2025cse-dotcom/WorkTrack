import { apiRequest } from './api';

export async function getLeaves(params = {}) {
  const query = new URLSearchParams();
  if (params.employee) query.set('employee', params.employee);
  if (params.status) query.set('status', params.status);
  if (params.leaveType) query.set('leaveType', params.leaveType);
  const qs = query.toString();
  return apiRequest(`/api/leaves/getleaves${qs ? `?${qs}` : ''}`, { method: 'GET' });
}

export async function applyLeave(payload) {
  return apiRequest('/api/leaves/applyleave', {
    method: 'POST',
    body: payload
  });
}

export async function updateLeave(id, payload) {
  return apiRequest(`/api/leaves/updateleave/${id}`, {
    method: 'PUT',
    body: payload
  });
}

export async function deleteLeave(id) {
  return apiRequest(`/api/leaves/deleteleave/${id}`, {
    method: 'DELETE'
  });
}
