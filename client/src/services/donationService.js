import donorFoodImg from '../assets/donor-surplus-food.jpg'
import foodBakeryImg from '../assets/food-bakery.jpg'
import foodDairyImg from '../assets/food-dairy.jpg'
import foodMealsImg from '../assets/food-meals.jpg'
import foodProduceImg from '../assets/food-produce.jpg'
import { apiClient } from './apiClient.js'

export const DONATION_CATEGORY_API_OPTIONS = [
  { value: 'meals', label: 'Cooked Meals' },
  { value: 'fruits', label: 'Fruits' },
  { value: 'vegetables', label: 'Vegetables' },
  { value: 'bakery', label: 'Bakery' },
  { value: 'dairy', label: 'Dairy' },
  { value: 'snacks', label: 'Snacks & Packaged Food' },
  { value: 'other', label: 'Other' },
]

export const DONATION_UNIT_API_OPTIONS = [
  { value: 'plates', label: 'Plates / Meals' },
  { value: 'servings', label: 'Servings' },
  { value: 'kg', label: 'Kg' },
  { value: 'packets', label: 'Packets' },
  { value: 'boxes', label: 'Boxes' },
]

export const DONATION_FOOD_TYPE_API_OPTIONS = [
  { value: 'vegetarian', label: 'Vegetarian' },
  { value: 'non-vegetarian', label: 'Non-Vegetarian' },
  { value: 'vegan', label: 'Vegan' },
  { value: 'other', label: 'Other' },
]

export const DONATION_TRANSPORT_API_OPTIONS = [
  {
    value: 'donor_delivery',
    label: 'Donor will deliver',
    hint: 'You will deliver the food to the approved receiver location.',
  },
  {
    value: 'receiver_collection',
    label: 'Receiver will collect',
    hint: 'Approved receiver or their volunteer will pick up from your address.',
  },
  {
    value: 'decide_later',
    label: 'Decide later',
    hint: 'Confirm final transport arrangement when scheduling the pickup.',
  },
]

export const DONATION_STATUS_META = {
  draft: { label: 'Draft', badgeVariant: 'neutral', editable: true, cancellable: true },
  available: { label: 'Available', badgeVariant: 'primary', editable: true, cancellable: true },
  partially_reserved: {
    label: 'Partially Reserved',
    badgeVariant: 'warning',
    editable: true,
    cancellable: true,
  },
  reserved: {
    label: 'Fully Reserved',
    badgeVariant: 'success',
    editable: false,
    cancellable: true,
  },
  completed: {
    label: 'Completed',
    badgeVariant: 'success',
    editable: false,
    cancellable: false,
  },
  expired: {
    label: 'Expired',
    badgeVariant: 'neutral',
    editable: false,
    cancellable: false,
  },
  cancelled: {
    label: 'Cancelled',
    badgeVariant: 'danger',
    editable: false,
    cancellable: false,
  },
}

export const DONATION_STATUS_FILTER_OPTIONS = [
  { value: '', label: 'All Statuses' },
  { value: 'available', label: 'Available' },
  { value: 'partially_reserved', label: 'Partially Reserved' },
  { value: 'reserved', label: 'Fully Reserved' },
  { value: 'completed', label: 'Completed' },
  { value: 'draft', label: 'Draft' },
  { value: 'expired', label: 'Expired' },
  { value: 'cancelled', label: 'Cancelled' },
]

const CATEGORY_LABELS = {
  meals: 'Cooked Meals',
  fruits: 'Fruits',
  vegetables: 'Vegetables',
  bakery: 'Bakery',
  dairy: 'Dairy',
  snacks: 'Snacks & Packaged Food',
  vegetarian: 'Vegetarian',
  'non-vegetarian': 'Non-Vegetarian',
  other: 'Other',
}

const FOOD_TYPE_LABELS = {
  vegetarian: 'Vegetarian',
  'non-vegetarian': 'Non-Vegetarian',
  vegan: 'Vegan',
  other: 'Other',
}

