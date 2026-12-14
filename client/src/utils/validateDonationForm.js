/**
 * Validates donor food donation form fields, quantities, and safety deadlines.
 */
export function validateDonationForm(form) {
  const errors = {}

  if (!form.foodName.trim()) {
    errors.foodName = 'Please enter a food name.'
  }

  if (!form.foodCategory) {
    errors.foodCategory = 'Please select a food category.'
  }

  if (!form.foodDescription.trim()) {
    errors.foodDescription = 'Please provide a short description of the food.'
  }

  const parsedQty = Number(form.quantity)
  if (!form.quantity || Number.isNaN(parsedQty) || parsedQty <= 0) {
    errors.quantity = 'Enter a valid quantity greater than 0.'
  }

  if (!form.quantityUnit) {
    errors.quantityUnit = 'Please select a quantity unit.'
  }

  if (!form.preparationDateTime) {
    errors.preparationDateTime = 'Please enter when the food was prepared.'
  }

  if (!form.storageConditions) {
    errors.storageConditions = 'Please specify food storage conditions.'
  }

  if (!form.dietaryType) {
    errors.dietaryType = 'Please select Vegetarian or Non-Vegetarian.'
  }

  if (!form.pickupLocation.trim()) {
    errors.pickupLocation = 'Please enter a pickup location.'
  }

  if (!form.availableFrom) {
    errors.availableFrom = 'Please choose when pickup starts.'
  }

  if (!form.availableUntil) {
    errors.availableUntil = 'Please choose when pickup ends.'
  }

  if (!form.safeConsumptionDeadline) {
    errors.safeConsumptionDeadline =
      'Please enter the actual safe-consumption deadline.'
  }

  if (!form.foodSafetyDeadline) {
    errors.foodSafetyDeadline = 'Please enter the food safety deadline.'
  }

  if (form.preparationDateTime && form.availableFrom) {
    if (new Date(form.availableFrom) < new Date(form.preparationDateTime)) {
      errors.availableFrom =
        'Pickup start time cannot be earlier than preparation time.'
    }
  }

  if (form.availableFrom && form.availableUntil) {
    if (new Date(form.availableUntil) <= new Date(form.availableFrom)) {
      errors.availableUntil =
        'Available Until must be later than Available From.'
    }
  }

  if (form.preparationDateTime && form.foodSafetyDeadline) {
    if (new Date(form.preparationDateTime) > new Date(form.foodSafetyDeadline)) {
      errors.foodSafetyDeadline =
        'Food safety deadline cannot be earlier than preparation time.'
    }
  }

  // Enforce: food safety deadline must never be later than actual safe-consumption deadline
  if (form.foodSafetyDeadline && form.safeConsumptionDeadline) {
    if (
      new Date(form.foodSafetyDeadline) >
      new Date(form.safeConsumptionDeadline)
    ) {
      errors.foodSafetyDeadline =
        'Food safety deadline cannot be later than the actual safe-consumption deadline.'
    }
  }

  if (form.foodSafetyDeadline && new Date(form.foodSafetyDeadline) <= new Date()) {
    errors.foodSafetyDeadline =
      'Food safety deadline must be in the future.'
  }

  if (form.availableUntil && form.foodSafetyDeadline) {
    if (new Date(form.availableUntil) > new Date(form.foodSafetyDeadline)) {
      errors.availableUntil =
        'Pickup window cannot extend past the food safety deadline.'
    }
  }

  if (!form.transportationPreference) {
    errors.transportationPreference = 'Please select a transportation preference.'
  }

  return errors
}

export function formatDateTimeLabel(value) {
  if (!value) return 'Not specified'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return date.toLocaleString(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  })
}
