const {
  validatePickupObjectId,
  validateSchedulePickupPayload,
  validatePickupListQuery,
  validateUpdatePickupStatusPayload,
  validateHandoverConfirmationPayload,
} = require('../validators/pickupValidator')
const {
  schedulePickup,
  listPickupsForUser,
  getPickupByIdForUser,
  updatePickupStatus,
  confirmHandover,
} = require('../services/pickupService')

/**
 * POST /api/v1/pickups
 * Schedules a pickup event for an approved food request.
 */
async function createPickup(req, res, next) {
  try {
    const payload = validateSchedulePickupPayload(req.body)
    const pickup = await schedulePickup(req.user, payload)

    return res.status(201).json({
      success: true,
      message: 'Pickup scheduled successfully.',
      pickup,
    })
  } catch (error) {
    return next(error)
  }
}

/**
 * GET /api/v1/pickups
 * Lists pickup events scoped to the authenticated donor, receiver, or admin.
 */
async function getPickups(req, res, next) {
  try {
    const queryOptions = validatePickupListQuery(req.query)
    const result = await listPickupsForUser(req.user, queryOptions)

    return res.status(200).json({
      success: true,
      ...result,
    })
  } catch (error) {
    return next(error)
  }
}

/**
 * GET /api/v1/pickups/:id
 * Returns pickup details to participating donor, receiver, or admin.
 */
async function getPickupById(req, res, next) {
  try {
    validatePickupObjectId(req.params.id, 'pickup ID')
    const pickup = await getPickupByIdForUser(req.params.id, req.user)

    return res.status(200).json({
      success: true,
      pickup,
    })
  } catch (error) {
    return next(error)
  }
}

/**
 * PATCH /api/v1/pickups/:id/status
 * Updates pickup lifecycle status (in_progress, picked_up, failed, cancelled).
 */
async function patchPickupStatus(req, res, next) {
  try {
    validatePickupObjectId(req.params.id, 'pickup ID')
    const payload = validateUpdatePickupStatusPayload(req.body)
    const pickup = await updatePickupStatus(req.params.id, req.user, payload)

    return res.status(200).json({
      success: true,
      message: 'Pickup status updated successfully.',
      pickup,
    })
  } catch (error) {
    return next(error)
  }
}

/**
 * PATCH /api/v1/pickups/:id/handover
 * Records donor or receiver handover confirmation and completes handover on dual confirmation.
 */
async function confirmPickupHandover(req, res, next) {
  try {
    validatePickupObjectId(req.params.id, 'pickup ID')
    const payload = validateHandoverConfirmationPayload(req.body)
    const result = await confirmHandover(req.params.id, req.user, payload)

    const message = result.completed
      ? 'Food handover confirmed by both parties and marked completed.'
      : 'Handover confirmation recorded. Waiting for the other party to confirm.'

    return res.status(200).json({
      success: true,
      message,
      ...result,
    })
  } catch (error) {
    return next(error)
  }
}

module.exports = {
  createPickup,
  getPickups,
  getPickupById,
  patchPickupStatus,
  confirmPickupHandover,
}
