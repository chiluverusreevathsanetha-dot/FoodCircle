import { apiClient } from './apiClient.js'

export const PICKUP_STATUS_META = {
  scheduled: { label: 'Scheduled', badgeVariant: 'primary' },
  in_progress: { label: 'In Progress', badgeVariant: 'warning' },
  picked_up: { label: 'Picked Up', badgeVariant: 'info' },
  handed_over: { label: 'Handed Over', badgeVariant: 'success' },
  failed: { label: 'Failed', badgeVariant: 'danger' },
  cancelled: { label: 'Cancelled', badgeVariant: 'neutral' },
}

export const PICKUP_STATUS_FILTER_OPTIONS = [
  { value: '', label: 'All Pickup Statuses' },
  { value: 'scheduled', label: 'Scheduled' },
  { value: 'in_progress', label: 'In Progress' },
  { value: 'picked_up', label: 'Picked Up' },
  { value: 'handed_over', label: 'Handed Over' },
  { value: 'failed', label: 'Failed' },
  { value: 'cancelled', label: 'Cancelled' },
]

export const PICKUP_TRANSPORT_METHOD_OPTIONS = [
  { value: 'receiver_collection', label: 'Receiver will collect' },
  { value: 'donor_delivery', label: 'Donor will deliver' },
]

export function getPickupStatusMeta(status) {
  return (
    PICKUP_STATUS_META[status] || {
      label: status ? String(status).replace('_', ' ') : 'Unknown',
      badgeVariant: 'neutral',
    }
  )
}

export async function fetchPickups(params = {}) {
  const query = {}
  if (params.page) query.page = params.page
  if (params.limit) query.limit = params.limit
  if (params.status) query.status = params.status
  if (params.sort) query.sort = params.sort

  const { data } = await apiClient.get('/pickups', { params: query })
  return data
}

export async function fetchPickupById(pickupId) {
  const { data } = await apiClient.get(`/pickups/${pickupId}`)
  return data
}

export async function schedulePickupEvent(payload) {
  const { data } = await apiClient.post('/pickups', payload)
  return data
}

export async function updatePickupLifecycleStatus(pickupId, payload) {
  const { data } = await apiClient.patch(`/pickups/${pickupId}/status`, payload)
  return data
}

export async function confirmPickupHandover(pickupId, payload = {}) {
  const { data } = await apiClient.patch(`/pickups/${pickupId}/handover`, payload)
  return data
}
