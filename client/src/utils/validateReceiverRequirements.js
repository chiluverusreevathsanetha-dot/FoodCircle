/**
 * Validates receiver organization food requirements form fields.
 */
export function validateReceiverRequirements(form) {
  const errors = {}

  if (!form.organizationName.trim()) {
    errors.organizationName = 'Organization name is required.'
  }

  if (!form.organizationType) {
    errors.organizationType = 'Please select an organization type.'
  }

  const people = Number(form.peopleServed)
  if (!form.peopleServed || Number.isNaN(people) || people <= 0) {
    errors.peopleServed = 'Enter a valid number of people served (greater than 0).'
  }

  if (!form.organizationLocation.trim()) {
    errors.organizationLocation = 'Organization location is required.'
  }

  if (!form.foodPreferences || form.foodPreferences.length === 0) {
    errors.foodPreferences = 'Select at least one preferred food category.'
  }

  if (!form.dietaryPreferences || form.dietaryPreferences.length === 0) {
    errors.dietaryPreferences = 'Select at least one dietary requirement option.'
  }

  const minQty = Number(form.minQuantity)
  const prefQty = Number(form.preferredQuantity)

  if (!form.minQuantity || Number.isNaN(minQty) || minQty <= 0) {
    errors.minQuantity = 'Minimum quantity must be greater than 0.'
  }

  if (!form.preferredQuantity || Number.isNaN(prefQty) || prefQty <= 0) {
    errors.preferredQuantity = 'Preferred quantity must be greater than 0.'
  } else if (!Number.isNaN(minQty) && prefQty < minQty) {
    errors.preferredQuantity =
      'Preferred quantity must be at least equal to the minimum quantity.'
  }

  if (!form.quantityUnit) {
    errors.quantityUnit = 'Please select a quantity unit.'
  }

  if (!form.maxDistanceKm) {
    errors.maxDistanceKm = 'Please choose a maximum preferred distance.'
  }

  if (!form.preferredPickupTime.trim()) {
    errors.preferredPickupTime = 'Please specify a preferred pickup time window.'
  }

  if (!form.transportationCapability) {
    errors.transportationCapability =
      'Please choose your organization’s transportation capability.'
  }

  return errors
}
