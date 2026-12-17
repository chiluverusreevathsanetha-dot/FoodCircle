const mongoose = require('mongoose')
const Review = require('../models/Review')
const Request = require('../models/Request')
const PickupEvent = require('../models/PickupEvent')
const User = require('../models/User')
const ApiError = require('../utils/ApiError')
const { recordAdminAuditLogSafe } = require('./auditLogService')

const SAFE_PARTICIPANT_SELECT = 'fullName organizationName organizationType role'

function formatSafeUserSummary(userDoc) {
  if (!userDoc || typeof userDoc !== 'object') return null

  return {
    id: userDoc._id ? String(userDoc._id) : undefined,
    fullName: userDoc.fullName || '',
    displayName: userDoc.organizationName
      ? `${userDoc.organizationName} (${userDoc.fullName})`
      : userDoc.fullName || '',
    organizationName: userDoc.organizationName || '',
    organizationType: userDoc.organizationType || '',
    role: userDoc.role || '',
  }
}

function formatSafeDonationSummary(requestDoc) {
  if (!requestDoc || typeof requestDoc !== 'object') return null
  const donation = requestDoc.donation
  if (!donation || typeof donation !== 'object') return null

  return {
    id: donation._id ? String(donation._id) : undefined,
    foodName: donation.foodName || '',
    category: donation.category || '',
  }
}

function formatReviewResponse(reviewDoc, options = {}) {
  const { includeModeration = false } = options
  const requestObj =
    reviewDoc.request && typeof reviewDoc.request === 'object'
      ? reviewDoc.request
      : null

  const formatted = {
    id: String(reviewDoc._id),
    requestId: requestObj?._id
      ? String(requestObj._id)
      : reviewDoc.request
        ? String(reviewDoc.request)
        : null,
    rating: reviewDoc.rating,
    comment: reviewDoc.comment || '',
    reviewType: reviewDoc.reviewType,
    reviewer: formatSafeUserSummary(reviewDoc.reviewer),
    reviewee: formatSafeUserSummary(reviewDoc.reviewee),
    donation: formatSafeDonationSummary(requestObj),
    createdAt: reviewDoc.createdAt,
    updatedAt: reviewDoc.updatedAt,
  }

  if (includeModeration) {
    formatted.moderationStatus = reviewDoc.moderationStatus || 'visible'
    formatted.moderatedBy = reviewDoc.moderatedBy
      ? String(reviewDoc.moderatedBy)
      : null
    formatted.moderatedAt = reviewDoc.moderatedAt || null
    formatted.moderationReason = reviewDoc.moderationReason || ''
  }

  return formatted
}

function buildEmptyRatingSummary() {
  return {
    averageRating: 0,
    totalReviews: 0,
    ratingDistribution: {
      1: 0,
      2: 0,
      3: 0,
      4: 0,
      5: 0,
    },
  }
}

/**
 * Aggregates active, visible reviews for a user while excluding moderated/hidden records.
 */
async function buildRatingSummaryForUser(revieweeObjectId) {
  const objectId =
    revieweeObjectId instanceof mongoose.Types.ObjectId
      ? revieweeObjectId
      : new mongoose.Types.ObjectId(String(revieweeObjectId))

  const rows = await Review.aggregate([
    {
      $match: {
        reviewee: objectId,
        moderationStatus: 'visible',
        rating: { $in: [1, 2, 3, 4, 5] },
      },
    },
    {
      $group: {
        _id: '$rating',
        count: { $sum: 1 },
      },
    },
  ])

  const summary = buildEmptyRatingSummary()
  let ratingSum = 0

  for (const row of rows) {
    const star = row._id
    const count = row.count || 0
    if (star >= 1 && star <= 5) {
      summary.ratingDistribution[star] = count
      summary.totalReviews += count
      ratingSum += star * count
    }
  }

  if (summary.totalReviews > 0) {
    summary.averageRating =
      Math.round((ratingSum / summary.totalReviews) * 100) / 100
  }

  return summary
}

/**
 * Creates a review for a completed, two-party confirmed handover.
 * Review type and reviewee identity are derived strictly from authenticated user and DB records.
 */
