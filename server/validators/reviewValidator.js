const mongoose = require('mongoose')
const {
  REVIEW_TYPES,
  REVIEW_MODERATION_STATUSES,
} = require('../models/Review')
const { parsePaginationParams } = require('./donationValidator')
const ApiError = require('../utils/ApiError')

const OBJECT_ID_PATTERN = /^[a-fA-F0-9]{24}$/
const REVIEW_TYPE_SET = new Set(REVIEW_TYPES)
const MODERATION_STATUS_SET = new Set(REVIEW_MODERATION_STATUSES)
const MAX_COMMENT_LENGTH = 1000
const MAX_MODERATION_REASON_LENGTH = 500

function validateObjectIdParam(id, label = 'ID') {
  if (
    typeof id !== 'string' ||
    !OBJECT_ID_PATTERN.test(id) ||
    !mongoose.Types.ObjectId.isValid(id)
  ) {
    throw new ApiError(400, `Invalid ${label} format.`)
  }
}

/**
 * Strips HTML tags and control characters from review text while keeping readable prose intact.
 */
function sanitizePlainText(rawText) {
  return rawText
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .replace(/<[^>]*>/g, '')
    .replace(/[ \t]+/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
}

function validateCreateReviewPayload(body) {
  const payload = body && typeof body === 'object' ? body : {}
  const errors = []

  const rawRequestId = payload.requestId
  if (
    typeof rawRequestId !== 'string' ||
    !OBJECT_ID_PATTERN.test(rawRequestId.trim()) ||
    !mongoose.Types.ObjectId.isValid(rawRequestId.trim())
  ) {
    errors.push({
      field: 'requestId',
      message: 'A valid food request ID is required.',
    })
  }

  const rawRating = payload.rating
  if (
    typeof rawRating !== 'number' ||
    !Number.isInteger(rawRating) ||
    rawRating < 1 ||
    rawRating > 5
  ) {
    errors.push({
      field: 'rating',
      message: 'Rating must be a whole number between 1 and 5.',
    })
  }

  let cleanComment = ''
  if (payload.comment !== undefined && payload.comment !== null) {
    if (typeof payload.comment !== 'string') {
      errors.push({
        field: 'comment',
        message: 'Comment must be a text value.',
      })
    } else {
      cleanComment = sanitizePlainText(payload.comment)
      if (cleanComment.length > MAX_COMMENT_LENGTH) {
        errors.push({
          field: 'comment',
          message: `Comment cannot exceed ${MAX_COMMENT_LENGTH} characters.`,
        })
      }
    }
  }

  if (errors.length > 0) {
    throw new ApiError(400, errors[0].message, errors)
  }

  return {
    requestId: rawRequestId.trim(),
    rating: rawRating,
    comment: cleanComment,
  }
}

function validateReviewListQuery(query) {
  const queryParams = query && typeof query === 'object' ? query : {}
  const errors = []

  let reviewType
  if (
    queryParams.reviewType !== undefined &&
    queryParams.reviewType !== ''
  ) {
    if (typeof queryParams.reviewType !== 'string') {
      errors.push({
        field: 'reviewType',
        message: 'reviewType filter must be a string.',
      })
    } else {
      const normalizedType = queryParams.reviewType.trim().toLowerCase()
      if (!REVIEW_TYPE_SET.has(normalizedType)) {
        errors.push({
          field: 'reviewType',
          message:
            'reviewType must be donor_to_receiver or receiver_to_donor.',
        })
      } else {
        reviewType = normalizedType
      }
    }
  }

  let moderationStatus
  if (
    queryParams.moderationStatus !== undefined &&
    queryParams.moderationStatus !== ''
  ) {
    if (typeof queryParams.moderationStatus !== 'string') {
      errors.push({
        field: 'moderationStatus',
        message: 'moderationStatus filter must be a string.',
      })
    } else {
      const normalizedStatus = queryParams.moderationStatus
        .trim()
        .toLowerCase()
      if (!MODERATION_STATUS_SET.has(normalizedStatus)) {
        errors.push({
          field: 'moderationStatus',
          message:
            'moderationStatus must be visible, hidden, or removed.',
        })
      } else {
        moderationStatus = normalizedStatus
      }
    }
  }

  if (errors.length > 0) {
    throw new ApiError(400, errors[0].message, errors)
  }

  const { page, limit } = parsePaginationParams(queryParams)

  return {
    page,
    limit,
    reviewType,
    moderationStatus,
  }
}

function validateModerateReviewPayload(body) {
  const payload = body && typeof body === 'object' ? body : {}
  const errors = []

  let moderationStatus = ''
  if (
    typeof payload.moderationStatus !== 'string' ||
    !MODERATION_STATUS_SET.has(payload.moderationStatus.trim().toLowerCase())
  ) {
    errors.push({
      field: 'moderationStatus',
      message: 'moderationStatus must be visible, hidden, or removed.',
    })
  } else {
    moderationStatus = payload.moderationStatus.trim().toLowerCase()
  }

  let moderationReason = ''
  if (
    payload.moderationReason !== undefined &&
    payload.moderationReason !== null
  ) {
    if (typeof payload.moderationReason !== 'string') {
      errors.push({
        field: 'moderationReason',
        message: 'Moderation reason must be a text value.',
      })
    } else {
      moderationReason = sanitizePlainText(payload.moderationReason)
      if (moderationReason.length > MAX_MODERATION_REASON_LENGTH) {
        errors.push({
          field: 'moderationReason',
          message: `Moderation reason cannot exceed ${MAX_MODERATION_REASON_LENGTH} characters.`,
        })
      }
    }
  }

  if (
    (moderationStatus === 'hidden' || moderationStatus === 'removed') &&
    !moderationReason
  ) {
    errors.push({
      field: 'moderationReason',
      message:
        'A moderation reason is required when hiding or removing a review.',
    })
  }

  if (errors.length > 0) {
    throw new ApiError(400, errors[0].message, errors)
  }

  return {
    moderationStatus,
    moderationReason,
  }
}

module.exports = {
  validateObjectIdParam,
  validateCreateReviewPayload,
  validateReviewListQuery,
  validateModerateReviewPayload,
  sanitizePlainText,
  MAX_COMMENT_LENGTH,
}
