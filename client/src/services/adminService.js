import { apiClient } from './apiClient.js'

export const USER_ROLE_FILTER_OPTIONS = [
  { value: '', label: 'All Roles' },
  { value: 'donor', label: 'Donor' },
  { value: 'receiver', label: 'Receiver' },
  { value: 'admin', label: 'Admin' },
]

export const USER_STATUS_FILTER_OPTIONS = [
  { value: '', label: 'All Account Statuses' },
  { value: 'active', label: 'Active' },
  { value: 'pending', label: 'Pending' },
  { value: 'suspended', label: 'Suspended' },
]

export const USER_VERIFIED_FILTER_OPTIONS = [
  { value: '', label: 'All Verification States' },
  { value: 'true', label: 'Email Verified' },
  { value: 'false', label: 'Unverified Email' },
]

export const ORG_APPROVAL_FILTER_OPTIONS = [
  { value: '', label: 'All Approval Statuses' },
  { value: 'pending', label: 'Pending Review' },
  { value: 'approved', label: 'Approved' },
  { value: 'rejected', label: 'Rejected' },
  { value: 'not_submitted', label: 'Not Submitted' },
]

export const ADMIN_ORG_TYPE_FILTER_OPTIONS = [
  { value: '', label: 'All Organization Types' },
  { value: 'NGO', label: 'NGO' },
  { value: 'Orphanage', label: 'Orphanage' },
  { value: 'Old-Age Home', label: 'Old-Age Home' },
  { value: 'Community Food Centre', label: 'Community Food Centre' },
  { value: 'Shelter', label: 'Shelter' },
  { value: 'Other', label: 'Other' },
]

export const DONATION_MODERATION_FILTER_OPTIONS = [
  { value: '', label: 'All Moderation States' },
  { value: 'active', label: 'Active (Visible)' },
  { value: 'flagged', label: 'Flagged for Review' },
  { value: 'removed', label: 'Removed / Hidden' },
]

export const DONATION_EXPIRY_FILTER_OPTIONS = [
  { value: '', label: 'All Safety Windows' },
  { value: 'active', label: 'Active (Before Deadline)' },
  { value: 'expiring_soon', label: 'Expiring Soon (< 6h)' },
  { value: 'expired', label: 'Past Safety Deadline' },
]

export const ADMIN_PICKUP_STATUS_FILTER_OPTIONS = [
  { value: '', label: 'All Pickup Statuses' },
  { value: 'scheduled', label: 'Scheduled' },
  { value: 'in_progress', label: 'In Progress' },
  { value: 'picked_up', label: 'Picked Up' },
  { value: 'handed_over', label: 'Handed Over' },
  { value: 'failed', label: 'Failed / Delayed' },
  { value: 'cancelled', label: 'Cancelled' },
]

export const ANNOUNCEMENT_TARGET_OPTIONS = [
  { value: 'all', label: 'All Verified Users (Donors & Approved Receivers)' },
  { value: 'donor', label: 'Verified Donors Only' },
  { value: 'receiver', label: 'Approved Receiver Organizations Only' },
]

export const USER_ACCOUNT_STATUS_META = {
  active: { label: 'Active', tone: 'success' },
  pending: { label: 'Pending', tone: 'warning' },
  suspended: { label: 'Suspended', tone: 'danger' },
}

export const ORG_APPROVAL_STATUS_META = {
  approved: { label: 'Approved', tone: 'success' },
  pending: { label: 'Pending Review', tone: 'warning' },
  rejected: { label: 'Rejected', tone: 'danger' },
  not_submitted: { label: 'Not Submitted', tone: 'neutral' },
}

export const DONATION_MODERATION_META = {
  active: { label: 'Active', tone: 'success' },
  flagged: { label: 'Flagged', tone: 'warning' },
  removed: { label: 'Removed', tone: 'danger' },
}

export const ADMIN_AUDIT_ACTION_META = {
  user_suspended: { label: 'User Suspended', tone: 'danger' },
  user_reactivated: { label: 'User Reactivated', tone: 'success' },
  organization_approved: { label: 'Organization Approved', tone: 'success' },
  organization_rejected: { label: 'Organization Rejected', tone: 'danger' },
  donation_flagged: { label: 'Donation Flagged', tone: 'warning' },
  donation_removed: { label: 'Donation Removed', tone: 'danger' },
  donation_restored: { label: 'Donation Restored', tone: 'success' },
  review_hidden: { label: 'Review Hidden', tone: 'warning' },
  review_restored: { label: 'Review Restored', tone: 'success' },
}

export function getUserAccountStatusMeta(status) {
  return USER_ACCOUNT_STATUS_META[status] || { label: status || 'Unknown', tone: 'neutral' }
}

export function getOrgApprovalMeta(status) {
  return (
    ORG_APPROVAL_STATUS_META[status] || {
      label: status || 'Not Submitted',
      tone: 'neutral',
    }
  )
}

export function getDonationModerationMeta(status) {
  return (
    DONATION_MODERATION_META[status] || {
      label: status || 'Active',
      tone: 'neutral',
    }
  )
}

export function getAuditActionMeta(actionType) {
  return (
    ADMIN_AUDIT_ACTION_META[actionType] || {
      label: actionType ? String(actionType).replaceAll('_', ' ') : 'Admin Action',
      tone: 'neutral',
    }
  )
}

/**
 * Masks exact street/door coordinates into a locality/city approximation for privacy-first monitoring.
 */
