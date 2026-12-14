const EARTH_RADIUS_KM = 6371

function toRadians(degrees) {
  return (degrees * Math.PI) / 180
}

/**
 * Computes straight-line Haversine distance (km) between two { lat, lng } points.
 */
export function calculateHaversineKm(origin, target) {
  if (
    typeof origin?.lat !== 'number' ||
    typeof origin?.lng !== 'number' ||
    typeof target?.lat !== 'number' ||
    typeof target?.lng !== 'number'
  ) {
    return null
  }

  const dLat = toRadians(target.lat - origin.lat)
  const dLng = toRadians(target.lng - origin.lng)
  const lat1 = toRadians(origin.lat)
  const lat2 = toRadians(target.lat)

  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))

  return Math.round(EARTH_RADIUS_KM * c * 10) / 10
}

/**
 * Sorts donations in ascending order of distance (nearest first, farthest last).
 * Uses actual receiver/donor coordinates when available, falling back to demo distanceKm.
 */
export function sortDonationsByDistance(donations, receiverCoords = null) {
  return donations
    .map((item) => {
      const computedKm = receiverCoords
        ? calculateHaversineKm(receiverCoords, item.coordinates)
        : null
      return {
        ...item,
        resolvedDistanceKm:
          computedKm !== null ? computedKm : item.distanceKm ?? Infinity,
      }
    })
    .sort((a, b) => a.resolvedDistanceKm - b.resolvedDistanceKm)
}
