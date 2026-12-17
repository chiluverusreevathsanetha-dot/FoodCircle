const mongoose = require('mongoose')
const {
  DONATION_CATEGORIES,
  DONATION_STATUSES,
  DONATION_MODERATION_STATUSES,
} = require('../models/Donation')
const { REQUEST_STATUSES, PICKUP_STATUSES } = require('../models/Request')
const { PICKUP_EVENT_STATUSES } = require('../models/PickupEvent')
const {
  ADMIN_AUDIT_ACTION_TYPES,
  ADMIN_AUDIT_TARGET_TYPES,
} = require('../models/AdminAuditLog')
const { parsePaginationParams } = require('./donationValidator')
const { sanitizePlainText } = require('./reviewValidator')
const ApiError = require('../utils/ApiError')

const OBJECT_ID_PATTERN = /^[a-fA-F0-9]{24}$/
const DATE_ONLY_PATTERN = /^\d{4}-\d{2}-\d{2}$/

const USER_ROLE_SET = new Set(['donor', 'receiver', 'admin'])
const USER_ACCOUNT_STATUS_SET = new Set(['active', 'suspended', 'pending'])
const ADMIN_MUTABLE_USER_STATUS_SET = new Set(['active', 'suspended'])
const DONATION_STATUS_SET = new Set(DONATION_STATUSES)
const DONATION_CATEGORY_SET = new Set(DONATION_CATEGORIES)
const DONATION_MODERATION_SET = new Set(DONATION_MODERATION_STATUSES)
const EXPIRY_FILTER_SET = new Set(['expired', 'active', 'expiring_soon'])
const REQUEST_STATUS_SET = new Set(REQUEST_STATUSES)
const REQUEST_PICKUP_STATUS_SET = new Set(PICKUP_STATUSES)
const PICKUP_EVENT_STATUS_SET = new Set(PICKUP_EVENT_STATUSES)
const TREND_GRANULARITY_SET = new Set(['day', 'week', 'month'])
const AUDIT_ACTION_SET = new Set(ADMIN_AUDIT_ACTION_TYPES)
const AUDIT_TARGET_SET = new Set(ADMIN_AUDIT_TARGET_TYPES)

function validateAdminObjectId(value, label = 'ID') {
  if (
    typeof value !== 'string' ||
    !OBJECT_ID_PATTERN.test(value) ||
    !mongoose.Types.ObjectId.isValid(value)
  ) {
    throw new ApiError(400, `Invalid ${label} format.`)
  }
}

function parseBoundaryDate(value, isEndOfRange = false) {
  if (value === undefined || value === null || value === '') return null
  if (typeof value !== 'string' && !(value instanceof Date)) return 'INVALID'

  if (typeof value === 'string' && DATE_ONLY_PATTERN.test(value.trim())) {
    const base = value.trim()
    const suffix = isEndOfRange ? 'T23:59:59.999Z' : 'T00:00:00.000Z'
    const parsed = new Date(`${base}${suffix}`)
    return Number.isFinite(parsed.getTime()) ? parsed : 'INVALID'
  }

  const parsed =
    value instanceof Date ? new Date(value.getTime()) : new Date(String(value))
  return Number.isFinite(parsed.getTime()) ? parsed : 'INVALID'
}

function parseOptionalBooleanQuery(value, fieldName) {
  if (value === undefined || value === '') return undefined
  if (value === true || value === 'true') return true
  if (value === false || value === 'false') return false
  throw new ApiError(400, `Invalid ${fieldName} filter. Use true or false.`, [
    { field: fieldName, message: `Invalid ${fieldName} filter. Use true or false.` },
  ])
}

