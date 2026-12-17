const {
  validateCreateDonationPayload,
  validateUpdateDonationPayload,
  validateMyDonationsQuery,
  validateNearbyDonationsQuery,
  validateDonationObjectId,
  validateCancelDonationPayload,
} = require('../validators/donationValidator')
const {
  createDonationForDonor,
  listDonationsForDonor,
  updateDonationForDonor,
  getDonationDetailsForViewer,
  browseNearbyDonations,
  cancelDonationForDonor,
} = require('../services/donationService')

/**
 * POST /api/v1/donations
 * Creates a draft or published food donation for the authenticated active, verified donor.
 */
async function createDonation(req, res, next) {
  try {
    const validatedPayload = validateCreateDonationPayload(req.body)
    const donation = await createDonationForDonor(req.user._id, validatedPayload)

    const message =
      donation.status === 'draft'
        ? 'Donation saved as draft.'
        : 'Food donation published successfully.'

    return res.status(201).json({
      success: true,
      message,
      donation,
    })
  } catch (error) {
    return next(error)
  }
}

/**
 * GET /api/v1/donations/my
 * Lists paginated donations belonging exclusively to the authenticated donor.
 */
async function getMyDonations(req, res, next) {
  try {
    const queryOptions = validateMyDonationsQuery(req.query)
    const result = await listDonationsForDonor(req.user._id, queryOptions)

    return res.status(200).json({
      success: true,
      ...result,
    })
  } catch (error) {
    return next(error)
  }
}

/**
 * GET /api/v1/donations/nearby
 * Discovers nearby available donations sorted by nearest distance for approved receivers.
 */
async function getNearbyDonations(req, res, next) {
  try {
    const queryOptions = validateNearbyDonationsQuery(req.query)
    const result = await browseNearbyDonations(queryOptions)

    return res.status(200).json({
      success: true,
      ...result,
    })
  } catch (error) {
    return next(error)
  }
}

/**
 * GET /api/v1/donations/:id
 * Returns donation details while protecting exact pickup address/coordinates from unauthorized viewers.
 */
async function getDonationById(req, res, next) {
  try {
    validateDonationObjectId(req.params.id)
    const donation = await getDonationDetailsForViewer(req.params.id, req.user)

    return res.status(200).json({
      success: true,
      donation,
    })
  } catch (error) {
    return next(error)
  }
}

/**
 * PATCH /api/v1/donations/:id/cancel
 * Cancels a donor-owned donation and safely cancels open requests/scheduled pickups with notifications.
 */
async function cancelDonation(req, res, next) {
  try {
    validateDonationObjectId(req.params.id)
    const cancelOptions = validateCancelDonationPayload(req.body)
    const result = await cancelDonationForDonor(
      req.params.id,
      req.user._id,
      cancelOptions,
    )

    return res.status(200).json({
      success: true,
      message: 'Donation cancelled successfully.',
      ...result,
    })
  } catch (error) {
    return next(error)
  }
}

/**
 * PATCH /api/v1/donations/:id
 * Updates an editable donor-owned donation without altering active reservation counts.
 */
async function updateDonation(req, res, next) {
  try {
    validateDonationObjectId(req.params.id)
    const validatedPayload = validateUpdateDonationPayload(req.body)
    const donation = await updateDonationForDonor(
      req.params.id,
      req.user._id,
      validatedPayload,
    )

    return res.status(200).json({
      success: true,
      message: 'Donation updated successfully.',
      donation,
    })
  } catch (error) {
    return next(error)
  }
}

module.exports = {
  createDonation,
  getMyDonations,
  updateDonation,
  getNearbyDonations,
  getDonationById,
  cancelDonation,
}
