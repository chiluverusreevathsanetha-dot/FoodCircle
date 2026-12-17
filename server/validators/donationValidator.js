const mongoose = require('mongoose')
const {
  DONATION_CATEGORIES,
  QUANTITY_UNITS,
  FOOD_TYPES,
  TRANSPORTATION_PREFERENCES,
  DONATION_STATUSES,
} = require('../models/Donation')
const ApiError = require('../utils/ApiError')

const OBJECT_ID_PATTERN = /^[a-fA-F0-9]{24}$/
const CATEGORY_SET = new Set(DONATION_CATEGORIES)
const UNIT_SET = new Set(QUANTITY_UNITS)
const FOOD_TYPE_SET = new Set(FOOD_TYPES)
const TRANSPORTATION_SET = new Set(TRANSPORTATION_PREFERENCES)
const STATUS_SET = new Set(DONATION_STATUSES)
const ACTION_SET = new Set(['draft', 'publish'])

function parseValidDate(value) {
  if (value === undefined || value === null || value === '') return null
  const parsed = value instanceof Date ? new Date(value.getTime()) : new Date(value)
  return Number.isFinite(parsed.getTime()) ? parsed : null
}

function validateHttpUrlList(value, fieldName, maxItems, maxLength) {
  if (value === undefined) return { valid: true, value: [] }
  if (!Array.isArray(value)) {
    return { valid: false, message: `${fieldName} must be an array of URLs.` }
  }
  if (value.length > maxItems) {
    return {
      valid: false,
      message: `${fieldName} cannot contain more than ${maxItems} items.`,
    }
  }

  const normalized = []
  for (const item of value) {
    if (typeof item !== 'string' || !item.trim()) {
      return {
        valid: false,
        message: `Each entry in ${fieldName} must be a non-empty http(s) URL.`,
      }
    }
    const trimmed = item.trim()
    if (trimmed.length > maxLength) {
      return {
        valid: false,
        message: `Each URL in ${fieldName} cannot exceed ${maxLength} characters.`,
      }
    }
    let parsed
    try {
      parsed = new URL(trimmed)
    } catch {
      return {
        valid: false,
        message: `Each entry in ${fieldName} must be a valid http(s) URL.`,
      }
    }
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return {
        valid: false,
        message: `Only http(s) URLs are supported for ${fieldName}.`,
      }
    }
    normalized.push(trimmed)
  }

  return { valid: true, value: normalized }
}

function validateGeoLocation(location) {
  if (location === undefined) return { valid: true, value: undefined }
  if (!location || typeof location !== 'object' || Array.isArray(location)) {
    return {
      valid: false,
      message: 'Location must be a GeoJSON Point object.',
    }
  }

  if (location.type !== 'Point') {
    return {
      valid: false,
      message: 'Location type must be Point.',
    }
  }

  if (!Array.isArray(location.coordinates) || location.coordinates.length !== 2) {
    return {
      valid: false,
      message: 'Location coordinates must be a [longitude, latitude] array.',
    }
  }

  const [lng, lat] = location.coordinates
  if (
    typeof lng !== 'number' ||
    typeof lat !== 'number' ||
    !Number.isFinite(lng) ||
    !Number.isFinite(lat) ||
    lng < -180 ||
    lng > 180 ||
    lat < -90 ||
    lat > 90
  ) {
    return {
      valid: false,
      message:
        'Coordinates must contain valid finite numbers: longitude (-180 to 180) and latitude (-90 to 90).',
    }
  }

  return {
    valid: true,
    value: {
      type: 'Point',
      coordinates: [lng, lat],
    },
  }
}

/**
 * Validates and normalizes a create-donation payload, ignoring any client-supplied
 * donor ID, reservedQuantity, remainingQuantity, or status fields.
 */
