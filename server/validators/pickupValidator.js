const mongoose = require('mongoose')
const {
  TRANSPORTATION_METHODS,
  PICKUP_EVENT_STATUSES,
} = require('../models/PickupEvent')
const { parsePaginationParams } = require('./donationValidator')
const ApiError = require('../utils/ApiError')

const OBJECT_ID_PATTERN = /^[a-fA-F0-9]{24}$/
const TRANSPORT_METHOD_SET = new Set(TRANSPORTATION_METHODS)
const PICKUP_STATUS_SET = new Set(PICKUP_EVENT_STATUSES)
const ALLOWED_STATUS_UPDATES = new Set([
  'in_progress',
  'picked_up',
  'failed',
  'cancelled',
])

function validatePickupObjectId(value, label = 'pickup ID') {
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
 * Validates POST /api/v1/pickups payload.
 */
function validateSchedulePickupPayload(body) {
  const payload = body && typeof body === 'object' ? body : {}
  const errors = []

  const rawRequestId =
    payload.requestId !== undefined ? payload.requestId : payload.request
  const requestId = typeof rawRequestId === 'string' ? rawRequestId.trim() : ''
  if (
    !requestId ||
    !OBJECT_ID_PATTERN.test(requestId) ||
    !mongoose.Types.ObjectId.isValid(requestId)
  ) {
    errors.push({
      field: 'requestId',
      message: 'A valid approved requestId is required.',
    })
  }

  const scheduledPickupTime = parseValidDate(payload.scheduledPickupTime)
  if (!scheduledPickupTime) {
    errors.push({
      field: 'scheduledPickupTime',
      message: 'A valid scheduledPickupTime date/time is required.',
    })
  }

  let estimatedArrivalTime = null
  if (
    payload.estimatedArrivalTime !== undefined &&
    payload.estimatedArrivalTime !== null &&
    payload.estimatedArrivalTime !== ''
  ) {
    estimatedArrivalTime = parseValidDate(payload.estimatedArrivalTime)
    if (!estimatedArrivalTime) {
      errors.push({
        field: 'estimatedArrivalTime',
        message: 'estimatedArrivalTime must be a valid date/time.',
      })
    }
  }

  let transportationMethod = ''
  if (
    payload.transportationMethod !== undefined &&
    payload.transportationMethod !== null &&
    payload.transportationMethod !== ''
  ) {
    transportationMethod =
      typeof payload.transportationMethod === 'string'
        ? payload.transportationMethod.trim().toLowerCase()
        : '__invalid__'
    if (!TRANSPORT_METHOD_SET.has(transportationMethod)) {
      errors.push({
        field: 'transportationMethod',
        message: `Transportation method must be one of: ${TRANSPORTATION_METHODS.join(', ')}.`,
      })
    }
  }

  let transportNotes = ''
  if (payload.transportNotes !== undefined && payload.transportNotes !== null) {
    if (typeof payload.transportNotes !== 'string') {
      errors.push({
        field: 'transportNotes',
        message: 'transportNotes must be a text value.',
      })
    } else {
      transportNotes = payload.transportNotes.trim()
      if (transportNotes.length > 1000) {
        errors.push({
          field: 'transportNotes',
          message: 'transportNotes cannot exceed 1000 characters.',
        })
      }
    }
  }

  let notes = ''
  if (payload.notes !== undefined && payload.notes !== null) {
    if (typeof payload.notes !== 'string') {
      errors.push({
        field: 'notes',
        message: 'notes must be a text value.',
      })
    } else {
      notes = payload.notes.trim()
      if (notes.length > 1000) {
        errors.push({
          field: 'notes',
          message: 'notes cannot exceed 1000 characters.',
        })
      }
    }
  }

  if (errors.length > 0) {
    throw new ApiError(400, errors[0].message, errors)
  }

  return {
    requestId,
    scheduledPickupTime,
    estimatedArrivalTime,
    transportationMethod,
    transportNotes,
    notes,
  }
}

function validatePickupListQuery(query = {}) {
  const { page, limit } = parsePaginationParams(query)

  let status = ''
  if (typeof query.status === 'string' && query.status.trim()) {
    status = query.status.trim().toLowerCase()
    if (!PICKUP_STATUS_SET.has(status)) {
      throw new ApiError(
        400,
        `Invalid pickup status filter. Allowed: ${PICKUP_EVENT_STATUSES.join(', ')}.`,
      )
    }
  }

  const sortOrder =
    query.sort === 'oldest' ? { scheduledPickupTime: 1 } : { scheduledPickupTime: -1 }

  return { page, limit, status, sortOrder }
}

/**
 * Validates PATCH /api/v1/pickups/:id/status payload.
 */
function validateUpdatePickupStatusPayload(body) {
  const payload = body && typeof body === 'object' ? body : {}
  const errors = []

  const status =
    typeof payload.status === 'string' ? payload.status.trim().toLowerCase() : ''

  if (status === 'handed_over') {
    throw new ApiError(
      400,
      'Handover completion requires dual confirmation via the handover confirmation endpoint.',
    )
  }

  if (!ALLOWED_STATUS_UPDATES.has(status)) {
    errors.push({
      field: 'status',
      message: 'Status must be in_progress, picked_up, failed, or cancelled.',
    })
  }

  let actualPickupTime = null
  if (
    payload.actualPickupTime !== undefined &&
    payload.actualPickupTime !== null &&
    payload.actualPickupTime !== ''
  ) {
    actualPickupTime = parseValidDate(payload.actualPickupTime)
    if (!actualPickupTime) {
      errors.push({
        field: 'actualPickupTime',
        message: 'actualPickupTime must be a valid date/time.',
      })
    }
  }

  let notes = ''
  if (payload.notes !== undefined && payload.notes !== null) {
    if (typeof payload.notes !== 'string') {
      errors.push({ field: 'notes', message: 'notes must be a text value.' })
    } else {
      notes = payload.notes.trim()
      if (notes.length > 1000) {
        errors.push({
          field: 'notes',
          message: 'notes cannot exceed 1000 characters.',
        })
      }
    }
  }

  let transportNotes = ''
  if (payload.transportNotes !== undefined && payload.transportNotes !== null) {
    if (typeof payload.transportNotes !== 'string') {
      errors.push({
        field: 'transportNotes',
        message: 'transportNotes must be a text value.',
      })
    } else {
      transportNotes = payload.transportNotes.trim()
      if (transportNotes.length > 1000) {
        errors.push({
          field: 'transportNotes',
          message: 'transportNotes cannot exceed 1000 characters.',
        })
      }
    }
  }

  if (errors.length > 0) {
    throw new ApiError(400, errors[0].message, errors)
  }

  return {
    status,
    actualPickupTime,
    notes,
    transportNotes,
  }
}

/**
 * Validates optional confirmation notes on PATCH /api/v1/pickups/:id/handover.
 */
function validateHandoverConfirmationPayload(body) {
  const payload = body && typeof body === 'object' ? body : {}
  if (payload.notes === undefined || payload.notes === null) {
    return { notes: '' }
  }
  if (typeof payload.notes !== 'string') {
    throw new ApiError(400, 'Confirmation notes must be a text value.')
  }
  const cleanNotes = payload.notes.trim()
  if (cleanNotes.length > 1000) {
    throw new ApiError(400, 'Confirmation notes cannot exceed 1000 characters.')
  }
  return { notes: cleanNotes }
}

module.exports = {
  validatePickupObjectId,
  validateSchedulePickupPayload,
  validatePickupListQuery,
  validateUpdatePickupStatusPayload,
  validateHandoverConfirmationPayload,
}
