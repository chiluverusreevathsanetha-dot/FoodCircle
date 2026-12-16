const {
  PREFERRED_CATEGORIES,
  DIETARY_PREFERENCES,
  QUANTITY_UNITS,
  MAX_REQUIREMENT_DISTANCE_KM,
} = require('../models/FoodRequirement')
const ApiError = require('../utils/ApiError')

const CATEGORY_SET = new Set(PREFERRED_CATEGORIES)
const DIETARY_SET = new Set(DIETARY_PREFERENCES)
const UNIT_SET = new Set(QUANTITY_UNITS)

function parseStrictFiniteNumber(value) {
  if (typeof value === 'number') {
    return Number.isFinite(value) ? value : NaN
  }
  if (typeof value === 'string' && value.trim() !== '') {
    const parsed = Number(value.trim())
    return Number.isFinite(parsed) ? parsed : NaN
  }
  return NaN
}

function normalizeNormalizedEnumArray(value, fieldName, allowedSet, allowedList) {
  if (!Array.isArray(value)) {
    return { valid: false, message: `${fieldName} must be an array.` }
  }

  const seen = new Set()
  for (const item of value) {
    if (typeof item !== 'string' || !item.trim()) {
      return {
        valid: false,
        message: `Each entry in ${fieldName} must be a non-empty string.`,
      }
    }
    const clean = item.trim().toLowerCase()
    if (!allowedSet.has(clean)) {
      return {
        valid: false,
        message: `Invalid ${fieldName} value "${item}". Allowed: ${allowedList.join(', ')}.`,
      }
    }
    seen.add(clean)
  }

  return { valid: true, value: Array.from(seen) }
}

function normalizeStringArray(
  value,
  fieldName,
  { lowercase = false, maxItems = 20, maxLength = 80 } = {},
) {
  if (!Array.isArray(value)) {
    return { valid: false, message: `${fieldName} must be an array of text values.` }
  }
  if (value.length > maxItems) {
    return {
      valid: false,
      message: `${fieldName} cannot exceed ${maxItems} entries.`,
    }
  }

  const seen = new Set()
  for (const item of value) {
    if (typeof item !== 'string' || !item.trim()) {
      return {
        valid: false,
        message: `Each entry in ${fieldName} must be a non-empty string.`,
      }
    }
    const clean = lowercase ? item.trim().toLowerCase() : item.trim()
    if (clean.length > maxLength) {
      return {
        valid: false,
        message: `Each entry in ${fieldName} cannot exceed ${maxLength} characters.`,
      }
    }
    seen.add(clean)
  }

  return { valid: true, value: Array.from(seen) }
}

/**
 * Validates and normalizes food requirement fields for creation (POST /api/v1/requirements)
 * or partial updates (PATCH /api/v1/requirements/me).
 */