function parseOptionalDateRange(query, startKey = 'dateFrom', endKey = 'dateTo') {
  let dateFrom = null
  let dateTo = null

  if (typeof query.date === 'string' && query.date.trim()) {
    const start = parseBoundaryDate(query.date.trim(), false)
    const end = parseBoundaryDate(query.date.trim(), true)
    if (start === 'INVALID' || end === 'INVALID') {
      throw new ApiError(400, 'Invalid date filter format.', [
        { field: 'date', message: 'Invalid date filter format.' },
      ])
    }
    return { dateFrom: start, dateTo: end }
  }

  if (query[startKey] !== undefined && query[startKey] !== '') {
    dateFrom = parseBoundaryDate(query[startKey], false)
    if (dateFrom === 'INVALID') {
      throw new ApiError(400, `Invalid ${startKey} date format.`, [
        { field: startKey, message: `Invalid ${startKey} date format.` },
      ])
    }
  }

  if (query[endKey] !== undefined && query[endKey] !== '') {
    dateTo = parseBoundaryDate(query[endKey], true)
    if (dateTo === 'INVALID') {
      throw new ApiError(400, `Invalid ${endKey} date format.`, [
        { field: endKey, message: `Invalid ${endKey} date format.` },
      ])
    }
  }

  if (dateFrom && dateTo && dateFrom.getTime() > dateTo.getTime()) {
    throw new ApiError(400, `${startKey} cannot be later than ${endKey}.`, [
      { field: startKey, message: `${startKey} cannot be later than ${endKey}.` },
    ])
  }

  return { dateFrom, dateTo }
}

function validateAdminUsersQuery(query = {}) {
  const { page, limit } = parsePaginationParams(query)
  const errors = []

  let role
  if (typeof query.role === 'string' && query.role.trim()) {
    const normalized = query.role.trim().toLowerCase()
    if (!USER_ROLE_SET.has(normalized)) {
      errors.push({
        field: 'role',
        message: 'Invalid role filter. Use donor, receiver, or admin.',
      })
    } else {
      role = normalized
    }
  }

  let accountStatus
  if (typeof query.accountStatus === 'string' && query.accountStatus.trim()) {
    const normalized = query.accountStatus.trim().toLowerCase()
    if (!USER_ACCOUNT_STATUS_SET.has(normalized)) {
      errors.push({
        field: 'accountStatus',
        message: 'Invalid accountStatus filter. Use active, suspended, or pending.',
      })
    } else {
      accountStatus = normalized
    }
  }

  let isEmailVerified
  try {
    isEmailVerified = parseOptionalBooleanQuery(
      query.isEmailVerified,
      'isEmailVerified',
    )
  } catch (err) {
    errors.push({ field: 'isEmailVerified', message: err.message })
  }

  const search =
    typeof query.search === 'string' ? query.search.trim().slice(0, 120) : ''

  if (errors.length > 0) {
    throw new ApiError(400, errors[0].message, errors)
  }

  return {
    page,
    limit,
    role,
    accountStatus,
    isEmailVerified,
    search,
  }
}

function validateAdminUpdateUserStatusPayload(body = {}) {
  const payload = body && typeof body === 'object' ? body : {}
  const errors = []

  const rawStatus =
    payload.accountStatus !== undefined ? payload.accountStatus : payload.status
  const accountStatus =
    typeof rawStatus === 'string' ? rawStatus.trim().toLowerCase() : ''

  if (!ADMIN_MUTABLE_USER_STATUS_SET.has(accountStatus)) {
    errors.push({
      field: 'accountStatus',
      message: 'accountStatus must be either "suspended" or "active".',
    })
  }

  let reason = ''
  if (payload.reason !== undefined && payload.reason !== null) {
    if (typeof payload.reason !== 'string') {
      errors.push({
        field: 'reason',
        message: 'Reason must be a text value.',
      })
    } else {
      reason = sanitizePlainText(payload.reason)
      if (reason.length > 500) {
        errors.push({
          field: 'reason',
          message: 'Reason cannot exceed 500 characters.',
        })
      }
    }
  }

  if (accountStatus === 'suspended' && !reason) {
    errors.push({
      field: 'reason',
      message: 'A reason is required when suspending a user account.',
    })
  }

  if (errors.length > 0) {
    throw new ApiError(400, errors[0].message, errors)
  }

  return {
    accountStatus,
    reason,
  }
}

