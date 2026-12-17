const {
  validateMatchingNearbyQuery,
  validateMatchingDonationParams,
} = require('../validators/matchingValidator')
const {
  findMatchesForReceiver,
  findEligibleReceiversForDonation,
} = require('../services/matchingService')

/**
 * GET /api/v1/matching/nearby
 * Returns scored & ranked eligible donations matching the authenticated receiver's active FoodRequirement.
 */
async function getMatchingDonationsForReceiver(req, res, next) {
  try {
    const queryOptions = validateMatchingNearbyQuery(req.query)
    const result = await findMatchesForReceiver(req.user._id, queryOptions)

    return res.status(200).json({
      success: true,
      ...result,
    })
  } catch (error) {
    return next(error)
  }
}

/**
 * GET /api/v1/matching/donations/:donationId/receivers
 * Returns scored & ranked eligible receiver organizations for a donor-owned donation.
 */
async function getEligibleReceiversForDonation(req, res, next) {
  try {
    const { donationId, page, limit } = validateMatchingDonationParams(
      req.params,
      req.query,
    )
    const result = await findEligibleReceiversForDonation(
      donationId,
      req.user._id,
      { page, limit },
    )

    return res.status(200).json({
      success: true,
      ...result,
    })
  } catch (error) {
    return next(error)
  }
}

module.exports = {
  getMatchingDonationsForReceiver,
  getEligibleReceiversForDonation,
}