export function formatApproxLocation(rawAddress) {
  if (!rawAddress || typeof rawAddress !== 'string') {
    return 'Locality protected'
  }
  const parts = rawAddress
    .split(',')
    .map((part) => part.trim())
    .filter(Boolean)
  if (parts.length >= 2) {
    return `${parts.slice(-2).join(', ')} (Approx.)`
  }
  return parts[0] || 'Locality protected'
}

export async function fetchAdminAnalyticsOverview() {
  const { data } = await apiClient.get('/admin/analytics/overview')
  return data
}

export async function fetchAdminAnalyticsTrends(params = {}) {
  const query = {}
  if (params.startDate) query.startDate = params.startDate
  if (params.endDate) query.endDate = params.endDate
  if (params.granularity) query.granularity = params.granularity

  const { data } = await apiClient.get('/admin/analytics/trends', {
    params: query,
  })
  return data
}

export async function fetchAdminUsers(params = {}) {
  const query = {}
  if (params.page) query.page = params.page
  if (params.limit) query.limit = params.limit
  if (params.role) query.role = params.role
  if (params.accountStatus) query.accountStatus = params.accountStatus
  if (params.isEmailVerified !== undefined && params.isEmailVerified !== '') {
    query.isEmailVerified = String(params.isEmailVerified)
  }
  if (params.search) query.search = params.search.trim()

  const { data } = await apiClient.get('/admin/users', { params: query })
  return data
}

export async function fetchAdminUserDetails(userId) {
  const { data } = await apiClient.get(`/admin/users/${userId}`)
  return data
}

export async function updateAdminUserStatus(userId, payload) {
  const { data } = await apiClient.patch(`/admin/users/${userId}/status`, payload)
  return data
}

export async function fetchAdminOrganizations(params = {}) {
  const query = {}
  if (params.page) query.page = params.page
  if (params.limit) query.limit = params.limit
  if (params.approvalStatus) query.approvalStatus = params.approvalStatus
  if (params.accountStatus) query.accountStatus = params.accountStatus
  if (params.isEmailVerified !== undefined && params.isEmailVerified !== '') {
    query.isEmailVerified = String(params.isEmailVerified)
  }
  if (params.organizationType) query.organizationType = params.organizationType
  if (params.search) query.search = params.search.trim()
  if (params.sort) query.sort = params.sort

  const { data } = await apiClient.get('/admin/organizations', { params: query })
  return data
}

export async function fetchAdminOrganizationDetails(orgId) {
  const { data } = await apiClient.get(`/admin/organizations/${orgId}`)
  return data
}

export async function decideAdminOrganization(orgId, payload) {
  const { data } = await apiClient.patch(
    `/admin/organizations/${orgId}/decision`,
    payload,
  )
  return data
}

export async function fetchAdminDonations(params = {}) {
  const query = {}
  if (params.page) query.page = params.page
  if (params.limit) query.limit = params.limit
  if (params.status) query.status = params.status
  if (params.category) query.category = params.category
  if (params.moderationStatus) query.moderationStatus = params.moderationStatus
  if (params.donor) query.donor = params.donor
  if (params.expiry) query.expiry = params.expiry
  if (params.search) query.search = params.search.trim()

  const { data } = await apiClient.get('/admin/donations', { params: query })
  return data
}

export async function fetchAdminDonationHistory(donationId) {
  const { data } = await apiClient.get(`/admin/donations/${donationId}`)
  return data
}

export async function moderateAdminDonation(donationId, payload) {
  const { data } = await apiClient.patch(
    `/admin/donations/${donationId}/moderation`,
    payload,
  )
  return data
}

export async function fetchAdminRequests(params = {}) {
  const query = {}
  if (params.page) query.page = params.page
  if (params.limit) query.limit = params.limit
  if (params.status) query.status = params.status
  if (params.pickupStatus) query.pickupStatus = params.pickupStatus
  if (params.donationId) query.donationId = params.donationId
  if (params.receiverId) query.receiverId = params.receiverId
  if (params.date) query.date = params.date
  if (params.dateFrom) query.dateFrom = params.dateFrom
  if (params.dateTo) query.dateTo = params.dateTo

  const { data } = await apiClient.get('/admin/requests', { params: query })
  return data
}

export async function fetchAdminPickups(params = {}) {
  const query = {}
  if (params.page) query.page = params.page
  if (params.limit) query.limit = params.limit
  if (params.status) query.status = params.status
  if (params.dateField) query.dateField = params.dateField
  if (params.date) query.date = params.date
  if (params.dateFrom) query.dateFrom = params.dateFrom
  if (params.dateTo) query.dateTo = params.dateTo

  const { data } = await apiClient.get('/admin/pickups', { params: query })
  return data
}

export async function fetchAdminPickupDetails(pickupId) {
  const { data } = await apiClient.get(`/admin/pickups/${pickupId}`)
  return data
}

export async function fetchAdminAuditLogs(params = {}) {
  const query = {}
  if (params.page) query.page = params.page
  if (params.limit) query.limit = params.limit
  if (params.actionType) query.actionType = params.actionType
  if (params.targetType) query.targetType = params.targetType
  if (params.targetId) query.targetId = params.targetId
  if (params.adminId) query.adminId = params.adminId
  if (params.dateFrom) query.dateFrom = params.dateFrom
  if (params.dateTo) query.dateTo = params.dateTo

  const { data } = await apiClient.get('/admin/audit-logs', { params: query })
  return data
}

export async function publishPlatformAnnouncement(payload) {
  const { data } = await apiClient.post('/notifications/announcements', payload)
  return data
}
