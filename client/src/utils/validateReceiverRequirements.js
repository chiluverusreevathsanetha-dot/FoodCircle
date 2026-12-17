/**
 * Validates receiver food requirements consistently with FoodCircle backend rules
 * (`POST /api/v1/requirements` and `PATCH /api/v1/requirements/me`).
 */
export function validateReceiverRequirements(form) {
  const errors = {}

  const count = Number(form.beneficiaryCount)
  if (
    !form.beneficiaryCount ||
    Number.isNaN(count) ||
    !Number.isInteger(count) ||
    count < 1
  ) {
    errors.beneficiaryCount =
      'Beneficiary count must be a positive whole number of at least 1.'
  }

  const expectedQty = Number(form.expectedQuantity)
  if (
    !form.expectedQuantity ||
    Number.isNaN(expectedQty) ||
    expectedQty <= 0
  ) {
    errors.expectedQuantity =
      'Expected quantity must be a positive number greater than 0.'
  }

  if (!form.quantityUnit) {
    errors.quantityUnit = 'Please select a quantity unit.'
  }

  const maxDist = Number(form.maxDistanceKm)
  if (
    !form.maxDistanceKm ||
    Number.isNaN(maxDist) ||
    maxDist <= 0 ||
    maxDist > 100
  ) {
    errors.maxDistanceKm =
      'Maximum matching distance must be between 1 and 100 km.'
  }

  const slots = String(form.preferredPickupTimesText || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)
  if (slots.length > 10) {
    errors.preferredPickupTimesText =
      'Specify at most 10 preferred pickup time windows.'
  } else if (slots.some((slot) => slot.length > 100)) {
    errors.preferredPickupTimesText =
      'Each preferred pickup window must be 100 characters or less.'
  }

  if (
    !['collect', 'delivery', 'either'].includes(form.transportationCapability)
  ) {
    errors.transportationCapability =
      'Please choose your organization’s transportation arrangement.'
  }

  if (form.additionalNotes && form.additionalNotes.trim().length > 1000) {
    errors.additionalNotes = 'Additional notes cannot exceed 1000 characters.'
  }

  return errors
}
