import { apiRequest } from './api';

export async function getAttendance(params = {}) {
  const query = new URLSearchParams();
  if (params.employee) query.set('employee', params.employee);
  if (params.status) query.set('status', params.status);
  if (params.date) query.set('date', params.date);
  const qs = query.toString();
  return apiRequest(`/api/attendance/getattendance${qs ? `?${qs}` : ''}`, { method: 'GET' });
}

export async function createAttendance(payload) {
  return apiRequest('/api/attendance/createattendance', {
    method: 'POST',
    body: payload
  });
}

export async function updateAttendance(id, payload) {
  return apiRequest(`/api/attendance/updateattendance/${id}`, {
    method: 'PUT',
    body: payload
  });
}

export async function deleteAttendance(id) {
  return apiRequest(`/api/attendance/deleteattendance/${id}`, {
    method: 'DELETE'
  });
}