function validateAdminDonationsQuery(query = {}) {
  const { page, limit } = parsePaginationParams(query)
  const errors = []

  let status
  if (typeof query.status === 'string' && query.status.trim()) {
    const normalized = query.status.trim().toLowerCase()
    if (!DONATION_STATUS_SET.has(normalized)) {
      errors.push({
        field: 'status',
        message: `Invalid donation status filter. Allowed: ${DONATION_STATUSES.join(', ')}.`,
      })
    } else {
      status = normalized
    }
  }

  let category
  if (typeof query.category === 'string' && query.category.trim()) {
    const normalized = query.category.trim().toLowerCase()
    if (!DONATION_CATEGORY_SET.has(normalized)) {
      errors.push({
        field: 'category',
        message: `Invalid donation category filter. Allowed: ${DONATION_CATEGORIES.join(', ')}.`,
      })
    } else {
      category = normalized
    }
  }

  let moderationStatus
  if (
    typeof query.moderationStatus === 'string' &&
    query.moderationStatus.trim()
  ) {
    const normalized = query.moderationStatus.trim().toLowerCase()
    if (!DONATION_MODERATION_SET.has(normalized)) {
      errors.push({
        field: 'moderationStatus',
        message: `Invalid moderationStatus filter. Allowed: ${DONATION_MODERATION_STATUSES.join(', ')}.`,
      })
    } else {
      moderationStatus = normalized
    }
  }

  let donorId
  if (typeof query.donor === 'string' && query.donor.trim()) {
    const trimmed = query.donor.trim()
    if (
      !OBJECT_ID_PATTERN.test(trimmed) ||
      !mongoose.Types.ObjectId.isValid(trimmed)
    ) {
      errors.push({
        field: 'donor',
        message: 'Invalid donor ID filter format.',
      })
    } else {
      donorId = trimmed
    }
  }

  let expiryFilter
  const rawExpiry =
    query.expiry !== undefined ? query.expiry : query.expiryStatus
  if (typeof rawExpiry === 'string' && rawExpiry.trim()) {
    const normalized = rawExpiry.trim().toLowerCase()
    if (!EXPIRY_FILTER_SET.has(normalized)) {
      errors.push({
        field: 'expiry',
        message: 'Invalid expiry filter. Use expired, active, or expiring_soon.',
      })
    } else {
      expiryFilter = normalized
    }
  }

  const search =
    typeof query.search === 'string' ? query.search.trim().slice(0, 120) : ''

  if (errors.length > 0) {
    throw new ApiError(400, errors[0].message, errors)
  }

  return {
    page,
    limit,
    status,
    category,
    moderationStatus,
    donorId,
    expiryFilter,
    search,
  }
}

