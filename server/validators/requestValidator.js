const mongoose = require('mongoose')
const { REQUEST_STATUSES } = require('../models/Request')
const {
  parseStrictFiniteNumber,
  parsePaginationParams,
} = require('./donationValidator')
const ApiError = require('../utils/ApiError')

const OBJECT_ID_PATTERN = /^[a-fA-F0-9]{24}$/
const REQUEST_STATUS_SET = new Set(REQUEST_STATUSES)
const DECISION_ACTION_SET = new Set(['approve', 'reject'])

function validateObjectId(value, label = 'request ID') {
  if (
    typeof value !== 'string' ||
    !OBJECT_ID_PATTERN.test(value) ||
    !mongoose.Types.ObjectId.isValid(value)
  ) {
    throw new ApiError(400, `Invalid ${label} format.`)
  }
}

function parseValidDate(value) {
  if (value === undefined || value === null || value === '') return null
  const parsed = value instanceof Date ? new Date(value.getTime()) : new Date(value)
  return Number.isFinite(parsed.getTime()) ? parsed : null
}

/**
 * Validates receiver request creation payload (POST /api/v1/requests),
 * ignoring any client-supplied receiver, status, or approvedQuantity fields.
 */
function validateCreateRequestPayload(body) {
  const payload = body && typeof body === 'object' ? body : {}
  const errors = []

  const rawDonationId =
    payload.donationId !== undefined ? payload.donationId : payload.donation
  const donationId = typeof rawDonationId === 'string' ? rawDonationId.trim() : ''
  if (
    !donationId ||
    !OBJECT_ID_PATTERN.test(donationId) ||
    !mongoose.Types.ObjectId.isValid(donationId)
  ) {
    errors.push({
      field: 'donationId',
      message: 'A valid donationId is required.',
    })
  }

  const requestedQuantity = parseStrictFiniteNumber(payload.requestedQuantity)
  if (!Number.isFinite(requestedQuantity) || requestedQuantity <= 0) {
    errors.push({
      field: 'requestedQuantity',
      message: 'Requested quantity must be a positive number greater than zero.',
    })
  }

  const beneficiaryCount = parseStrictFiniteNumber(payload.beneficiaryCount)
  if (!Number.isInteger(beneficiaryCount) || beneficiaryCount < 1) {
    errors.push({
      field: 'beneficiaryCount',
      message: 'Beneficiary count must be a positive integer of at least 1.',
    })
  }

  const preferredPickupTime = parseValidDate(payload.preferredPickupTime)
  if (!preferredPickupTime) {
    errors.push({
      field: 'preferredPickupTime',
      message: 'A valid preferred pickup date/time is required.',
    })
  }

  let message = ''
  if (payload.message !== undefined && payload.message !== null) {
    if (typeof payload.message !== 'string') {
      errors.push({
        field: 'message',
        message: 'Message must be a text value.',
      })
    } else {
      message = payload.message.trim()
      if (message.length > 1000) {
        errors.push({
          field: 'message',
          message: 'Message cannot exceed 1000 characters.',
        })
      }
    }
  }

  if (errors.length > 0) {
    throw new ApiError(400, errors[0].message, errors)
  }

  return {
    donationId,
    requestedQuantity,
    beneficiaryCount,
    preferredPickupTime,
    message,
  }
}

/**
 * Validates pagination, status filter, and optional donationId filter for request listing endpoints.
 */
function validateRequestListQuery(query = {}) {
  const { page, limit } = parsePaginationParams(query)

  let status = ''
  if (typeof query.status === 'string' && query.status.trim()) {
    status = query.status.trim().toLowerCase()
    if (!REQUEST_STATUS_SET.has(status)) {
      throw new ApiError(
        400,
        `Invalid request status filter. Allowed: ${REQUEST_STATUSES.join(', ')}.`,
      )
    }
  }

  let donationId = ''
  if (typeof query.donationId === 'string' && query.donationId.trim()) {
    donationId = query.donationId.trim()
    validateObjectId(donationId, 'donationId filter')
  }

  const sortOrder = query.sort === 'oldest' ? { createdAt: 1 } : { createdAt: -1 }

  return {
    page,
    limit,
    status,
    donationId,
    sortOrder,
  }
}

/**
 * Validates donor decision payload (PATCH /api/v1/requests/:id/decision).
 */
function validateRequestDecisionPayload(body) {
  const payload = body && typeof body === 'object' ? body : {}
  const errors = []

  const action =
    typeof payload.action === 'string' ? payload.action.trim().toLowerCase() : ''
  if (!DECISION_ACTION_SET.has(action)) {
    errors.push({
      field: 'action',
      message: 'Decision action must be approve or reject.',
    })
  }

  let approvedQuantity = null
  if (action === 'approve') {
    const parsedQty = parseStrictFiniteNumber(payload.approvedQuantity)
    if (!Number.isFinite(parsedQty) || parsedQty <= 0) {
      errors.push({
        field: 'approvedQuantity',
        message: 'Approved quantity must be a positive number greater than zero.',
      })
    } else {
      approvedQuantity = parsedQty
    }
  }

  const rawNotes =
    payload.pickupNotes !== undefined
      ? payload.pickupNotes
      : payload.reason !== undefined
        ? payload.reason
        : payload.notes
  let pickupNotes = ''
  if (rawNotes !== undefined && rawNotes !== null) {
    if (typeof rawNotes !== 'string') {
      errors.push({
        field: 'pickupNotes',
        message: 'Decision notes must be a text value.',
      })
    } else {
      pickupNotes = rawNotes.trim()
      if (pickupNotes.length > 1000) {
        errors.push({
          field: 'pickupNotes',
          message: 'Decision notes cannot exceed 1000 characters.',
        })
      }
    }
  }

  if (errors.length > 0) {
    throw new ApiError(400, errors[0].message, errors)
  }

  return {
    action,
    approvedQuantity,
    pickupNotes,
  }
}

module.exports = {
  validateObjectId,
  validateCreateRequestPayload,
  validateRequestListQuery,
  validateRequestDecisionPayload,
}