async function createReview({ reviewerUser, requestId, rating, comment }) {
  if (!reviewerUser || !['donor', 'receiver'].includes(reviewerUser.role)) {
    throw new ApiError(
      403,
      'Only donor and receiver participants can submit handover reviews.',
    )
  }

  const requestDoc = await Request.findById(requestId)
    .populate('donation', 'donor foodName category')
    .select('donation receiver status pickupStatus')
    .lean()

  if (!requestDoc) {
    throw new ApiError(404, 'Food request not found.')
  }

  if (
    requestDoc.status !== 'completed' ||
    requestDoc.pickupStatus !== 'handed_over'
  ) {
    throw new ApiError(
      400,
      'Reviews can only be submitted after the food handover is completed.',
    )
  }

  const pickupEvent = await PickupEvent.findOne({ request: requestDoc._id })
    .sort({ createdAt: -1 })
    .select('status handoverConfirmation')
    .lean()

  if (
    !pickupEvent ||
    pickupEvent.status !== 'handed_over' ||
    pickupEvent.handoverConfirmation?.donorConfirmed !== true ||
    pickupEvent.handoverConfirmation?.receiverConfirmed !== true
  ) {
    throw new ApiError(
      400,
      'Reviews require a pickup with confirmed two-party handover.',
    )
  }

  const donorId = requestDoc.donation?.donor
  const receiverId = requestDoc.receiver

  if (!donorId || !receiverId) {
    throw new ApiError(
      400,
      'Could not determine donor and receiver participants for this request.',
    )
  }

  const callerId = String(reviewerUser._id)
  let reviewType
  let revieweeId

  if (callerId === String(donorId)) {
    reviewType = 'donor_to_receiver'
    revieweeId = receiverId
  } else if (callerId === String(receiverId)) {
    reviewType = 'receiver_to_donor'
    revieweeId = donorId
  } else {
    throw new ApiError(
      403,
      'You are not a participant in this handover and cannot submit a review.',
    )
  }

  if (String(revieweeId) === callerId) {
    throw new ApiError(400, 'A user cannot review themselves.')
  }

  const existing = await Review.exists({
    request: requestDoc._id,
    reviewer: reviewerUser._id,
  })
  if (existing) {
    throw new ApiError(
      409,
      'You have already submitted a review for this request.',
    )
  }

  const revieweeUser = await User.findById(revieweeId)
    .select(SAFE_PARTICIPANT_SELECT)
    .lean()

  if (!revieweeUser) {
    throw new ApiError(404, 'Reviewee account not found.')
  }

  const contextCheck = Review.validateReviewContext({
    requestDoc,
    donationDoc: requestDoc.donation,
    reviewerUser,
    revieweeUser,
    reviewerId: reviewerUser._id,
    revieweeId: revieweeUser._id,
    reviewType,
  })

  if (!contextCheck.valid) {
    throw new ApiError(400, contextCheck.reason)
  }

  let createdReview
  try {
    createdReview = await Review.create({
      request: requestDoc._id,
      reviewer: reviewerUser._id,
      reviewee: revieweeUser._id,
      rating,
      comment,
      reviewType,
      moderationStatus: 'visible',
    })
  } catch (error) {
    if (error && error.code === 11000) {
      throw new ApiError(
        409,
        'You have already submitted a review for this request.',
      )
    }
    throw error
  }

  const populated = await Review.findById(createdReview._id)
    .populate('reviewer', SAFE_PARTICIPANT_SELECT)
    .populate('reviewee', SAFE_PARTICIPANT_SELECT)
    .populate({
      path: 'request',
      select: 'donation',
      populate: { path: 'donation', select: 'foodName category' },
    })
    .lean()

  return formatReviewResponse(populated)
}

async function queryPaginatedReviews({
  filter,
  page,
  limit,
  includeModeration = false,
}) {
  const skip = (page - 1) * limit

  const [total, docs] = await Promise.all([
    Review.countDocuments(filter),
    Review.find(filter)
      .sort({ createdAt: -1, _id: -1 })
      .skip(skip)
      .limit(limit)
      .populate('reviewer', SAFE_PARTICIPANT_SELECT)
      .populate('reviewee', SAFE_PARTICIPANT_SELECT)
      .populate({
        path: 'request',
        select: 'donation',
        populate: { path: 'donation', select: 'foodName category' },
      })
      .lean(),
  ])

  const totalPages = total > 0 ? Math.ceil(total / limit) : 0

  return {
    reviews: docs.map((doc) =>
      formatReviewResponse(doc, { includeModeration }),
    ),
    pagination: {
      page,
      limit,
      total,
      totalPages,
      hasNextPage: page < totalPages,
      hasPrevPage: page > 1,
    },
  }
}

/**
 * Returns public visible reviews and aggregated rating summary for a donor or receiver.
 */
