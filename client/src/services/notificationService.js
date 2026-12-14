const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api'

async function requestNotificationApi(path, method = 'GET') {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
    },
    credentials: 'include',
  })

  let payload = null
  try {
    payload = await response.json()
  } catch {
    payload = null
  }

  if (!response.ok) {
    throw new Error(
      payload?.message || `Notification request failed (status ${response.status}).`,
    )
  }

  return payload
}

/**
 * Fetches donor notifications from the backend REST API.
 */
export function fetchDonorNotifications() {
  return requestNotificationApi('/donor/notifications', 'GET')
}

/**
 * Marks a single donor notification as read on the backend.
 */
export function markNotificationRead(notificationId) {
  return requestNotificationApi(
    `/donor/notifications/${notificationId}/read`,
    'PATCH',
  )
}

/**
 * Marks all donor notifications as read on the backend.
 */
export function markAllNotificationsRead() {
  return requestNotificationApi('/donor/notifications/read-all', 'PATCH')
}

/**
 * Deletes a donor notification on the backend.
 */
export function deleteDonorNotification(notificationId) {
  return requestNotificationApi(
    `/donor/notifications/${notificationId}`,
    'DELETE',
  )
}

/**
 * Fetches receiver notifications from the backend REST API.
 */
export function fetchReceiverNotifications() {
  return requestNotificationApi('/receiver/notifications', 'GET')
}

/**
 * Marks a single receiver notification as read on the backend.
 */
export function markReceiverNotificationRead(notificationId) {
  return requestNotificationApi(
    `/receiver/notifications/${notificationId}/read`,
    'PATCH',
  )
}

/**
 * Marks all receiver notifications as read on the backend.
 */
export function markAllReceiverNotificationsRead() {
  return requestNotificationApi('/receiver/notifications/read-all', 'PATCH')
}

/**
 * Deletes a receiver notification on the backend.
 */
export function deleteReceiverNotification(notificationId) {
  return requestNotificationApi(
    `/receiver/notifications/${notificationId}`,
    'DELETE',
  )
}

/**
 * Placeholder subscription hook for future Socket.IO notification events.
 * Returns an unsubscribe cleanup callback.
 */
export function subscribeToNotificationEvents(_onEvent) {
  // Future Socket.IO client listener (e.g. socket.on('notification:new', onEvent))
  return () => {}
}