const UNIT_LABELS = {
  plates: 'Plates',
  servings: 'Servings',
  kg: 'Kg',
  packets: 'Packets',
  boxes: 'Boxes',
}

const TRANSPORT_LABELS = {
  donor_delivery: 'Donor will deliver',
  receiver_collection: 'Receiver will collect',
  decide_later: 'Decide later',
}

const CATEGORY_FALLBACK_IMAGES = {
  meals: foodMealsImg,
  bakery: foodBakeryImg,
  dairy: foodDairyImg,
  fruits: foodProduceImg,
  vegetables: foodProduceImg,
  snacks: donorFoodImg,
  vegetarian: foodMealsImg,
  'non-vegetarian': foodMealsImg,
  other: donorFoodImg,
}

export function getDonationStatusMeta(status) {
  return (
    DONATION_STATUS_META[status] || {
      label: status || 'Unknown',
      badgeVariant: 'neutral',
      editable: false,
      cancellable: false,
    }
  )
}

export function formatCategoryLabel(category) {
  return CATEGORY_LABELS[category] || category || 'Other'
}

export function formatFoodTypeLabel(foodType) {
  return FOOD_TYPE_LABELS[foodType] || foodType || 'Other'
}

export function formatUnitLabel(unit) {
  return UNIT_LABELS[unit] || unit || 'units'
}

export function formatTransportLabel(pref) {
  return TRANSPORT_LABELS[pref] || pref || 'Not specified'
}

export function getDonationThumbnail(donation) {
  if (Array.isArray(donation?.images) && donation.images.length > 0 && donation.images[0]) {
    return donation.images[0]
  }
  return CATEGORY_FALLBACK_IMAGES[donation?.category] || donorFoodImg
}

export function formatPickupWindow(startIso, endIso) {
  if (!startIso || !endIso) return 'Window not set'
  const start = new Date(startIso)
  const end = new Date(endIso)
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
    return 'Window not set'
  }

  const sameDay = start.toDateString() === end.toDateString()
  const startStr = start.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  })
  const endStr = sameDay
    ? end.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })
    : end.toLocaleString(undefined, {
        month: 'short',
        day: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
      })

  return `${startStr} – ${endStr}`
}

export async function fetchDonorDonations(params = {}) {
  const query = {}
  if (params.page) query.page = params.page
  if (params.limit) query.limit = params.limit
  if (params.status) query.status = params.status
  if (params.category) query.category = params.category
  if (params.search && params.search.trim()) query.search = params.search.trim()
  if (params.sort) query.sort = params.sort

  const { data } = await apiClient.get('/donations/my', { params: query })
  return data
}

export async function fetchDonationById(donationId) {
  const { data } = await apiClient.get(`/donations/${donationId}`)
  return data
}

export async function createDonation(payload) {
  const { data } = await apiClient.post('/donations', payload)
  return data
}

export async function updateDonation(donationId, payload) {
  const { data } = await apiClient.patch(`/donations/${donationId}`, payload)
  return data
}

export async function cancelDonation(donationId, reason = '') {
  const { data } = await apiClient.patch(`/donations/${donationId}/cancel`, {
    reason: typeof reason === 'string' ? reason.trim() : '',
  })
  return data
}

export async function fetchIncomingRequestsForDonor(params = {}) {
  const query = {}
  if (params.page) query.page = params.page
  if (params.limit) query.limit = params.limit
  if (params.status) query.status = params.status
  if (params.donationId) query.donationId = params.donationId
  if (params.sort) query.sort = params.sort

  const { data } = await apiClient.get('/requests/incoming', { params: query })
  return data
}

export async function decideIncomingRequest(requestId, payload) {
  const { data } = await apiClient.patch(`/requests/${requestId}/decision`, payload)
  return data
}

export async function fetchDonorPickups(params = {}) {
  const query = {}
  if (params.page) query.page = params.page
  if (params.limit) query.limit = params.limit
  if (params.status) query.status = params.status
  if (params.sort) query.sort = params.sort

  const { data } = await apiClient.get('/pickups', { params: query })
  return data
}
