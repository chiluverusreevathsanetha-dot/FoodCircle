import { DEMO_DONOR_DONATIONS } from './donorDonationsData.js'
import { AVAILABLE_FOOD_DONATIONS } from './homeData.js'
import { ALL_DEMO_DONATION_RECORDS } from './receiverDonationsData.js'

const HOME_ID_TO_RECEIVER_ID = {
  'surplus-veg-meal-packs': 'find-501',
  'leftover-bread-pastries': 'find-502',
  'fresh-fruits-vegetables': 'find-503',
  'excess-prepared-meals': 'find-504',
}

function normalizeDonorRecord(item) {
  const isAvailable =
    item.status === 'Available' || item.status === 'Partially Reserved'

  return {
    id: item.id,
    foodName: item.foodName,
    category: item.category,
    description: item.description,
    ingredients:
      item.ingredients ||
      'Prepared with wholesome kitchen ingredients (demo sample summary).',
    allergens: item.allergens || 'Check with donor during pickup coordination.',
    storageConditions: item.storageConditions,
    dietaryType: item.dietaryType || 'Vegetarian',
    availableQuantity: item.availableQuantity,
    totalQuantity: item.totalQuantity,
    quantityUnit: item.quantityUnit,
    approximateLocation: item.pickupLocation,
    distanceKm: item.distanceKm ?? null,
    pickupAvailability: item.pickupTime,
    preparationDate: item.preparationDate || 'Listed same day (Demo)',
    safetyDeadline:
      item.status === 'Expired'
        ? `${item.pickupTime} (Safety window elapsed)`
        : 'Same-day food safety deadline applies (Demo)',
    donorName: item.donorName || 'Verified Community Donor (Demo)',
    donorType: item.donorType || 'Community Donor',
    transportationPreference: item.transportationPreference,
    availabilityStatus: item.status,
    unavailableReason:
      item.status === 'Expired'
        ? 'Food safety deadline has passed.'
        : item.status === 'Cancelled'
          ? 'This donation was cancelled by the donor before pickup.'
          : item.status === 'Completed'
            ? 'This food batch has already been handed over to a receiver.'
            : item.status === 'Fully Reserved'
              ? 'All available portions have been allocated to confirmed receivers.'
              : '',
    isSafeAndActive: isAvailable && item.availableQuantity > 0,
    image: item.image,
    alt: item.alt || item.foodName,
  }
}

/**
 * Resolves any public homepage, receiver discovery, or donor sample listing ID
 * into a unified donation details record without duplicating listing content.
 */
export function findDonationDetailById(donationId) {
  if (!donationId) return null

  const mappedReceiverId = HOME_ID_TO_RECEIVER_ID[donationId] || donationId
  const receiverMatch = ALL_DEMO_DONATION_RECORDS.find(
    (entry) => entry.id === mappedReceiverId,
  )

  if (receiverMatch) {
    const homeCard = AVAILABLE_FOOD_DONATIONS.find((h) => h.id === donationId)
    return {
      ...receiverMatch,
      foodName: homeCard ? homeCard.name : receiverMatch.foodName,
      donorName: homeCard ? homeCard.donor : receiverMatch.donorName,
      requestedSlug: donationId,
    }
  }

  const donorMatch = DEMO_DONOR_DONATIONS.find((entry) => entry.id === donationId)
  if (donorMatch) {
    return normalizeDonorRecord(donorMatch)
  }

  return null
}

/**
 * Sample IDs surfaced for quick verification of active, expired, and unavailable states.
 */
export const SAMPLE_DONATION_STATE_LINKS = [
  { id: 'find-501', label: 'Available Meal Packs' },
  { id: 'find-507', label: 'Expired Listing Sample' },
  { id: 'don-106', label: 'Cancelled / Unavailable Sample' },
]
