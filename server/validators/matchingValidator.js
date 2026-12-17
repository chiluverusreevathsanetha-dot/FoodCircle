const {
  validateDonationObjectId,
  parseStrictFiniteNumber,
  parsePaginationParams,
} = require('./donationValidator')
const ApiError = require('../utils/ApiError')

/**
 * Validates optional coordinate overrides and pagination for GET /api/v1/matching/nearby.
 */
function validateMatchingNearbyQuery(query = {}) {
  const { page, limit } = parsePaginationParams(query)

  const hasLat = query.latitude !== undefined
  const hasLng = query.longitude !== undefined

  if (hasLat !== hasLng) {
    throw new ApiError(
      400,
      'Provide both latitude and longitude together when overriding location.',
    )
  }

  let coordinatesOverride = null
  if (hasLat && hasLng) {
    const latitude = parseStrictFiniteNumber(query.latitude)
    const longitude = parseStrictFiniteNumber(query.longitude)

    if (
      !Number.isFinite(latitude) ||
      latitude < -90 ||
      latitude > 90 ||
      !Number.isFinite(longitude) ||
      longitude < -180 ||
      longitude > 180
    ) {
      throw new ApiError(
        400,
        'Coordinates must be valid finite numbers: latitude (-90 to 90) and longitude (-180 to 180).',
      )
    }

    coordinatesOverride = [longitude, latitude]
  }

  return {
    page,
    limit,
    coordinatesOverride,
  }
}

/**
 * Validates :donationId parameter and optional pagination for GET /api/v1/matching/donations/:donationId/receivers.
 */
function validateMatchingDonationParams(params = {}, query = {}) {
  validateDonationObjectId(params.donationId)
  const { page, limit } = parsePaginationParams(query)
  return {
    donationId: params.donationId,
    page,
    limit,
  }
}

module.exports = {
  validateMatchingNearbyQuery,
  validateMatchingDonationParams,
}
