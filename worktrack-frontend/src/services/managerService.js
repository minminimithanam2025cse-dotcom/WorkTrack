import { apiRequest } from './api';

export async function getManagerDashboard() {
  return apiRequest('/api/manager/dashboard', { method: 'GET' });
}

export async function getTeamMembers() {
  return apiRequest('/api/manager/team', { method: 'GET' });
}

export async function getTeamTasks(params = {}) {
  const query = new URLSearchParams();
  if (params.status) query.set('status', params.status);
  if (params.priority) query.set('priority', params.priority);
  const qs = query.toString();
  return apiRequest(`/api/manager/tasks${qs ? `?${qs}` : ''}`, { method: 'GET' });
}

export async function getTeamAttendance(params = {}) {
  const query = new URLSearchParams();
  if (params.date) query.set('date', params.date);
  if (params.status) query.set('status', params.status);
  const qs = query.toString();
  return apiRequest(`/api/manager/attendance${qs ? `?${qs}` : ''}`, { method: 'GET' });
}

export async function getTeamLeaves(params = {}) {
  const query = new URLSearchParams();
  if (params.status) query.set('status', params.status);
  const qs = query.toString();
  return apiRequest(`/api/manager/leaves${qs ? `?${qs}` : ''}`, { method: 'GET' });
}

export async function reviewTeamLeave(leaveId, payload) {
  return apiRequest(`/api/manager/leaves/${leaveId}/review`, {
    method: 'PUT',
    body: payload
  });
}