function validateAdminModerateDonationPayload(body = {}) {
  const payload = body && typeof body === 'object' ? body : {}

  // Explicitly forbid modifying quantities, deadlines, donor ownership, or reservation counters via moderation.
  const forbiddenFields = [
    'quantity',
    'remainingQuantity',
    'reservedQuantity',
    'safetyDeadline',
    'preparedAt',
    'pickupStartTime',
    'pickupEndTime',
    'donor',
    'status',
  ]
  const attemptedForbidden = forbiddenFields.filter((f) =>
    Object.prototype.hasOwnProperty.call(payload, f),
  )
  if (attemptedForbidden.length > 0) {
    throw new ApiError(
      400,
      `Admin moderation cannot alter protected donation fields: ${attemptedForbidden.join(', ')}.`,
    )
  }

  const errors = []
  const rawStatus =
    payload.moderationStatus !== undefined
      ? payload.moderationStatus
      : payload.action
  const normalizedStatus =
    typeof rawStatus === 'string' ? rawStatus.trim().toLowerCase() : ''

  const statusAliases = {
    flag: 'flagged',
    flagged: 'flagged',
    remove: 'removed',
    removed: 'removed',
    hide: 'removed',
    restore: 'active',
    active: 'active',
  }
  const moderationStatus = statusAliases[normalizedStatus] || ''

  if (!DONATION_MODERATION_SET.has(moderationStatus)) {
    errors.push({
      field: 'moderationStatus',
      message: 'moderationStatus must be active, flagged, or removed.',
    })
  }

  let reason = ''
  if (payload.reason !== undefined && payload.reason !== null) {
    if (typeof payload.reason !== 'string') {
      errors.push({
        field: 'reason',
        message: 'Moderation reason must be a text value.',
      })
    } else {
      reason = sanitizePlainText(payload.reason)
      if (reason.length > 500) {
        errors.push({
          field: 'reason',
          message: 'Moderation reason cannot exceed 500 characters.',
        })
      }
    }
  }

  if (!reason) {
    errors.push({
      field: 'reason',
      message: 'A moderation reason is required.',
    })
  }

  if (errors.length > 0) {
    throw new ApiError(400, errors[0].message, errors)
  }

  return {
    moderationStatus,
    reason,
  }
}

function validateAdminRequestsQuery(query = {}) {
  const { page, limit } = parsePaginationParams(query)
  const errors = []

  let status
  if (typeof query.status === 'string' && query.status.trim()) {
    const normalized = query.status.trim().toLowerCase()
    if (!REQUEST_STATUS_SET.has(normalized)) {
      errors.push({
        field: 'status',
        message: `Invalid request status filter. Allowed: ${REQUEST_STATUSES.join(', ')}.`,
      })
    } else {
      status = normalized
    }
  }

  let pickupStatus
  if (typeof query.pickupStatus === 'string' && query.pickupStatus.trim()) {
    const normalized = query.pickupStatus.trim().toLowerCase()
    if (!REQUEST_PICKUP_STATUS_SET.has(normalized)) {
      errors.push({
        field: 'pickupStatus',
        message: `Invalid pickupStatus filter. Allowed: ${PICKUP_STATUSES.join(', ')}.`,
      })
    } else {
      pickupStatus = normalized
    }
  }

  let donationId
  if (typeof query.donationId === 'string' && query.donationId.trim()) {
    const trimmed = query.donationId.trim()
    if (!OBJECT_ID_PATTERN.test(trimmed) || !mongoose.Types.ObjectId.isValid(trimmed)) {
      errors.push({ field: 'donationId', message: 'Invalid donationId format.' })
    } else {
      donationId = trimmed
    }
  }

  let receiverId
  if (typeof query.receiverId === 'string' && query.receiverId.trim()) {
    const trimmed = query.receiverId.trim()
    if (!OBJECT_ID_PATTERN.test(trimmed) || !mongoose.Types.ObjectId.isValid(trimmed)) {
      errors.push({ field: 'receiverId', message: 'Invalid receiverId format.' })
    } else {
      receiverId = trimmed
    }
  }

  if (errors.length > 0) {
    throw new ApiError(400, errors[0].message, errors)
  }

  const { dateFrom, dateTo } = parseOptionalDateRange(query)

  return {
    page,
    limit,
    status,
    pickupStatus,
    donationId,
    receiverId,
    dateFrom,
    dateTo,
  }
}

function validateAdminPickupsQuery(query = {}) {
  const { page, limit } = parsePaginationParams(query)
  const errors = []

  let status
  if (typeof query.status === 'string' && query.status.trim()) {
    const normalized = query.status.trim().toLowerCase()
    if (!PICKUP_EVENT_STATUS_SET.has(normalized)) {
      errors.push({
        field: 'status',
        message: `Invalid pickup status filter. Allowed: ${PICKUP_EVENT_STATUSES.join(', ')}.`,
      })
    } else {
      status = normalized
    }
  }

  const dateField =
    query.dateField === 'scheduledPickupTime'
      ? 'scheduledPickupTime'
      : 'createdAt'

  if (errors.length > 0) {
    throw new ApiError(400, errors[0].message, errors)
  }

  const { dateFrom, dateTo } = parseOptionalDateRange(query)

  return {
    page,
    limit,
    status,
    dateField,
    dateFrom,
    dateTo,
  }
}

