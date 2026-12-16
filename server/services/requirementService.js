const FoodRequirement = require('../models/FoodRequirement')
const ApiError = require('../utils/ApiError')

function formatRequirementResponse(doc) {
  return {
    id: doc._id,
    receiver: doc.receiver,
    preferredCategories: Array.isArray(doc.preferredCategories)
      ? doc.preferredCategories
      : [],
    dietaryPreferences: Array.isArray(doc.dietaryPreferences)
      ? doc.dietaryPreferences
      : [],
    excludedAllergens: Array.isArray(doc.excludedAllergens)
      ? doc.excludedAllergens
      : [],
    additionalNotes: doc.additionalNotes || '',
    expectedQuantity: doc.expectedQuantity,
    quantityUnit: doc.quantityUnit,
    beneficiaryCount: doc.beneficiaryCount,
    maxDistanceKm: doc.maxDistanceKm,
    preferredPickupTimes: Array.isArray(doc.preferredPickupTimes)
      ? doc.preferredPickupTimes
      : [],
    canCollectFood: Boolean(doc.canCollectFood),
    needsDelivery: Boolean(doc.needsDelivery),
    isActive: Boolean(doc.isActive),
    createdAt: doc.createdAt,
    updatedAt: doc.updatedAt,
  }
}

/**
 * Creates a single active food requirement profile for the authenticated receiver.
 */
async function createReceiverRequirement(receiverId, validatedData) {
  const existingActive = await FoodRequirement.exists({
    receiver: receiverId,
    isActive: true,
  })

  if (existingActive) {
    throw new ApiError(
      409,
      'An active food requirements profile already exists for your organization. Update or deactivate it before creating a new one.',
    )
  }

  try {
    const created = await FoodRequirement.create({
      ...validatedData,
      receiver: receiverId,
      isActive: true,
    })

    return formatRequirementResponse(created)
  } catch (error) {
    if (error?.code === 11000) {
      throw new ApiError(
        409,
        'An active food requirements profile already exists for your organization.',
      )
    }
    throw error
  }
}

/**
 * Retrieves the authenticated receiver's active food requirement profile.
 */
async function getReceiverRequirement(receiverId) {
  const requirement = await FoodRequirement.findOne({
    receiver: receiverId,
    isActive: true,
  })

  if (!requirement) {
    throw new ApiError(
      404,
      'No active food requirements profile found for your organization.',
    )
  }

  return formatRequirementResponse(requirement)
}

/**
 * Updates the authenticated receiver's active food requirement profile without altering ownership.
 */
async function updateReceiverRequirement(receiverId, validatedUpdates) {
  const requirement = await FoodRequirement.findOne({
    receiver: receiverId,
    isActive: true,
  })

  if (!requirement) {
    throw new ApiError(
      404,
      'No active food requirements profile found to update.',
    )
  }

  const nextCanCollect =
    validatedUpdates.canCollectFood !== undefined
      ? validatedUpdates.canCollectFood
      : requirement.canCollectFood
  const nextNeedsDelivery =
    validatedUpdates.needsDelivery !== undefined
      ? validatedUpdates.needsDelivery
      : requirement.needsDelivery

  if (!nextCanCollect && !nextNeedsDelivery) {
    throw new ApiError(
      400,
      'At least one transportation arrangement (canCollectFood or needsDelivery) must remain enabled.',
      [
        {
          field: 'canCollectFood',
          message:
            'At least one transportation arrangement (canCollectFood or needsDelivery) must remain enabled.',
        },
      ],
    )
  }

  Object.assign(requirement, validatedUpdates)
  await requirement.save()

  return formatRequirementResponse(requirement)
}

/**
 * Soft-deactivates the authenticated receiver's active requirement profile while preserving history.
 */
async function deactivateReceiverRequirement(receiverId) {
  const requirement = await FoodRequirement.findOneAndUpdate(
    {
      receiver: receiverId,
      isActive: true,
    },
    {
      $set: { isActive: false },
    },
    {
      returnDocument: 'after',
    },
  )

  if (!requirement) {
    throw new ApiError(
      404,
      'No active food requirements profile found to deactivate.',
    )
  }

  return formatRequirementResponse(requirement)
}

module.exports = {
  createReceiverRequirement,
  getReceiverRequirement,
  updateReceiverRequirement,
  deactivateReceiverRequirement,
}
