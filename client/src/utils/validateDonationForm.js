/**
 * Validates donor food donation form fields, quantities, coordinates, and safety deadlines
 * consistently with FoodCircle backend validation rules.
 */
export function validateDonationForm(form, { mode = 'publish' } = {}) {
  const errors = {}

  const cleanName = form.foodName.trim()
  if (!cleanName) {
    errors.foodName = 'Please enter a food name.'
  } else if (cleanName.length < 2 || cleanName.length > 150) {
    errors.foodName = 'Food name must be between 2 and 150 characters.'
  }

  if (!form.foodCategory) {
    errors.foodCategory = 'Please select a food category.'
  }

  const cleanDesc = form.foodDescription.trim()
  if (!cleanDesc) {
    errors.foodDescription = 'Please provide a short description of the food.'
  } else if (cleanDesc.length > 1500) {
    errors.foodDescription = 'Description cannot exceed 1500 characters.'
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
  } else if (form.storageConditions.length > 500) {
    errors.storageConditions = 'Storage conditions cannot exceed 500 characters.'
  }

  if (!form.dietaryType) {
    errors.dietaryType = 'Please select dietary classification.'
  }

  const cleanAddress = form.pickupLocation.trim()
  if (!cleanAddress) {
    errors.pickupLocation = 'Please enter a pickup address.'
  } else if (cleanAddress.length < 5 || cleanAddress.length > 300) {
    errors.pickupLocation = 'Pickup address must be between 5 and 300 characters.'
  }

  if (form.latitude || form.longitude) {
    const lat = Number(form.latitude)
    const lng = Number(form.longitude)
    if (
      !form.latitude ||
      !form.longitude ||
      !Number.isFinite(lat) ||
      !Number.isFinite(lng) ||
      lat < -90 ||
      lat > 90 ||
      lng < -180 ||
      lng > 180
    ) {
      errors.coordinates =
        'Provide both valid latitude (-90 to 90) and longitude (-180 to 180), or leave both blank.'
    }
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

  const prepMs = form.preparationDateTime
    ? new Date(form.preparationDateTime).getTime()
    : NaN
  const startMs = form.availableFrom ? new Date(form.availableFrom).getTime() : NaN
  const endMs = form.availableUntil ? new Date(form.availableUntil).getTime() : NaN
  const safetyMs = form.foodSafetyDeadline
    ? new Date(form.foodSafetyDeadline).getTime()
    : NaN
  const consumptionMs = form.safeConsumptionDeadline
    ? new Date(form.safeConsumptionDeadline).getTime()
    : NaN

  if (Number.isFinite(prepMs) && Number.isFinite(startMs) && startMs < prepMs) {
    errors.availableFrom =
      'Pickup start time cannot be earlier than preparation time.'
  }

  if (Number.isFinite(startMs) && Number.isFinite(endMs) && endMs <= startMs) {
    errors.availableUntil =
      'Available Until must be later than Available From.'
  }

  if (Number.isFinite(prepMs) && Number.isFinite(safetyMs) && safetyMs <= prepMs) {
    errors.foodSafetyDeadline =
      'Food safety deadline must be later than preparation time.'
  }

  if (
    Number.isFinite(safetyMs) &&
    Number.isFinite(consumptionMs) &&
    safetyMs > consumptionMs
  ) {
    errors.foodSafetyDeadline =
      'Food safety deadline cannot be later than the actual safe-consumption deadline.'
  }

  if (
    Number.isFinite(startMs) &&
    Number.isFinite(safetyMs) &&
    startMs > safetyMs
  ) {
    errors.availableFrom =
      'Pickup start time cannot be later than the food safety deadline.'
  }

  if (Number.isFinite(endMs) && Number.isFinite(safetyMs) && endMs > safetyMs) {
    errors.availableUntil =
      'Pickup window cannot extend past the food safety deadline.'
  }

  if (mode === 'publish') {
    const nowMs = Date.now()
    if (Number.isFinite(safetyMs) && safetyMs <= nowMs) {
      errors.foodSafetyDeadline =
        'Published donations must have a future food safety deadline.'
    }
    if (Number.isFinite(endMs) && endMs <= nowMs) {
      errors.availableUntil =
        'Published donations must have a pickup window ending in the future.'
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
