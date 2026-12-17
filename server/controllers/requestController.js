const {
  validateObjectId,
  validateCreateRequestPayload,
  validateRequestListQuery,
  validateRequestDecisionPayload,
} = require('../validators/requestValidator')
const {
  createFoodRequest,
  listIncomingRequestsForDonor,
  listMyRequestsForReceiver,
  decideOnIncomingRequest,
  cancelRequestByReceiver,
} = require('../services/requestService')

/**
 * POST /api/v1/requests
 * Creates a pending food request for an authenticated, active, approved receiver.
 */
async function submitFoodRequest(req, res, next) {
  try {
    const payload = validateCreateRequestPayload(req.body)
    const result = await createFoodRequest(req.user._id, payload)

    return res.status(201).json({
      success: true,
      message: 'Food request submitted successfully.',
      ...result,
    })
  } catch (error) {
    return next(error)
  }
}

/**
 * GET /api/v1/requests/incoming
 * Lists paginated incoming requests for donations owned by the authenticated donor.
 */
async function getIncomingRequests(req, res, next) {
  try {
    const queryOptions = validateRequestListQuery(req.query)
    const result = await listIncomingRequestsForDonor(req.user._id, queryOptions)

    return res.status(200).json({
      success: true,
      ...result,
    })
  } catch (error) {
    return next(error)
  }
}

/**
 * GET /api/v1/requests/my
 * Lists paginated food requests submitted by the authenticated receiver.
 */
async function getMyRequests(req, res, next) {
  try {
    const queryOptions = validateRequestListQuery(req.query)
    const result = await listMyRequestsForReceiver(req.user._id, queryOptions)

    return res.status(200).json({
      success: true,
      ...result,
    })
  } catch (error) {
    return next(error)
  }
}

/**
 * PATCH /api/v1/requests/:id/decision
 * Allows the owning donor to approve (full or split quantity) or reject a pending request.
 */
async function decideRequest(req, res, next) {
  try {
    validateObjectId(req.params.id, 'request ID')
    const decisionPayload = validateRequestDecisionPayload(req.body)
    const result = await decideOnIncomingRequest(
      req.params.id,
      req.user._id,
      decisionPayload,
    )

    const actionWord =
      decisionPayload.action === 'approve' ? 'approved' : 'rejected'

    return res.status(200).json({
      success: true,
      message: `Food request ${actionWord} successfully.`,
      ...result,
    })
  } catch (error) {
    return next(error)
  }
}

/**
 * PATCH /api/v1/requests/:id/cancel
 * Allows the owning receiver to cancel a pending or approved request safely.
 */
async function cancelMyRequest(req, res, next) {
  try {
    validateObjectId(req.params.id, 'request ID')
    const result = await cancelRequestByReceiver(req.params.id, req.user._id)

    return res.status(200).json({
      success: true,
      message: 'Food request cancelled successfully.',
      ...result,
    })
  } catch (error) {
    return next(error)
  }
}

module.exports = {
  submitFoodRequest,
  getIncomingRequests,
  getMyRequests,
  decideRequest,
  cancelMyRequest,
}
