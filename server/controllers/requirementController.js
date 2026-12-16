const { validateFoodRequirementPayload } = require('../validators/requirementValidator')
const {
  createReceiverRequirement,
  getReceiverRequirement,
  updateReceiverRequirement,
  deactivateReceiverRequirement,
} = require('../services/requirementService')

/**
 * POST /api/v1/requirements
 * Creates an active food requirements profile for the authenticated approved receiver.
 */
async function createRequirement(req, res, next) {
  try {
    const validatedData = validateFoodRequirementPayload(req.body, {
      isUpdate: false,
    })
    const requirement = await createReceiverRequirement(
      req.user._id,
      validatedData,
    )

    return res.status(201).json({
      success: true,
      message: 'Food requirements created successfully.',
      requirement,
    })
  } catch (error) {
    return next(error)
  }
}

/**
 * GET /api/v1/requirements/me
 * Retrieves the authenticated receiver's active food requirements profile.
 */
async function getMyRequirement(req, res, next) {
  try {
    const requirement = await getReceiverRequirement(req.user._id)

    return res.status(200).json({
      success: true,
      requirement,
    })
  } catch (error) {
    return next(error)
  }
}

/**
 * PATCH /api/v1/requirements/me
 * Updates the authenticated receiver's active food requirements profile.
 */
async function updateMyRequirement(req, res, next) {
  try {
    const validatedUpdates = validateFoodRequirementPayload(req.body, {
      isUpdate: true,
    })
    const requirement = await updateReceiverRequirement(
      req.user._id,
      validatedUpdates,
    )

    return res.status(200).json({
      success: true,
      message: 'Food requirements updated successfully.',
      requirement,
    })
  } catch (error) {
    return next(error)
  }
}

/**
 * DELETE /api/v1/requirements/me
 * Soft-deactivates the authenticated receiver's active food requirements profile.
 */
async function deactivateMyRequirement(req, res, next) {
  try {
    const requirement = await deactivateReceiverRequirement(req.user._id)

    return res.status(200).json({
      success: true,
      message: 'Food requirements deactivated successfully.',
      requirement,
    })
  } catch (error) {
    return next(error)
  }
}

module.exports = {
  createRequirement,
  getMyRequirement,
  updateMyRequirement,
  deactivateMyRequirement,
}