function validateCreateDonationPayload(body) {
  const payload = body && typeof body === 'object' ? body : {}
  const errors = []

  const rawAction =
    payload.action !== undefined ? payload.action : 'publish'
  const cleanAction =
    typeof rawAction === 'string' ? rawAction.trim().toLowerCase() : ''
  if (!ACTION_SET.has(cleanAction)) {
    errors.push({
      field: 'action',
      message: 'Action must be either draft or publish.',
    })
  }

  const cleanFoodName =
    typeof payload.foodName === 'string' ? payload.foodName.trim() : ''
  if (!cleanFoodName) {
    errors.push({ field: 'foodName', message: 'Food name is required.' })
  } else if (cleanFoodName.length < 2 || cleanFoodName.length > 150) {
    errors.push({
      field: 'foodName',
      message: 'Food name must be between 2 and 150 characters.',
    })
  }

  const cleanCategory =
    typeof payload.category === 'string' ? payload.category.trim().toLowerCase() : ''
  if (!cleanCategory) {
    errors.push({ field: 'category', message: 'Food category is required.' })
  } else if (!CATEGORY_SET.has(cleanCategory)) {
    errors.push({
      field: 'category',
      message: `Category must be one of: ${DONATION_CATEGORIES.join(', ')}.`,
    })
  }

  let cleanDescription = ''
  if (payload.description !== undefined && payload.description !== null) {
    if (typeof payload.description !== 'string') {
      errors.push({
        field: 'description',
        message: 'Description must be a text value.',
      })
    } else {
      cleanDescription = payload.description.trim()
      if (cleanDescription.length > 1500) {
        errors.push({
          field: 'description',
          message: 'Description cannot exceed 1500 characters.',
        })
      }
    }
  }

  const rawQuantity = payload.quantity
  const numericQuantity =
    typeof rawQuantity === 'number'
      ? rawQuantity
      : typeof rawQuantity === 'string' && rawQuantity.trim() !== ''
        ? Number(rawQuantity)
        : NaN
  if (!Number.isFinite(numericQuantity) || numericQuantity <= 0) {
    errors.push({
      field: 'quantity',
      message: 'Quantity must be a positive number greater than zero.',
    })
  }

  const cleanUnit =
    typeof payload.unit === 'string' ? payload.unit.trim().toLowerCase() : ''
  if (!cleanUnit) {
    errors.push({ field: 'unit', message: 'Quantity unit is required.' })
  } else if (!UNIT_SET.has(cleanUnit)) {
    errors.push({
      field: 'unit',
      message: `Unit must be one of: ${QUANTITY_UNITS.join(', ')}.`,
    })
  }

  const imagesCheck = validateHttpUrlList(payload.images, 'images', 10, 1000)
  if (!imagesCheck.valid) {
    errors.push({ field: 'images', message: imagesCheck.message })
  }

  const cleanFoodType =
    payload.foodType !== undefined && payload.foodType !== null
      ? typeof payload.foodType === 'string'
        ? payload.foodType.trim().toLowerCase()
        : ''
      : 'other'
  if (!FOOD_TYPE_SET.has(cleanFoodType)) {
    errors.push({
      field: 'foodType',
      message: `Food type must be one of: ${FOOD_TYPES.join(', ')}.`,
    })
  }

  let cleanIngredients = ''
  if (payload.ingredients !== undefined && payload.ingredients !== null) {
    if (typeof payload.ingredients !== 'string') {
      errors.push({
        field: 'ingredients',
        message: 'Ingredients must be a text value.',
      })
    } else {
      cleanIngredients = payload.ingredients.trim()
      if (cleanIngredients.length > 1000) {
        errors.push({
          field: 'ingredients',
          message: 'Ingredients cannot exceed 1000 characters.',
        })
      }
    }
  }

  let cleanAllergens = []
  if (payload.allergens !== undefined) {
    if (!Array.isArray(payload.allergens)) {
      errors.push({
        field: 'allergens',
        message: 'Allergens must be an array of text labels.',
      })
    } else if (payload.allergens.length > 20) {
      errors.push({
        field: 'allergens',
        message: 'You can specify up to 20 allergen labels.',
      })
    } else {
      for (const item of payload.allergens) {
        if (typeof item !== 'string' || !item.trim()) {
          errors.push({
            field: 'allergens',
            message: 'Each allergen label must be a non-empty string.',
          })
          break
        }
        const trimmed = item.trim()
        if (trimmed.length > 80) {
          errors.push({
            field: 'allergens',
            message: 'Each allergen label cannot exceed 80 characters.',
          })
          break
        }
        cleanAllergens.push(trimmed)
      }
    }
  }

  let cleanStorage = ''
  if (
    payload.storageInstructions !== undefined &&
    payload.storageInstructions !== null
  ) {
    if (typeof payload.storageInstructions !== 'string') {
      errors.push({
        field: 'storageInstructions',
        message: 'Storage instructions must be a text value.',
      })
    } else {
      cleanStorage = payload.storageInstructions.trim()
      if (cleanStorage.length > 500) {
        errors.push({
          field: 'storageInstructions',
          message: 'Storage instructions cannot exceed 500 characters.',
        })
      }
    }
  }

  let preparedAtDate
  if (payload.preparedAt !== undefined && payload.preparedAt !== null && payload.preparedAt !== '') {
    preparedAtDate = parseValidDate(payload.preparedAt)
    if (!preparedAtDate) {
      errors.push({
        field: 'preparedAt',
        message: 'Preparation time must be a valid date/time.',
      })
    }
  }

  const safetyDeadlineDate = parseValidDate(payload.safetyDeadline)
  if (!safetyDeadlineDate) {
    errors.push({
      field: 'safetyDeadline',
      message: 'A valid food safety deadline is required.',
    })
  }

  const cleanPickupAddress =
    typeof payload.pickupAddress === 'string' ? payload.pickupAddress.trim() : ''
  if (!cleanPickupAddress) {
    errors.push({
      field: 'pickupAddress',
      message: 'Pickup address is required.',
    })
  } else if (cleanPickupAddress.length < 5 || cleanPickupAddress.length > 300) {
    errors.push({
      field: 'pickupAddress',
      message: 'Pickup address must be between 5 and 300 characters.',
    })
  }

  const locationCheck = validateGeoLocation(payload.location)
  if (!locationCheck.valid) {
    errors.push({ field: 'location', message: locationCheck.message })
  }

  const pickupStartDate = parseValidDate(payload.pickupStartTime)
  if (!pickupStartDate) {
    errors.push({
      field: 'pickupStartTime',
      message: 'A valid pickup start time is required.',
    })
  }

  const pickupEndDate = parseValidDate(payload.pickupEndTime)
  if (!pickupEndDate) {
    errors.push({
      field: 'pickupEndTime',
      message: 'A valid pickup end time is required.',
    })
  }

  const cleanTransport =
    payload.transportationPreference !== undefined &&
    payload.transportationPreference !== null
      ? typeof payload.transportationPreference === 'string'
        ? payload.transportationPreference.trim().toLowerCase()
        : ''
      : 'receiver_collection'
  if (!TRANSPORTATION_SET.has(cleanTransport)) {
    errors.push({
      field: 'transportationPreference',
      message: `Transportation preference must be one of: ${TRANSPORTATION_PREFERENCES.join(', ')}.`,
    })
  }

  if (
    preparedAtDate &&
    safetyDeadlineDate &&
    safetyDeadlineDate.getTime() <= preparedAtDate.getTime()
  ) {
    errors.push({
      field: 'safetyDeadline',
      message: 'Food safety deadline must be later than preparation time.',
    })
  }

  if (
    pickupStartDate &&
    pickupEndDate &&
    pickupEndDate.getTime() <= pickupStartDate.getTime()
  ) {
    errors.push({
      field: 'pickupEndTime',
      message: 'Pickup end time must be after pickup start time.',
    })
  }

  if (
    pickupStartDate &&
    safetyDeadlineDate &&
    pickupStartDate.getTime() > safetyDeadlineDate.getTime()
  ) {
    errors.push({
      field: 'pickupStartTime',
      message: 'Pickup start time cannot be later than the food safety deadline.',
    })
  }

  if (
    pickupEndDate &&
    safetyDeadlineDate &&
    pickupEndDate.getTime() > safetyDeadlineDate.getTime()
  ) {
    errors.push({
      field: 'pickupEndTime',
      message: 'Pickup must finish before or at the food safety deadline.',
    })
  }

  const nowMs = Date.now()
  if (cleanAction === 'publish') {
    if (safetyDeadlineDate && safetyDeadlineDate.getTime() <= nowMs) {
      errors.push({
        field: 'safetyDeadline',
        message: 'Published donations must have a future food safety deadline.',
      })
    }
    if (pickupEndDate && pickupEndDate.getTime() <= nowMs) {
      errors.push({
        field: 'pickupEndTime',
        message: 'Published donations must have a pickup window ending in the future.',
      })
    }
  }

  if (errors.length > 0) {
    throw new ApiError(400, errors[0].message, errors)
  }

  return {
    action: cleanAction,
    data: {
      foodName: cleanFoodName,
      category: cleanCategory,
      description: cleanDescription,
      quantity: numericQuantity,
      unit: cleanUnit,
      images: imagesCheck.value,
      foodType: cleanFoodType,
      ingredients: cleanIngredients,
      allergens: cleanAllergens,
      storageInstructions: cleanStorage,
      ...(preparedAtDate ? { preparedAt: preparedAtDate } : {}),
      safetyDeadline: safetyDeadlineDate,
      pickupAddress: cleanPickupAddress,
      ...(locationCheck.value ? { location: locationCheck.value } : {}),
      pickupStartTime: pickupStartDate,
      pickupEndTime: pickupEndDate,
      transportationPreference: cleanTransport,
    },
  }
}

