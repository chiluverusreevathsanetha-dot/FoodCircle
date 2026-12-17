const mongoose = require('mongoose')
const { NOTIFICATION_TYPES } = require('../models/Notification')
const { parsePaginationParams } = require('./donationValidator')
const ApiError = require('../utils/ApiError')

const OBJECT_ID_PATTERN = /^[a-fA-F0-9]{24}$/
const NOTIFICATION_TYPE_SET = new Set(NOTIFICATION_TYPES)
const ANNOUNCEMENT_AUDIENCE_SET = new Set(['all', 'donor', 'receiver'])

function validateNotificationId(id) {
  if (
    typeof id !== 'string' ||
    !OBJECT_ID_PATTERN.test(id) ||
    !mongoose.Types.ObjectId.isValid(id)
  ) {
    throw new ApiError(400, 'Invalid notification ID format.')
  }
}

function validateNotificationListQuery(query = {}) {
  const { page, limit } = parsePaginationParams(query)

  let isRead
  if (query.isRead !== undefined && query.isRead !== '') {
    if (query.isRead === 'true' || query.isRead === true) {
      isRead = true
    } else if (query.isRead === 'false' || query.isRead === false) {
      isRead = false
    } else {
      throw new ApiError(400, 'isRead filter must be true or false.')
    }
  }

  let type = ''
  if (typeof query.type === 'string' && query.type.trim()) {
    type = query.type.trim().toLowerCase()
    if (!NOTIFICATION_TYPE_SET.has(type)) {
      throw new ApiError(
        400,
        `Invalid notification type filter. Allowed: ${NOTIFICATION_TYPES.join(', ')}.`,
      )
    }
  }

  return {
    page,
    limit,
    isRead,
    type,
  }
}

function validateAnnouncementPayload(body) {
  const payload = body && typeof body === 'object' ? body : {}
  const errors = []

  const title = typeof payload.title === 'string' ? payload.title.trim() : ''
  if (!title || title.length < 2 || title.length > 160) {
    errors.push({
      field: 'title',
      message: 'Announcement title must be between 2 and 160 characters.',
    })
  }

  const message =
    typeof payload.message === 'string' ? payload.message.trim() : ''
  if (!message || message.length < 2 || message.length > 1000) {
    errors.push({
      field: 'message',
      message: 'Announcement message must be between 2 and 1000 characters.',
    })
  }

  const targetAudience =
    payload.targetAudience !== undefined
      ? typeof payload.targetAudience === 'string'
        ? payload.targetAudience.trim().toLowerCase()
        : '__invalid__'
      : 'all'

  if (!ANNOUNCEMENT_AUDIENCE_SET.has(targetAudience)) {
    errors.push({
      field: 'targetAudience',
      message: 'targetAudience must be all, donor, or receiver.',
    })
  }

  let announcementKey = ''
  if (payload.announcementKey !== undefined && payload.announcementKey !== null) {
    if (typeof payload.announcementKey !== 'string' || !payload.announcementKey.trim()) {
      errors.push({
        field: 'announcementKey',
        message: 'announcementKey must be a non-empty text identifier when provided.',
      })
    } else {
      announcementKey = payload.announcementKey.trim().slice(0, 120)
    }
  }

  if (errors.length > 0) {
    throw new ApiError(400, errors[0].message, errors)
  }

  return {
    title,
    message,
    targetAudience,
    announcementKey,
  }
}

module.exports = {
  validateNotificationId,
  validateNotificationListQuery,
  validateAnnouncementPayload,
}
