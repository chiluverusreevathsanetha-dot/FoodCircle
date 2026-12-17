import { apiClient } from './apiClient.js'

export const REQUIREMENT_CATEGORY_API_OPTIONS = [
  { value: 'meals', label: 'Cooked Meals' },
  { value: 'fruits', label: 'Fruits' },
  { value: 'vegetables', label: 'Vegetables' },
  { value: 'bakery', label: 'Bakery' },
  { value: 'dairy', label: 'Dairy' },
  { value: 'snacks', label: 'Snacks & Packaged Food' },
  { value: 'other', label: 'Other' },
]

export const REQUIREMENT_DIETARY_API_OPTIONS = [
  { value: 'vegetarian', label: 'Vegetarian' },
  { value: 'non_vegetarian', label: 'Non-Vegetarian' },
  { value: 'vegan', label: 'Vegan' },
  { value: 'no_preference', label: 'No Preference' },
]

export const REQUIREMENT_ALLERGEN_PRESETS = [
  { value: 'nuts', label: 'No nuts' },
  { value: 'dairy', label: 'No dairy' },
  { value: 'gluten', label: 'No gluten' },
]

export const REQUIREMENT_DISTANCE_OPTIONS = [
  { value: '2', label: 'Up to 2 km' },
  { value: '5', label: 'Up to 5 km' },
  { value: '10', label: 'Up to 10 km' },
  { value: '15', label: 'Up to 15 km' },
  { value: '25', label: 'Up to 25 km' },
  { value: '50', label: 'Up to 50 km' },
  { value: '100', label: 'Up to 100 km' },
]

export const REQUIREMENT_TRANSPORT_API_OPTIONS = [
  {
    value: 'collect',
    label: 'Organization can collect food',
    hint: 'Volunteers or staff can travel to collect food donations.',
  },
  {
    value: 'delivery',
    label: 'Organization needs donor delivery',
    hint: 'Prefer donations where the donor or volunteer can deliver.',
  },
  {
    value: 'either',
    label: 'Either arrangement works',
    hint: 'Flexible based on donation location and pickup window.',
  },
]

export function deriveTransportCapability(canCollectFood, needsDelivery) {
  if (canCollectFood && needsDelivery) return 'either'
  if (canCollectFood) return 'collect'
  if (needsDelivery) return 'delivery'
  return ''
}

export function transportCapabilityToFlags(capability) {
  if (capability === 'either') {
    return { canCollectFood: true, needsDelivery: true }
  }
  if (capability === 'collect') {
    return { canCollectFood: true, needsDelivery: false }
  }
  if (capability === 'delivery') {
    return { canCollectFood: false, needsDelivery: true }
  }
  return { canCollectFood: false, needsDelivery: false }
}

export async function fetchMyReceiverRequests(params = {}) {
  const query = {}
  if (params.page) query.page = params.page
  if (params.limit) query.limit = params.limit
  if (params.status) query.status = params.status
  if (params.donationId) query.donationId = params.donationId
  if (params.sort) query.sort = params.sort

  const { data } = await apiClient.get('/requests/my', { params: query })
  return data
}

export async function fetchReceiverPickups(params = {}) {
  const query = {}
  if (params.page) query.page = params.page
  if (params.limit) query.limit = params.limit
  if (params.status) query.status = params.status
  if (params.sort) query.sort = params.sort

  const { data } = await apiClient.get('/pickups', { params: query })
  return data
}

export async function fetchMatchingNearbyDonations(params = {}) {
  const query = {}
  if (params.latitude !== undefined) query.latitude = params.latitude
  if (params.longitude !== undefined) query.longitude = params.longitude
  if (params.page) query.page = params.page
  if (params.limit) query.limit = params.limit

  const { data } = await apiClient.get('/matching/nearby', { params: query })
  return data
}

export async function fetchNearbyDonationsRaw(params = {}) {
  const query = {}
  if (params.latitude !== undefined) query.latitude = params.latitude
  if (params.longitude !== undefined) query.longitude = params.longitude
  if (params.radiusKm !== undefined) query.radiusKm = params.radiusKm
  if (params.category) query.category = params.category
  if (params.foodType) query.foodType = params.foodType
  if (params.page) query.page = params.page
  if (params.limit) query.limit = params.limit

  const { data } = await apiClient.get('/donations/nearby', { params: query })
  return data
}

export async function fetchMyFoodRequirement() {
  const { data } = await apiClient.get('/requirements/me')
  return data
}

export async function createMyFoodRequirement(payload) {
  const { data } = await apiClient.post('/requirements', payload)
  return data
}

export async function updateMyFoodRequirement(payload) {
  const { data } = await apiClient.patch('/requirements/me', payload)
  return data
}

export const REQUEST_STATUS_META = {
  pending: { label: 'Pending', badgeVariant: 'warning' },
  approved: { label: 'Approved', badgeVariant: 'primary' },
  completed: { label: 'Completed', badgeVariant: 'success' },
  rejected: { label: 'Rejected', badgeVariant: 'danger' },
  cancelled: { label: 'Cancelled', badgeVariant: 'neutral' },
  expired: { label: 'Expired', badgeVariant: 'neutral' },
}

export const REQUEST_STATUS_FILTER_OPTIONS = [
  { value: '', label: 'All Statuses' },
  { value: 'pending', label: 'Pending' },
  { value: 'approved', label: 'Approved' },
  { value: 'completed', label: 'Completed' },
  { value: 'rejected', label: 'Rejected' },
  { value: 'cancelled', label: 'Cancelled' },
  { value: 'expired', label: 'Expired' },
]

export function getRequestStatusMeta(status, requestedQuantity = null, approvedQuantity = null) {
  const base = REQUEST_STATUS_META[status] || {
    label: status || 'Unknown',
    badgeVariant: 'neutral',
  }
  if (
    (status === 'approved' || status === 'completed') &&
    typeof requestedQuantity === 'number' &&
    typeof approvedQuantity === 'number' &&
    approvedQuantity > 0 &&
    approvedQuantity < requestedQuantity - 1e-9
  ) {
    return {
      label: status === 'approved' ? 'Partially Approved' : 'Completed (Partial)',
      badgeVariant: base.badgeVariant,
    }
  }
  return base
}

export async function createFoodRequest(payload) {
  const { data } = await apiClient.post('/requests', payload)
  return data
}

export async function cancelMyFoodRequest(requestId) {
  const { data } = await apiClient.patch(`/requests/${requestId}/cancel`)
  return data
}

export async function deactivateMyFoodRequirement() {
  const { data } = await apiClient.delete('/requirements/me')
  return data
}