const DEFAULT_NEARBY_RADIUS_KM = 10
const MAX_NEARBY_RADIUS_KM = 100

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

function parsePaginationParams(query = {}) {
  const rawPage =
    query.page !== undefined ? parseStrictFiniteNumber(query.page) : 1
  const rawLimit =
    query.limit !== undefined ? parseStrictFiniteNumber(query.limit) : 10

  if (!Number.isInteger(rawPage) || rawPage < 1) {
    throw new ApiError(400, 'Page must be a positive integer.')
  }

  if (!Number.isInteger(rawLimit) || rawLimit < 1 || rawLimit > 50) {
    throw new ApiError(400, 'Limit must be an integer between 1 and 50.')
  }

  return { page: rawPage, limit: rawLimit }
}

function escapeRegex(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

function validateMyDonationsQuery(query = {}) {
  const { page, limit } = parsePaginationParams(query)

  let statusFilter = ''
  if (typeof query.status === 'string' && query.status.trim()) {
    statusFilter = query.status.trim().toLowerCase()
    if (!STATUS_SET.has(statusFilter)) {
      throw new ApiError(
        400,
        `Invalid status filter. Allowed values: ${DONATION_STATUSES.join(', ')}.`,
      )
    }
  }

  let categoryFilter = ''
  if (typeof query.category === 'string' && query.category.trim()) {
    categoryFilter = query.category.trim().toLowerCase()
    if (!CATEGORY_SET.has(categoryFilter)) {
      throw new ApiError(
        400,
        `Invalid category filter. Allowed values: ${DONATION_CATEGORIES.join(', ')}.`,
      )
    }
  }

  const search =
    typeof query.search === 'string' ? query.search.trim().slice(0, 120) : ''

  const sortOrder = query.sort === 'oldest' ? { createdAt: 1 } : { createdAt: -1 }

  return {
    page,
    limit,
    status: statusFilter,
    category: categoryFilter,
    search,
    sortOrder,
  }
}

/**
 * Validates partial or full updates for an editable donor donation, blocking client tampering
 * with donor ownership, reservedQuantity, remainingQuantity, or arbitrary status fields.
 */
function validateUpdateDonationPayload(body) {
  const payload = body && typeof body === 'object' ? body : {}

  const forbiddenFields = [
    'donor',
    'reservedQuantity',
    'remainingQuantity',
    'status',
    'cancelledAt',
    'expiredAt',
    'moderationStatus',
  ]
  const attemptedForbidden = forbiddenFields.filter((f) =>
    Object.prototype.hasOwnProperty.call(payload, f),
  )
  if (attemptedForbidden.length > 0) {
    throw new ApiError(
      400,
      `Protected donation fields cannot be modified directly: ${attemptedForbidden.join(', ')}.`,
    )
  }

  const errors = []
  const updates = {}
  let action

  if (payload.action !== undefined) {
    const cleanAction =
      typeof payload.action === 'string' ? payload.action.trim().toLowerCase() : ''
    if (!ACTION_SET.has(cleanAction)) {
      errors.push({
        field: 'action',
        message: 'Action must be either draft or publish.',
      })
    } else {
      action = cleanAction
    }
  }

  if (payload.foodName !== undefined) {
    const cleanFoodName =
      typeof payload.foodName === 'string' ? payload.foodName.trim() : ''
    if (!cleanFoodName || cleanFoodName.length < 2 || cleanFoodName.length > 150) {
      errors.push({
        field: 'foodName',
        message: 'Food name must be between 2 and 150 characters.',
      })
    } else {
      updates.foodName = cleanFoodName
    }
  }

  if (payload.category !== undefined) {
    const cleanCategory =
      typeof payload.category === 'string'
        ? payload.category.trim().toLowerCase()
        : ''
    if (!CATEGORY_SET.has(cleanCategory)) {
      errors.push({
        field: 'category',
        message: `Category must be one of: ${DONATION_CATEGORIES.join(', ')}.`,
      })
    } else {
      updates.category = cleanCategory
    }
  }

  if (payload.description !== undefined) {
    if (typeof payload.description !== 'string') {
      errors.push({
        field: 'description',
        message: 'Description must be a text value.',
      })
    } else {
      const cleanDescription = payload.description.trim()
      if (cleanDescription.length > 1500) {
        errors.push({
          field: 'description',
          message: 'Description cannot exceed 1500 characters.',
        })
      } else {
        updates.description = cleanDescription
      }
    }
  }

  if (payload.quantity !== undefined) {
    const numericQuantity = parseStrictFiniteNumber(payload.quantity)
    if (!Number.isFinite(numericQuantity) || numericQuantity <= 0) {
      errors.push({
        field: 'quantity',
        message: 'Quantity must be a positive number greater than zero.',
      })
    } else {
      updates.quantity = numericQuantity
    }
  }

  if (payload.unit !== undefined) {
    const cleanUnit =
      typeof payload.unit === 'string' ? payload.unit.trim().toLowerCase() : ''
    if (!UNIT_SET.has(cleanUnit)) {
      errors.push({
        field: 'unit',
        message: `Unit must be one of: ${QUANTITY_UNITS.join(', ')}.`,
      })
    } else {
      updates.unit = cleanUnit
    }
  }

  if (payload.images !== undefined) {
    const imagesCheck = validateHttpUrlList(payload.images, 'images', 10, 1000)
    if (!imagesCheck.valid) {
      errors.push({ field: 'images', message: imagesCheck.message })
    } else {
      updates.images = imagesCheck.value
    }
  }

  if (payload.foodType !== undefined) {
    const cleanFoodType =
      typeof payload.foodType === 'string'
        ? payload.foodType.trim().toLowerCase()
        : ''
    if (!FOOD_TYPE_SET.has(cleanFoodType)) {
      errors.push({
        field: 'foodType',
        message: `Food type must be one of: ${FOOD_TYPES.join(', ')}.`,
      })
    } else {
      updates.foodType = cleanFoodType
    }
  }

  if (payload.ingredients !== undefined) {
    if (payload.ingredients === null) {
      updates.ingredients = ''
    } else if (typeof payload.ingredients !== 'string') {
      errors.push({
        field: 'ingredients',
        message: 'Ingredients must be a text value.',
      })
    } else {
      const cleanIngredients = payload.ingredients.trim()
      if (cleanIngredients.length > 1000) {
        errors.push({
          field: 'ingredients',
          message: 'Ingredients cannot exceed 1000 characters.',
        })
      } else {
        updates.ingredients = cleanIngredients
      }
    }
  }

  if (payload.allergens !== undefined) {
    if (!Array.isArray(payload.allergens)) {
      errors.push({
        field: 'allergens',
        message: 'Allergens must be an array of text labels.',
      })
    } else if (payload.allergens.length > 20) {
      errors.push({
        field: 'allergens',
        message: 'You can specify up to 20 allergen labels.',
      })
    } else {
      const cleanAllergens = []
      for (const item of payload.allergens) {
        if (typeof item !== 'string' || !item.trim()) {
          errors.push({
            field: 'allergens',
            message: 'Each allergen label must be a non-empty string.',
          })
          break
        }
        const trimmed = item.trim()
        if (trimmed.length > 80) {
          errors.push({
            field: 'allergens',
            message: 'Each allergen label cannot exceed 80 characters.',
          })
          break
        }
        cleanAllergens.push(trimmed)
      }
      updates.allergens = cleanAllergens
    }
  }

  if (payload.storageInstructions !== undefined) {
    if (payload.storageInstructions === null) {
      updates.storageInstructions = ''
    } else if (typeof payload.storageInstructions !== 'string') {
      errors.push({
        field: 'storageInstructions',
        message: 'Storage instructions must be a text value.',
      })
    } else {
      const cleanStorage = payload.storageInstructions.trim()
      if (cleanStorage.length > 500) {
        errors.push({
          field: 'storageInstructions',
          message: 'Storage instructions cannot exceed 500 characters.',
        })
      } else {
        updates.storageInstructions = cleanStorage
      }
    }
  }

  if (payload.preparedAt !== undefined) {
    if (payload.preparedAt === null || payload.preparedAt === '') {
      updates.preparedAt = undefined
    } else {
      const parsed = parseValidDate(payload.preparedAt)
      if (!parsed) {
        errors.push({
          field: 'preparedAt',
          message: 'Preparation time must be a valid date/time.',
        })
      } else {
        updates.preparedAt = parsed
      }
    }
  }

  if (payload.safetyDeadline !== undefined) {
    const parsed = parseValidDate(payload.safetyDeadline)
    if (!parsed) {
      errors.push({
        field: 'safetyDeadline',
        message: 'A valid food safety deadline is required.',
      })
    } else {
      updates.safetyDeadline = parsed
    }
  }

  if (payload.pickupAddress !== undefined) {
    const cleanAddr =
      typeof payload.pickupAddress === 'string'
        ? payload.pickupAddress.trim()
        : ''
    if (cleanAddr.length < 5 || cleanAddr.length > 300) {
      errors.push({
        field: 'pickupAddress',
        message: 'Pickup address must be between 5 and 300 characters.',
      })
    } else {
      updates.pickupAddress = cleanAddr
    }
  }

  if (payload.location !== undefined) {
    const locCheck = validateGeoLocation(payload.location)
    if (!locCheck.valid) {
      errors.push({ field: 'location', message: locCheck.message })
    } else {
      updates.location = locCheck.value
    }
  }

  if (payload.pickupStartTime !== undefined) {
    const parsed = parseValidDate(payload.pickupStartTime)
    if (!parsed) {
      errors.push({
        field: 'pickupStartTime',
        message: 'A valid pickup start time is required.',
      })
    } else {
      updates.pickupStartTime = parsed
    }
  }

  if (payload.pickupEndTime !== undefined) {
    const parsed = parseValidDate(payload.pickupEndTime)
    if (!parsed) {
      errors.push({
        field: 'pickupEndTime',
        message: 'A valid pickup end time is required.',
      })
    } else {
      updates.pickupEndTime = parsed
    }
  }

  if (payload.transportationPreference !== undefined) {
    const cleanTransport =
      typeof payload.transportationPreference === 'string'
        ? payload.transportationPreference.trim().toLowerCase()
        : ''
    if (!TRANSPORTATION_SET.has(cleanTransport)) {
      errors.push({
        field: 'transportationPreference',
        message: `Transportation preference must be one of: ${TRANSPORTATION_PREFERENCES.join(', ')}.`,
      })
    } else {
      updates.transportationPreference = cleanTransport
    }
  }

  if (errors.length === 0 && action === undefined && Object.keys(updates).length === 0) {
    errors.push({
      field: 'body',
      message: 'Provide at least one editable donation field to update.',
    })
  }

  if (errors.length > 0) {
    throw new ApiError(400, errors[0].message, errors)
  }

  return { action, updates }
}

/**
 * Validates receiver coordinates, optional search radius, category/foodType filters,
 * and pagination options for nearby donation discovery.
 */
function validateNearbyDonationsQuery(query = {}) {
  const errors = []

  const latitude = parseStrictFiniteNumber(query.latitude)
  if (!Number.isFinite(latitude) || latitude < -90 || latitude > 90) {
    errors.push({
      field: 'latitude',
      message: 'Valid latitude between -90 and 90 is required.',
    })
  }

  const longitude = parseStrictFiniteNumber(query.longitude)
  if (!Number.isFinite(longitude) || longitude < -180 || longitude > 180) {
    errors.push({
      field: 'longitude',
      message: 'Valid longitude between -180 and 180 is required.',
    })
  }

  let radiusKm = DEFAULT_NEARBY_RADIUS_KM
  if (query.radiusKm !== undefined) {
    radiusKm = parseStrictFiniteNumber(query.radiusKm)
    if (
      !Number.isFinite(radiusKm) ||
      radiusKm <= 0 ||
      radiusKm > MAX_NEARBY_RADIUS_KM
    ) {
      errors.push({
        field: 'radiusKm',
        message: `Radius must be greater than 0 and at most ${MAX_NEARBY_RADIUS_KM} km.`,
      })
    }
  }

  let category = ''
  if (query.category !== undefined) {
    category =
      typeof query.category === 'string'
        ? query.category.trim().toLowerCase()
        : '__invalid__'
    if (category && !CATEGORY_SET.has(category)) {
      errors.push({
        field: 'category',
        message: `Category must be one of: ${DONATION_CATEGORIES.join(', ')}.`,
      })
    }
  }

  let foodType = ''
  if (query.foodType !== undefined) {
    foodType =
      typeof query.foodType === 'string'
        ? query.foodType.trim().toLowerCase()
        : '__invalid__'
    if (foodType && !FOOD_TYPE_SET.has(foodType)) {
      errors.push({
        field: 'foodType',
        message: `Food type must be one of: ${FOOD_TYPES.join(', ')}.`,
      })
    }
  }

  if (errors.length > 0) {
    throw new ApiError(400, errors[0].message, errors)
  }

  const { page, limit } = parsePaginationParams(query)

  return {
    latitude,
    longitude,
    radiusKm,
    category,
    foodType,
    page,
    limit,
  }
}

function validateDonationObjectId(id) {
  if (
    typeof id !== 'string' ||
    !OBJECT_ID_PATTERN.test(id) ||
    !mongoose.Types.ObjectId.isValid(id)
  ) {
    throw new ApiError(400, 'Invalid donation ID format.')
  }
}

function validateCancelDonationPayload(body) {
  const payload = body && typeof body === 'object' ? body : {}
  const rawReason =
    payload.reason !== undefined ? payload.reason : payload.cancellationReason

  if (rawReason === undefined || rawReason === null) {
    return { cancellationReason: '' }
  }

  if (typeof rawReason !== 'string') {
    throw new ApiError(400, 'Cancellation reason must be a text value.', [
      {
        field: 'reason',
        message: 'Cancellation reason must be a text value.',
      },
    ])
  }

  const cleanReason = rawReason.trim()
  if (cleanReason.length > 500) {
    throw new ApiError(
      400,
      'Cancellation reason cannot exceed 500 characters.',
      [
        {
          field: 'reason',
          message: 'Cancellation reason cannot exceed 500 characters.',
        },
      ],
    )
  }

  return { cancellationReason: cleanReason }
}

module.exports = {
  validateCreateDonationPayload,
  validateUpdateDonationPayload,
  validateMyDonationsQuery,
  validateNearbyDonationsQuery,
  validateDonationObjectId,
  validateCancelDonationPayload,
  parseStrictFiniteNumber,
  parsePaginationParams,
  DEFAULT_NEARBY_RADIUS_KM,
  MAX_NEARBY_RADIUS_KM,
}
