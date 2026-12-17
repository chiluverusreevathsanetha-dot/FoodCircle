const {
  validateObjectIdParam,
  validateCreateReviewPayload,
  validateReviewListQuery,
  validateModerateReviewPayload,
} = require('../validators/reviewValidator')
const {
  createReview,
  getPublicReviewsForUser,
  getReviewsReceivedByUser,
  getReviewsSubmittedByUser,
  moderateReviewByAdmin,
  listReviewsForAdmin,
} = require('../services/reviewService')

/**
 * POST /api/v1/reviews
 * Submits a handover review for a completed food request with confirmed two-party handover.
 */
async function submitReview(req, res, next) {
  try {
    const payload = validateCreateReviewPayload(req.body)
    const review = await createReview({
      reviewerUser: req.user,
      ...payload,
    })

    return res.status(201).json({
      success: true,
      message: 'Review submitted successfully.',
      review,
    })
  } catch (error) {
    return next(error)
  }
}

/**
 * GET /api/v1/reviews/user/:userId
 * Returns public visible reviews and rating summary for a donor or receiver.
 */
async function getUserReviews(req, res, next) {
  try {
    validateObjectIdParam(req.params.userId, 'user ID')
    const queryOptions = validateReviewListQuery(req.query)
    const result = await getPublicReviewsForUser(
      req.params.userId,
      queryOptions,
    )

    return res.status(200).json({
      success: true,
      ...result,
    })
  } catch (error) {
    return next(error)
  }
}

/**
 * GET /api/v1/reviews/my
 * Returns reviews received by the authenticated user along with rating summary.
 */
async function getMyReceivedReviews(req, res, next) {
  try {
    const queryOptions = validateReviewListQuery(req.query)
    const result = await getReviewsReceivedByUser(req.user._id, queryOptions)

    return res.status(200).json({
      success: true,
      ...result,
    })
  } catch (error) {
    return next(error)
  }
}

/**
 * GET /api/v1/reviews/my-submitted
 * Returns reviews submitted by the authenticated user.
 */
async function getMySubmittedReviews(req, res, next) {
  try {
    const queryOptions = validateReviewListQuery(req.query)
    const result = await getReviewsSubmittedByUser(req.user._id, queryOptions)

    return res.status(200).json({
      success: true,
      ...result,
    })
  } catch (error) {
    return next(error)
  }
}

/**
 * GET /api/v1/admin/reviews
 * Lists reviews across moderation statuses for administrative oversight.
 */
async function getReviewsForAdmin(req, res, next) {
  try {
    const queryOptions = validateReviewListQuery(req.query)
    const result = await listReviewsForAdmin(queryOptions)

    return res.status(200).json({
      success: true,
      ...result,
    })
  } catch (error) {
    return next(error)
  }
}

/**
 * PATCH /api/v1/admin/reviews/:id/moderate
 * Moderates a review by updating its visibility status while preserving review history.
 */
async function moderateReview(req, res, next) {
  try {
    validateObjectIdParam(req.params.id, 'review ID')
    const payload = validateModerateReviewPayload(req.body)
    const result = await moderateReviewByAdmin({
      reviewId: req.params.id,
      adminUserId: req.user._id,
      ...payload,
    })

    return res.status(200).json({
      success: true,
      message: `Review moderation status updated to ${payload.moderationStatus}.`,
      ...result,
    })
  } catch (error) {
    return next(error)
  }
}

module.exports = {
  submitReview,
  getUserReviews,
  getMyReceivedReviews,
  getMySubmittedReviews,
  getReviewsForAdmin,
  moderateReview,
}