async function getPublicReviewsForUser(userId, queryOptions) {
  const targetUser = await User.findById(userId)
    .select(SAFE_PARTICIPANT_SELECT)
    .lean()

  if (!targetUser || !['donor', 'receiver'].includes(targetUser.role)) {
    throw new ApiError(404, 'User profile not found.')
  }

  const filter = {
    reviewee: targetUser._id,
    moderationStatus: 'visible',
  }
  if (queryOptions.reviewType) {
    filter.reviewType = queryOptions.reviewType
  }

  const [paginated, summary] = await Promise.all([
    queryPaginatedReviews({
      filter,
      page: queryOptions.page,
      limit: queryOptions.limit,
    }),
    buildRatingSummaryForUser(targetUser._id),
  ])

  return {
    user: formatSafeUserSummary(targetUser),
    summary,
    ...paginated,
  }
}

/**
 * Returns visible reviews received by the authenticated user along with rating summary.
 */
async function getReviewsReceivedByUser(authUserId, queryOptions) {
  const filter = {
    reviewee: authUserId,
    moderationStatus: 'visible',
  }
  if (queryOptions.reviewType) {
    filter.reviewType = queryOptions.reviewType
  }

  const [paginated, summary] = await Promise.all([
    queryPaginatedReviews({
      filter,
      page: queryOptions.page,
      limit: queryOptions.limit,
    }),
    buildRatingSummaryForUser(authUserId),
  ])

  return {
    summary,
    ...paginated,
  }
}

/**
 * Returns reviews submitted by the authenticated user, including moderation status visibility for the author.
 */
async function getReviewsSubmittedByUser(authUserId, queryOptions) {
  const filter = {
    reviewer: authUserId,
  }
  if (queryOptions.reviewType) {
    filter.reviewType = queryOptions.reviewType
  }

  const paginated = await queryPaginatedReviews({
    filter,
    page: queryOptions.page,
    limit: queryOptions.limit,
    includeModeration: true,
  })

  return paginated
}

/**
 * Allows an admin to moderate a review while preserving review history in the database.
 */
async function moderateReviewByAdmin({
  reviewId,
  adminUserId,
  moderationStatus,
  moderationReason,
}) {
  const reviewDoc = await Review.findById(reviewId)
  if (!reviewDoc) {
    throw new ApiError(404, 'Review not found.')
  }

  const previousModerationStatus = reviewDoc.moderationStatus || 'visible'

  reviewDoc.moderationStatus = moderationStatus
  reviewDoc.moderatedBy = adminUserId
  reviewDoc.moderatedAt = new Date()
  reviewDoc.moderationReason = moderationReason || ''

  await reviewDoc.save()

  await recordAdminAuditLogSafe({
    adminId: adminUserId,
    actionType: 'review_moderated',
    targetType: 'Review',
    targetId: reviewDoc._id,
    targetSummary: `Review (${reviewDoc.rating}/5 ${reviewDoc.reviewType})`,
    reason: moderationReason || '',
    previousState: { moderationStatus: previousModerationStatus },
    newState: { moderationStatus },
  })

  const [populated, revieweeSummary] = await Promise.all([
    Review.findById(reviewDoc._id)
      .populate('reviewer', SAFE_PARTICIPANT_SELECT)
      .populate('reviewee', SAFE_PARTICIPANT_SELECT)
      .populate({
        path: 'request',
        select: 'donation',
        populate: { path: 'donation', select: 'foodName category' },
      })
      .lean(),
    buildRatingSummaryForUser(reviewDoc.reviewee),
  ])

  return {
    review: formatReviewResponse(populated, { includeModeration: true }),
    revieweeSummary,
  }
}

/**
 * Lists reviews for admin moderation oversight across all moderation statuses.
 */
async function listReviewsForAdmin(queryOptions) {
  const filter = {}
  if (queryOptions.moderationStatus) {
    filter.moderationStatus = queryOptions.moderationStatus
  }
  if (queryOptions.reviewType) {
    filter.reviewType = queryOptions.reviewType
  }

  return queryPaginatedReviews({
    filter,
    page: queryOptions.page,
    limit: queryOptions.limit,
    includeModeration: true,
  })
}

module.exports = {
  createReview,
  getPublicReviewsForUser,
  getReviewsReceivedByUser,
  getReviewsSubmittedByUser,
  moderateReviewByAdmin,
  listReviewsForAdmin,
  buildRatingSummaryForUser,
}