function validateAnalyticsTrendsQuery(query = {}) {
  let granularity = 'day'
  if (typeof query.granularity === 'string' && query.granularity.trim()) {
    granularity = query.granularity.trim().toLowerCase()
    if (!TREND_GRANULARITY_SET.has(granularity)) {
      throw new ApiError(
        400,
        'Invalid granularity filter. Use day, week, or month.',
      )
    }
  }

  const now = new Date()
  const parsedRange = parseOptionalDateRange(query, 'startDate', 'endDate')

  const endDate = parsedRange.dateTo || now
  const startDate =
    parsedRange.dateFrom ||
    new Date(endDate.getTime() - 29 * 24 * 60 * 60 * 1000)

  if (startDate.getTime() > endDate.getTime()) {
    throw new ApiError(400, 'startDate cannot be later than endDate.')
  }

  const maxRangeMs = 366 * 24 * 60 * 60 * 1000
  if (endDate.getTime() - startDate.getTime() > maxRangeMs) {
    throw new ApiError(
      400,
      'Analytics trend range cannot exceed 366 days per query.',
    )
  }

  return {
    startDate,
    endDate,
    granularity,
  }
}

function validateAuditLogsQuery(query = {}) {
  const { page, limit } = parsePaginationParams(query)
  const errors = []

  let actionType
  if (typeof query.actionType === 'string' && query.actionType.trim()) {
    const normalized = query.actionType.trim().toLowerCase()
    if (!AUDIT_ACTION_SET.has(normalized)) {
      errors.push({ field: 'actionType', message: 'Invalid actionType filter.' })
    } else {
      actionType = normalized
    }
  }

  let targetType
  if (typeof query.targetType === 'string' && query.targetType.trim()) {
    const raw = query.targetType.trim()
    const matched = Array.from(AUDIT_TARGET_SET).find(
      (item) => item.toLowerCase() === raw.toLowerCase(),
    )
    if (!matched) {
      errors.push({ field: 'targetType', message: 'Invalid targetType filter.' })
    } else {
      targetType = matched
    }
  }

  let targetId
  if (typeof query.targetId === 'string' && query.targetId.trim()) {
    const trimmed = query.targetId.trim()
    if (!OBJECT_ID_PATTERN.test(trimmed) || !mongoose.Types.ObjectId.isValid(trimmed)) {
      errors.push({ field: 'targetId', message: 'Invalid targetId format.' })
    } else {
      targetId = trimmed
    }
  }

  let adminId
  if (typeof query.adminId === 'string' && query.adminId.trim()) {
    const trimmed = query.adminId.trim()
    if (!OBJECT_ID_PATTERN.test(trimmed) || !mongoose.Types.ObjectId.isValid(trimmed)) {
      errors.push({ field: 'adminId', message: 'Invalid adminId format.' })
    } else {
      adminId = trimmed
    }
  }

  if (errors.length > 0) {
    throw new ApiError(400, errors[0].message, errors)
  }

  const { dateFrom, dateTo } = parseOptionalDateRange(query)

  return {
    page,
    limit,
    actionType,
    targetType,
    targetId,
    adminId,
    dateFrom,
    dateTo,
  }
}

module.exports = {
  validateAdminObjectId,
  validateAdminUsersQuery,
  validateAdminUpdateUserStatusPayload,
  validateAdminDonationsQuery,
  validateAdminModerateDonationPayload,
  validateAdminRequestsQuery,
  validateAdminPickupsQuery,
  validateAnalyticsTrendsQuery,
  validateAuditLogsQuery,
}
