import { apiRequest } from './api';

export async function getEmployeeDashboard() {
  return apiRequest('/api/employee/dashboard', { method: 'GET' });
}

export async function getMyTasks(params = {}) {
  const query = new URLSearchParams();
  if (params.status) query.set('status', params.status);
  if (params.priority) query.set('priority', params.priority);
  const qs = query.toString();
  return apiRequest(`/api/employee/tasks${qs ? `?${qs}` : ''}`, { method: 'GET' });
}

export async function updateMyTaskStatus(taskId, status) {
  return apiRequest(`/api/employee/tasks/${taskId}/status`, {
    method: 'PATCH',
    body: { status }
  });
}

export async function getMyAttendance() {
  return apiRequest('/api/employee/attendance', { method: 'GET' });
}

export async function checkInToday() {
  return apiRequest('/api/employee/attendance/checkin', {
    method: 'POST',
    body: {}
  });
}

export async function checkOutToday() {
  return apiRequest('/api/employee/attendance/checkout', {
    method: 'PUT',
    body: {}
  });
}

export async function getMyLeaves(params = {}) {
  const query = new URLSearchParams();
  if (params.status) query.set('status', params.status);
  const qs = query.toString();
  return apiRequest(`/api/employee/leaves${qs ? `?${qs}` : ''}`, { method: 'GET' });
}

export async function getMyNotifications() {
  return apiRequest('/api/employee/notifications', { method: 'GET' });
}
