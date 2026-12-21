import { apiRequest } from './api';

export async function getNotifications(params = {}) {
  const query = new URLSearchParams();
  if (params.isRead !== undefined && params.isRead !== '') {
    query.set('isRead', String(params.isRead));
  }
  if (params.type) query.set('type', params.type);
  if (params.recipient) query.set('recipient', params.recipient);
  const qs = query.toString();
  return apiRequest(`/api/notifications/getnotifications${qs ? `?${qs}` : ''}`, {
    method: 'GET'
  });
}

export async function createNotification(payload) {
  return apiRequest('/api/notifications/createnotification', {
    method: 'POST',
    body: payload
  });
}

export async function updateNotification(id, payload) {
  return apiRequest(`/api/notifications/updatenotification/${id}`, {
    method: 'PUT',
    body: payload
  });
}

export async function markAllNotificationsRead() {
  return apiRequest('/api/notifications/read-all', {
    method: 'PATCH'
  });
}

export async function deleteNotification(id) {
  return apiRequest(`/api/notifications/deletenotification/${id}`, {
    method: 'DELETE'
  });
}
