import { apiClient } from './apiClient.js'

const SYNC_EVENT_NAME = 'foodcircle:notifications-sync'

export const NOTIFICATION_TYPE_META = {
  new_request: { label: 'New Request', tone: 'primary' },
  request_approved: { label: 'Request Approved', tone: 'success' },
  request_rejected: { label: 'Request Rejected', tone: 'danger' },
  request_cancelled: { label: 'Request Cancelled', tone: 'neutral' },
  donation_expiring: { label: 'Donation Expiring', tone: 'warning' },
  donation_expired: { label: 'Donation Expired', tone: 'danger' },
  pickup_reminder: { label: 'Pickup Update', tone: 'primary' },
  pickup_completed: { label: 'Handover Completed', tone: 'success' },
  system_announcement: { label: 'Announcement', tone: 'neutral' },
}

export const NOTIFICATION_TYPE_FILTER_OPTIONS = [
  { value: '', label: 'All Categories' },
  { value: 'new_request', label: 'New Requests' },
  { value: 'request_approved', label: 'Request Approved' },
  { value: 'request_rejected', label: 'Request Rejected' },
  { value: 'request_cancelled', label: 'Request Cancelled' },
  { value: 'pickup_reminder', label: 'Pickup Updates' },
  { value: 'pickup_completed', label: 'Handover Completed' },
  { value: 'donation_expiring', label: 'Expiring Donations' },
  { value: 'donation_expired', label: 'Expired Donations' },
  { value: 'system_announcement', label: 'Announcements' },
]

export function getNotificationTypeMeta(type) {
  return (
    NOTIFICATION_TYPE_META[type] || {
      label: type ? String(type).replaceAll('_', ' ') : 'Notification',
      tone: 'neutral',
    }
  )
}

export function getNotificationTargetPath(notification, role = 'donor') {
  const type = notification?.type || ''
  const donationId = notification?.relatedDonation
  const requestId = notification?.relatedRequest

  if (role === 'receiver') {
    if (
      type === 'request_approved' ||
      type === 'request_rejected' ||
      type === 'request_cancelled'
    ) {
      return '/receiver/requests'
    }
    if (type === 'pickup_reminder' || type === 'pickup_completed') {
      return requestId
        ? `/receiver/pickups?request=${requestId}`
        : '/receiver/pickups'
    }
    if (type === 'donation_expiring' || type === 'donation_expired') {
      return donationId ? `/donations/${donationId}` : '/receiver/discover'
    }
    return null
  }

  if (role === 'donor') {
    if (type === 'new_request' || type === 'request_cancelled') {
      return donationId
        ? `/donor/requests?donation=${donationId}`
        : '/donor/requests'
    }
    if (type === 'pickup_reminder' || type === 'pickup_completed') {
      return '/donor/pickups'
    }
    if (type === 'donation_expiring' || type === 'donation_expired') {
      return '/donor/donations'
    }
    return null
  }

  if (role === 'admin') {
    if (
      type === 'new_request' ||
      type === 'request_approved' ||
      type === 'request_rejected' ||
      type === 'request_cancelled'
    ) {
      return '/admin/requests'
    }
    if (type === 'pickup_reminder' || type === 'pickup_completed') {
      return '/admin/pickups'
    }
    if (type === 'donation_expiring' || type === 'donation_expired') {
      return '/admin/donations'
    }
    if (type === 'system_announcement') {
      return '/admin/notifications'
    }
    return '/admin/notifications'
  }

  return null
}

export function broadcastNotificationSync() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(SYNC_EVENT_NAME))
  }
}

export function onNotificationSync(callback) {
  if (typeof window === 'undefined' || typeof callback !== 'function') {
    return () => {}
  }
  window.addEventListener(SYNC_EVENT_NAME, callback)
  return () => window.removeEventListener(SYNC_EVENT_NAME, callback)
}

export const isRealtimeNotificationSupported = false

export async function fetchMyNotifications(params = {}) {
  const query = {}
  if (params.page) query.page = params.page
  if (params.limit) query.limit = params.limit
  if (typeof params.isRead === 'boolean') query.isRead = String(params.isRead)
  if (params.type) query.type = params.type

  const { data } = await apiClient.get('/notifications/my', { params: query })
  return data
}

export async function fetchMyUnreadCount() {
  const { data } = await apiClient.get('/notifications/unread-count')
  return data
}

export async function markMyNotificationRead(notificationId) {
  const { data } = await apiClient.patch(`/notifications/${notificationId}/read`)
  broadcastNotificationSync()
  return data
}

export async function markAllMyNotificationsRead() {
  const { data } = await apiClient.patch('/notifications/read-all')
  broadcastNotificationSync()
  return data
}

export async function deleteMyNotification(notificationId) {
  const { data } = await apiClient.delete(`/notifications/${notificationId}`)
  broadcastNotificationSync()
  return data
}

/**
 * Placeholder subscription hook aligned with server/services/notificationService.js.
 * Socket.IO is not currently configured on the backend; returns a no-op cleanup callback.
 */
export function subscribeToNotificationEvents(_onEvent) {
  return () => {}
}