function validateFoodRequirementPayload(body, { isUpdate = false } = {}) {
  const payload = body && typeof body === 'object' ? body : {}

  if (
    isUpdate &&
    (Object.prototype.hasOwnProperty.call(payload, 'receiver') ||
      Object.prototype.hasOwnProperty.call(payload, 'receiverId'))
  ) {
    throw new ApiError(403, 'Receiver ownership cannot be modified.')
  }

  const errors = []
  const cleaned = {}

  if (!isUpdate || Object.prototype.hasOwnProperty.call(payload, 'preferredCategories')) {
    const rawCats =
      payload.preferredCategories !== undefined ? payload.preferredCategories : []
    const check = normalizeNormalizedEnumArray(
      rawCats,
      'preferredCategories',
      CATEGORY_SET,
      PREFERRED_CATEGORIES,
    )
    if (!check.valid) {
      errors.push({ field: 'preferredCategories', message: check.message })
    } else {
      cleaned.preferredCategories = check.value
    }
  }

  if (!isUpdate || Object.prototype.hasOwnProperty.call(payload, 'dietaryPreferences')) {
    const rawDietary =
      payload.dietaryPreferences !== undefined ? payload.dietaryPreferences : []
    const check = normalizeNormalizedEnumArray(
      rawDietary,
      'dietaryPreferences',
      DIETARY_SET,
      DIETARY_PREFERENCES,
    )
    if (!check.valid) {
      errors.push({ field: 'dietaryPreferences', message: check.message })
    } else {
      cleaned.dietaryPreferences = check.value
    }
  }

  if (!isUpdate || Object.prototype.hasOwnProperty.call(payload, 'excludedAllergens')) {
    const rawAllergens =
      payload.excludedAllergens !== undefined ? payload.excludedAllergens : []
    const check = normalizeStringArray(rawAllergens, 'excludedAllergens', {
      lowercase: true,
      maxItems: 20,
      maxLength: 80,
    })
    if (!check.valid) {
      errors.push({ field: 'excludedAllergens', message: check.message })
    } else {
      cleaned.excludedAllergens = check.value
    }
  }

  if (!isUpdate || Object.prototype.hasOwnProperty.call(payload, 'additionalNotes')) {
    if (payload.additionalNotes !== undefined && payload.additionalNotes !== null) {
      if (typeof payload.additionalNotes !== 'string') {
        errors.push({
          field: 'additionalNotes',
          message: 'Additional notes must be a text value.',
        })
      } else {
        const cleanNotes = payload.additionalNotes.trim()
        if (cleanNotes.length > 1000) {
          errors.push({
            field: 'additionalNotes',
            message: 'Additional notes cannot exceed 1000 characters.',
          })
        } else {
          cleaned.additionalNotes = cleanNotes
        }
      }
    } else if (!isUpdate) {
      cleaned.additionalNotes = ''
    }
  }

  if (!isUpdate || Object.prototype.hasOwnProperty.call(payload, 'expectedQuantity')) {
    const qty = parseStrictFiniteNumber(payload.expectedQuantity)
    if (!Number.isFinite(qty) || qty <= 0) {
      errors.push({
        field: 'expectedQuantity',
        message: 'Expected quantity must be a positive number greater than zero.',
      })
    } else {
      cleaned.expectedQuantity = qty
    }
  }

  if (!isUpdate || Object.prototype.hasOwnProperty.call(payload, 'quantityUnit')) {
    const unit =
      typeof payload.quantityUnit === 'string'
        ? payload.quantityUnit.trim().toLowerCase()
        : ''
    if (!unit || !UNIT_SET.has(unit)) {
      errors.push({
        field: 'quantityUnit',
        message: `Quantity unit must be one of: ${QUANTITY_UNITS.join(', ')}.`,
      })
    } else {
      cleaned.quantityUnit = unit
    }
  }

  if (!isUpdate || Object.prototype.hasOwnProperty.call(payload, 'beneficiaryCount')) {
    const count = parseStrictFiniteNumber(payload.beneficiaryCount)
    if (!Number.isInteger(count) || count < 1) {
      errors.push({
        field: 'beneficiaryCount',
        message: 'Beneficiary count must be a positive integer of at least 1.',
      })
    } else {
      cleaned.beneficiaryCount = count
    }
  }

  if (!isUpdate || Object.prototype.hasOwnProperty.call(payload, 'maxDistanceKm')) {
    const maxDist = parseStrictFiniteNumber(payload.maxDistanceKm)
    if (
      !Number.isFinite(maxDist) ||
      maxDist <= 0 ||
      maxDist > MAX_REQUIREMENT_DISTANCE_KM
    ) {
      errors.push({
        field: 'maxDistanceKm',
        message: `Maximum distance must be greater than 0 and at most ${MAX_REQUIREMENT_DISTANCE_KM} km.`,
      })
    } else {
      cleaned.maxDistanceKm = maxDist
    }
  }

  if (!isUpdate || Object.prototype.hasOwnProperty.call(payload, 'preferredPickupTimes')) {
    const rawSlots =
      payload.preferredPickupTimes !== undefined ? payload.preferredPickupTimes : []
    const check = normalizeStringArray(rawSlots, 'preferredPickupTimes', {
      lowercase: false,
      maxItems: 10,
      maxLength: 100,
    })
    if (!check.valid) {
      errors.push({ field: 'preferredPickupTimes', message: check.message })
    } else {
      cleaned.preferredPickupTimes = check.value
    }
  }

  if (!isUpdate || Object.prototype.hasOwnProperty.call(payload, 'canCollectFood')) {
    if (payload.canCollectFood !== undefined) {
      if (typeof payload.canCollectFood !== 'boolean') {
        errors.push({
          field: 'canCollectFood',
          message: 'canCollectFood must be a boolean value.',
        })
      } else {
        cleaned.canCollectFood = payload.canCollectFood
      }
    } else if (!isUpdate) {
      cleaned.canCollectFood = false
    }
  }

  if (!isUpdate || Object.prototype.hasOwnProperty.call(payload, 'needsDelivery')) {
    if (payload.needsDelivery !== undefined) {
      if (typeof payload.needsDelivery !== 'boolean') {
        errors.push({
          field: 'needsDelivery',
          message: 'needsDelivery must be a boolean value.',
        })
      } else {
        cleaned.needsDelivery = payload.needsDelivery
      }
    } else if (!isUpdate) {
      cleaned.needsDelivery = false
    }
  }

  if (
    !isUpdate &&
    cleaned.canCollectFood === false &&
    cleaned.needsDelivery === false
  ) {
    errors.push({
      field: 'canCollectFood',
      message:
        'Please enable at least one transportation arrangement (canCollectFood or needsDelivery).',
    })
  }

  if (isUpdate && Object.keys(cleaned).length === 0 && errors.length === 0) {
    errors.push({
      field: 'body',
      message: 'Provide at least one valid food requirement field to update.',
    })
  }

  if (errors.length > 0) {
    throw new ApiError(400, errors[0].message, errors)
  }

  return cleaned
}

module.exports = {
  validateFoodRequirementPayload,
}
