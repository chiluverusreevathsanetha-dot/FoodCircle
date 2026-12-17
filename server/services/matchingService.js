const Donation = require('../models/Donation')
const FoodRequirement = require('../models/FoodRequirement')
const Request = require('../models/Request')
const User = require('../models/User')
const ApiError = require('../utils/ApiError')
const {
  formatDonationResponse,
  buildApproximateLocationLabel,
} = require('./donationService')

/**
 * Documented, single-source-of-truth scoring weights (total = 100 points).
 * Eligibility filters always execute first and cannot be overridden by match scores.
 */
const MATCHING_WEIGHTS = Object.freeze({
  DIETARY_AND_ALLERGEN: 25, // 15 dietary compatibility + 10 allergen transparency
  CATEGORY: 20, // Preferred food category match
  DISTANCE: 20, // Proximity within receiver's maxDistanceKm
  QUANTITY_SUITABILITY: 15, // Fit between remainingQuantity and expectedQuantity
  PICKUP_TIME: 10, // Pickup window / transport overlap
  RECEIVER_PRIORITY: 10, // Fair distribution score reducing repeat-receiver domination
})

const RECENT_ACTIVITY_WINDOW_DAYS = 7
const REPEAT_ALLOCATION_PENALTY_PER_REQUEST = 2

const ALLERGEN_SYNONYMS = {
  nuts: ['nut', 'nuts', 'peanut', 'peanuts', 'almond', 'almonds', 'cashew', 'cashews', 'walnut', 'walnuts', 'pistachio', 'hazelnut'],
  peanuts: ['peanut', 'peanuts'],
  dairy: ['dairy', 'milk', 'cheese', 'butter', 'ghee', 'cream', 'paneer', 'yogurt', 'curd', 'whey'],
  gluten: ['gluten', 'wheat', 'barley', 'rye', 'bread', 'flour', 'maida'],
  soy: ['soy', 'soya', 'soybean', 'tofu'],
  eggs: ['egg', 'eggs'],
  seafood: ['seafood', 'fish', 'shrimp', 'prawn', 'prawns', 'crab', 'shellfish'],
}

const NAMED_PICKUP_WINDOWS = {
  morning: [6 * 60, 12 * 60],
  afternoon: [12 * 60, 17 * 60],
  evening: [17 * 60, 21 * 60],
  night: [21 * 60, 24 * 60],
}

function roundTwo(value) {
  return Math.round(value * 100) / 100
}

function escapeRegex(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

/**
 * Computes geodesic Haversine distance in kilometres between two [lng, lat] pairs.
 */
function calculateDistanceKm(coordsA, coordsB) {
  const [lng1, lat1] = coordsA
  const [lng2, lat2] = coordsB
  const toRad = (deg) => (deg * Math.PI) / 180
  const earthRadiusKm = 6371

  const dLat = toRad(lat2 - lat1)
  const dLng = toRad(lng2 - lng1)
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  return roundTwo(earthRadiusKm * c)
}

function hasValidCoordinates(locationObj) {
  const coords = locationObj?.coordinates
  return (
    locationObj?.type === 'Point' &&
    Array.isArray(coords) &&
    coords.length === 2 &&
    Number.isFinite(coords[0]) &&
    Number.isFinite(coords[1])
  )
}

function expandAllergenTerms(allergen) {
  const lower = String(allergen).trim().toLowerCase()
  const baseVariants = new Set([lower])
  if (lower.endsWith('s') && lower.length > 3) {
    baseVariants.add(lower.slice(0, -1))
  }
  if (ALLERGEN_SYNONYMS[lower]) {
    for (const term of ALLERGEN_SYNONYMS[lower]) {
      baseVariants.add(term)
    }
  }
  return Array.from(baseVariants)
}

/**
 * Evaluates allergen hard exclusions and allergen transparency without ever making false allergen-free claims.
 */
function evaluateAllergenSafety(donation, requirement) {
  const excluded = Array.isArray(requirement.excludedAllergens)
    ? requirement.excludedAllergens.map((a) => String(a).trim().toLowerCase()).filter(Boolean)
    : []

  const donorAllergens = Array.isArray(donation.allergens)
    ? donation.allergens.map((a) => String(a).trim().toLowerCase()).filter(Boolean)
    : []
  const ingredientsText =
    typeof donation.ingredients === 'string' ? donation.ingredients.trim().toLowerCase() : ''

  for (const excludedAllergen of excluded) {
    const terms = expandAllergenTerms(excludedAllergen)
    for (const term of terms) {
      const pattern = new RegExp(`\\b${escapeRegex(term)}\\b`, 'i')
      if (
        donorAllergens.some((item) => item === term || pattern.test(item)) ||
        (ingredientsText && pattern.test(ingredientsText))
      ) {
        return {
          safe: false,
          conflictReason: `Excluded allergen conflict detected for "${excludedAllergen}".`,
        }
      }
    }
  }

  const hasAllergenList = donorAllergens.length > 0
  const hasIngredients = ingredientsText.length > 0

  if (hasAllergenList && hasIngredients) {
    return {
      safe: true,
      allergenInfoStatus: 'provided',
      allergenScore: 10,
      allergenWarning:
        'Donor listed allergens and ingredients with no excluded matches; FoodCircle does not certify allergen-free preparation—verify at handover.',
    }
  }

  if (hasAllergenList || hasIngredients) {
    return {
      safe: true,
      allergenInfoStatus: 'partial',
      allergenScore: 4,
      allergenWarning:
        'Only partial ingredient or allergen details were provided by the donor. Confirm excluded allergens before handover.',
    }
  }

  return {
    safe: true,
    allergenInfoStatus: 'unknown',
    allergenScore: 0,
    allergenWarning:
      'Allergen and ingredient information is missing/unknown. Verify food safety directly with the donor before handover.',
  }
}

/**
 * Evaluates dietary compatibility as a hard filter for known conflicts,
 * while refusing to treat missing/other dietary info as a confirmed match.
 */
function evaluateDietaryCompatibility(donation, requirement) {
  const prefs = Array.isArray(requirement.dietaryPreferences)
    ? requirement.dietaryPreferences.map((p) => String(p).trim().toLowerCase()).filter(Boolean)
    : []

  const foodType = String(donation.foodType || 'other').trim().toLowerCase()
  const category = String(donation.category || '').trim().toLowerCase()
  const effectivelyNonVeg = foodType === 'non-vegetarian' || category === 'non-vegetarian'

  if (prefs.length === 0 || prefs.includes('no_preference')) {
    if (foodType === 'other' && !effectivelyNonVeg) {
      return {
        compatible: true,
        dietaryInfoStatus: 'unconfirmed',
        dietaryScore: 0,
        dietaryWarning:
          'Dietary classification is unspecified ("other"); confirm suitability before handover.',
      }
    }
    return {
      compatible: true,
      dietaryInfoStatus: 'compatible',
      dietaryScore: 7,
      dietaryWarning: '',
    }
  }

  const allowsNonVeg = prefs.includes('non_vegetarian')
  const allowsVegetarian = prefs.includes('vegetarian')
  const allowsVegan = prefs.includes('vegan')

  if (effectivelyNonVeg) {
    if (!allowsNonVeg) {
      return {
        compatible: false,
        conflictReason: 'Non-vegetarian donation conflicts with receiver dietary restrictions.',
      }
    }
    return {
      compatible: true,
      dietaryInfoStatus: 'confirmed_match',
      dietaryScore: 15,
      dietaryWarning: '',
    }
  }

  if (foodType === 'vegan') {
    return {
      compatible: true,
      dietaryInfoStatus: 'confirmed_match',
      dietaryScore: 15,
      dietaryWarning: '',
    }
  }

  if (foodType === 'vegetarian') {
    if (!allowsVegetarian && !allowsNonVeg && allowsVegan) {
      return {
        compatible: false,
        conflictReason: 'Vegetarian (non-vegan) donation conflicts with strict vegan dietary requirement.',
      }
    }
    return {
      compatible: true,
      dietaryInfoStatus: 'confirmed_match',
      dietaryScore: 15,
      dietaryWarning: '',
    }
  }

  // foodType === 'other': never treat missing dietary classification as a confirmed match.
  return {
    compatible: true,
    dietaryInfoStatus: 'unconfirmed',
    dietaryScore: 0,
    dietaryWarning:
      'Dietary classification is marked "other" (unconfirmed) and is not treated as a confirmed dietary match.',
  }
}

function parseClockMinutesRange(slotStr) {
  const clean = String(slotStr).trim().toLowerCase()
  for (const [label, range] of Object.entries(NAMED_PICKUP_WINDOWS)) {
    if (clean.includes(label)) {
      return range
    }
  }

  const match = clean.match(/^(\d{1,2}):(\d{2})\s*(?:-|–|—|to)\s*(\d{1,2}):(\d{2})$/)
  if (!match) return null

  const startHour = Number(match[1])
  const startMin = Number(match[2])
  const endHour = Number(match[3])
  const endMin = Number(match[4])

  if (
    startHour > 23 ||
    startMin > 59 ||
    endHour > 24 ||
    endMin > 59 ||
    (endHour === 24 && endMin > 0)
  ) {
    return null
  }

  const startTotal = startHour * 60 + startMin
  const endTotal = endHour * 60 + endMin
  if (endTotal <= startTotal) return null

  return [startTotal, endTotal]
}

/**
 * Checks transport compatibility (donor controls transport preference) and pickup window overlap.
 */
function evaluatePickupCompatibility(donation, requirement, now = new Date()) {
  const start = new Date(donation.pickupStartTime)
  const end = new Date(donation.pickupEndTime)
  const deadline = new Date(donation.safetyDeadline)

  if (
    !Number.isFinite(start.getTime()) ||
    !Number.isFinite(end.getTime()) ||
    !Number.isFinite(deadline.getTime()) ||
    end.getTime() <= now.getTime() ||
    end.getTime() <= start.getTime() ||
    end.getTime() > deadline.getTime()
  ) {
    return { compatible: false, reason: 'Invalid or expired donation pickup window.' }
  }

  const pref = String(donation.transportationPreference || 'receiver_collection')
  if (pref === 'receiver_collection' && !requirement.canCollectFood) {
    return {
      compatible: false,
      reason: 'Donor requires receiver collection, which conflicts with receiver delivery-only requirement.',
    }
  }

  const slots = Array.isArray(requirement.preferredPickupTimes)
    ? requirement.preferredPickupTimes.filter((s) => typeof s === 'string' && s.trim())
    : []

  const parsedSlots = slots.map(parseClockMinutesRange).filter(Boolean)

  if (parsedSlots.length === 0) {
    return {
      compatible: true,
      pickupScore: 5,
      pickupReason: 'Pickup window is open and compatible with transport preferences.',
    }
  }

  const durationMs = end.getTime() - start.getTime()
  if (durationMs >= 24 * 60 * 60 * 1000) {
    return {
      compatible: true,
      pickupScore: MATCHING_WEIGHTS.PICKUP_TIME,
      pickupReason: 'Extended pickup window overlaps preferred pickup hours.',
    }
  }

  const donStartMin = start.getHours() * 60 + start.getMinutes()
  const donEndMin =
    end.getHours() * 60 + end.getMinutes() + (end.getDate() !== start.getDate() ? 24 * 60 : 0)

  const overlapsSlot = parsedSlots.some(([slotStart, slotEnd]) => {
    const sameDayOverlap = donStartMin < slotEnd && donEndMin > slotStart
    const nextDayOverlap =
      donEndMin >= 24 * 60 &&
      0 < slotEnd &&
      donEndMin - 24 * 60 > slotStart
    return sameDayOverlap || nextDayOverlap
  })

  if (!overlapsSlot) {
    return {
      compatible: false,
      reason: 'Donation pickup window does not overlap receiver preferred pickup hours.',
    }
  }

  return {
    compatible: true,
    pickupScore: MATCHING_WEIGHTS.PICKUP_TIME,
    pickupReason: 'Donation pickup window overlaps receiver preferred pickup hours.',
  }
}

/**
 * Evaluates category, distance, quantity suitability, and fair anti-domination score.
 */
function scoreMatch({
  donation,
  requirement,
  distanceKm,
  allergenEval,
  dietaryEval,
  pickupEval,
  recentAllocationCount = 0,
}) {
  const reasons = []

  const dietaryAndAllergenScore = roundTwo(
    Math.min(
      MATCHING_WEIGHTS.DIETARY_AND_ALLERGEN,
      dietaryEval.dietaryScore + allergenEval.allergenScore,
    ),
  )
  if (dietaryEval.dietaryInfoStatus === 'confirmed_match') {
    reasons.push(`Matches dietary preference (${donation.foodType}).`)
  } else if (dietaryEval.dietaryInfoStatus === 'compatible') {
    reasons.push('Compatible with open dietary preferences.')
  } else {
    reasons.push('Dietary classification is unconfirmed ("other") and not boosted as a match.')
  }

  if (allergenEval.allergenInfoStatus === 'provided') {
    reasons.push('Donor provided allergen and ingredient details with no excluded match.')
  } else {
    reasons.push(`Allergen check requires review (${allergenEval.allergenInfoStatus}).`)
  }

  const preferredCategories = Array.isArray(requirement.preferredCategories)
    ? requirement.preferredCategories.map((c) => String(c).toLowerCase())
    : []
  let categoryScore = 0
  if (preferredCategories.length === 0) {
    categoryScore = roundTwo(MATCHING_WEIGHTS.CATEGORY * 0.5)
    reasons.push('Receiver has open food category preferences.')
  } else if (preferredCategories.includes(String(donation.category).toLowerCase())) {
    categoryScore = MATCHING_WEIGHTS.CATEGORY
    reasons.push(`Preferred food category match (${donation.category}).`)
  }

  const maxDist = Math.max(0.1, Number(requirement.maxDistanceKm) || 10)
  const distanceScore = roundTwo(
    MATCHING_WEIGHTS.DISTANCE * Math.max(0, 1 - distanceKm / maxDist),
  )
  reasons.push(`Located ${distanceKm} km away (within ${maxDist} km limit).`)

  const coverageRatio = Math.min(
    1,
    Number(donation.remainingQuantity) / Math.max(1, Number(requirement.expectedQuantity)),
  )
  const sameUnit =
    String(donation.unit).toLowerCase() === String(requirement.quantityUnit).toLowerCase()
  const quantityScore = sameUnit
    ? roundTwo(MATCHING_WEIGHTS.QUANTITY_SUITABILITY * coverageRatio)
    : roundTwo(MATCHING_WEIGHTS.QUANTITY_SUITABILITY * 0.53 * coverageRatio)

  if (sameUnit) {
    reasons.push(
      `${donation.remainingQuantity} ${donation.unit} available against ${requirement.expectedQuantity} ${requirement.quantityUnit} expected.`,
    )
  } else {
    reasons.push(
      `${donation.remainingQuantity} ${donation.unit} available (unit differs from ${requirement.quantityUnit}).`,
    )
  }

  const pickupScore = pickupEval.pickupScore
  reasons.push(pickupEval.pickupReason)

  const priorityScore = Math.max(
    0,
    MATCHING_WEIGHTS.RECEIVER_PRIORITY -
      recentAllocationCount * REPEAT_ALLOCATION_PENALTY_PER_REQUEST,
  )
  if (recentAllocationCount > 0) {
    reasons.push(
      `Fair distribution score adjusted (${priorityScore}/${MATCHING_WEIGHTS.RECEIVER_PRIORITY}) due to ${recentAllocationCount} recent request/allocation(s).`,
    )
  } else {
    reasons.push('High priority weighting (no recent allocations in the past 7 days).')
  }

  const matchScore = roundTwo(
    dietaryAndAllergenScore +
      categoryScore +
      distanceScore +
      quantityScore +
      pickupScore +
      priorityScore,
  )

  return {
    matchScore,
    scoreBreakdown: {
      dietaryAndAllergen: dietaryAndAllergenScore,
      category: categoryScore,
      distance: distanceScore,
      quantitySuitability: quantityScore,
      pickupTime: pickupScore,
      receiverPriority: priorityScore,
    },
    matchReasons: reasons,
  }
}

async function getRecentAllocationCounts(receiverIds) {
  if (!Array.isArray(receiverIds) || receiverIds.length === 0) {
    return new Map()
  }

  const windowStart = new Date(
    Date.now() - RECENT_ACTIVITY_WINDOW_DAYS * 24 * 60 * 60 * 1000,
  )

  const rows = await Request.aggregate([
    {
      $match: {
        receiver: { $in: receiverIds },
        status: { $in: ['pending', 'approved', 'completed'] },
        createdAt: { $gte: windowStart },
      },
    },
    {
      $group: {
        _id: '$receiver',
        count: { $sum: 1 },
      },
    },
  ])

  const counts = new Map()
  for (const row of rows) {
    counts.set(row._id.toString(), row.count)
  }
  return counts
}

/**
 * Finds and ranks eligible food donations for the authenticated approved receiver
 * using their active FoodRequirement profile (strictly read-only).
 */
async function findMatchesForReceiver(
  receiverUserId,
  { coordinatesOverride = null, page = 1, limit = 10, now = new Date() } = {},
) {
  const [receiverUserDoc, requirement] = await Promise.all([
    User.findById(receiverUserId)
      .select('location role accountStatus isEmailVerified organizationApprovalStatus')
      .lean(),
    FoodRequirement.findOne({
      receiver: receiverUserId,
      isActive: true,
    }).lean(),
  ])

  if (!receiverUserDoc) {
    throw new ApiError(404, 'Receiver account not found.')
  }

  if (!requirement) {
    throw new ApiError(
      404,
      'No active food requirements profile found. Please configure your food requirements first.',
    )
  }

  const receiverCoords =
    coordinatesOverride ||
    (hasValidCoordinates(receiverUserDoc.location)
      ? receiverUserDoc.location.coordinates
      : null)

  if (!receiverCoords) {
    throw new ApiError(
      400,
      'Receiver location coordinates are required for matching. Provide latitude and longitude query parameters or update your organization location.',
    )
  }

  const usersCollection = User.collection.collectionName
  const maxMeters = requirement.maxDistanceKm * 1000

  const [candidates, activeRequests] = await Promise.all([
    Donation.aggregate([
      {
        $geoNear: {
          near: {
            type: 'Point',
            coordinates: receiverCoords,
          },
          key: 'location',
          spherical: true,
          maxDistance: maxMeters,
          distanceField: 'distanceMeters',
          query: {
            status: { $in: ['available', 'partially_reserved'] },
            moderationStatus: { $ne: 'removed' },
            remainingQuantity: { $gt: 0 },
            safetyDeadline: { $gt: now },
            pickupEndTime: { $gt: now },
          },
        },
      },
      {
        $lookup: {
          from: usersCollection,
          localField: 'donor',
          foreignField: '_id',
          pipeline: [
            {
              $project: {
                fullName: 1,
                organizationName: 1,
                organizationType: 1,
                profileImage: 1,
                role: 1,
                accountStatus: 1,
                isEmailVerified: 1,
              },
            },
          ],
          as: 'donorDoc',
        },
      },
      {
        $addFields: {
          donor: { $arrayElemAt: ['$donorDoc', 0] },
        },
      },
      {
        $match: {
          'donor.role': 'donor',
          'donor.accountStatus': 'active',
          'donor.isEmailVerified': true,
        },
      },
      {
        $project: {
          donorDoc: 0,
          __v: 0,
        },
      },
    ]),
    Request.find({
      receiver: receiverUserDoc._id,
      status: { $in: ['pending', 'approved'] },
    })
      .select('donation')
      .lean(),
  ])

  const alreadyActiveDonationIds = new Set(
    activeRequests.map((r) => r.donation.toString()),
  )
  const allocationCounts = await getRecentAllocationCounts([receiverUserDoc._id])
  const receiverRecentCount = allocationCounts.get(receiverUserDoc._id.toString()) || 0

  const eligibleMatches = []

  for (const donation of candidates) {
    if (alreadyActiveDonationIds.has(donation._id.toString())) {
      continue
    }

    const pickupEval = evaluatePickupCompatibility(donation, requirement, now)
    if (!pickupEval.compatible) {
      continue
    }

    const allergenEval = evaluateAllergenSafety(donation, requirement)
    if (!allergenEval.safe) {
      continue
    }

    const dietaryEval = evaluateDietaryCompatibility(donation, requirement)
    if (!dietaryEval.compatible) {
      continue
    }

    const distanceKm = roundTwo(donation.distanceMeters / 1000)
    const scoring = scoreMatch({
      donation,
      requirement,
      distanceKm,
      allergenEval,
      dietaryEval,
      pickupEval,
      recentAllocationCount: receiverRecentCount,
    })

    eligibleMatches.push({
      donation: formatDonationResponse(donation, {
        includeExactPickup: false,
        distanceKm,
      }),
      distanceKm,
      matchScore: scoring.matchScore,
      scoreBreakdown: scoring.scoreBreakdown,
      matchReasons: scoring.matchReasons,
      allergenInfoStatus: allergenEval.allergenInfoStatus,
      allergenWarning: allergenEval.allergenWarning,
      dietaryInfoStatus: dietaryEval.dietaryInfoStatus,
      ...(dietaryEval.dietaryWarning
        ? { dietaryWarning: dietaryEval.dietaryWarning }
        : {}),
    })
  }

  eligibleMatches.sort((a, b) => {
    if (b.matchScore !== a.matchScore) return b.matchScore - a.matchScore
    if (a.distanceKm !== b.distanceKm) return a.distanceKm - b.distanceKm
    return (
      new Date(a.donation.safetyDeadline).getTime() -
      new Date(b.donation.safetyDeadline).getTime()
    )
  })

  const total = eligibleMatches.length
  const totalPages = Math.max(1, Math.ceil(total / limit))
  const skip = (page - 1) * limit
  const pagedMatches = eligibleMatches.slice(skip, skip + limit)

  return {
    matches: pagedMatches,
    pagination: {
      total,
      page,
      limit,
      totalPages,
      hasNextPage: page < totalPages,
      hasPrevPage: page > 1,
    },
    weightsUsed: MATCHING_WEIGHTS,
  }
}

/**
 * Finds and ranks eligible receiver organizations for a donor-owned donation (strictly read-only).
 */
async function findEligibleReceiversForDonation(
  donationId,
  donorId,
  { page = 1, limit = 10, now = new Date() } = {},
) {
  const donation = await Donation.findById(donationId).lean()
  if (!donation) {
    throw new ApiError(404, 'Food donation not found.')
  }

  if (donation.donor.toString() !== donorId.toString()) {
    throw new ApiError(
      403,
      'You do not have permission to view matching receivers for this donation.',
    )
  }

  if (
    !['available', 'partially_reserved'].includes(donation.status) ||
    donation.moderationStatus === 'removed' ||
    donation.remainingQuantity <= 0 ||
    new Date(donation.safetyDeadline).getTime() <= now.getTime()
  ) {
    throw new ApiError(
      400,
      'Only active, non-expired donations with remaining quantity can be matched to receivers.',
    )
  }

  if (!hasValidCoordinates(donation.location)) {
    throw new ApiError(
      400,
      'This donation does not have valid location coordinates for distance-based receiver matching.',
    )
  }

  const [requirements, openDonationRequests] = await Promise.all([
    FoodRequirement.find({ isActive: true })
      .populate(
        'receiver',
        'fullName organizationName organizationType organizationDescription address location role accountStatus isEmailVerified organizationApprovalStatus profileImage',
      )
      .lean(),
    Request.find({
      donation: donation._id,
      status: { $in: ['pending', 'approved'] },
    })
      .select('receiver')
      .lean(),
  ])

  const existingRequestReceivers = new Set(
    openDonationRequests.map((r) => r.receiver.toString()),
  )

  const eligibleReceiverIds = requirements
    .map((req) => req.receiver?._id)
    .filter(Boolean)
  const allocationCounts = await getRecentAllocationCounts(eligibleReceiverIds)

  const rankedReceivers = []

  for (const requirement of requirements) {
    const receiver = requirement.receiver
    if (
      !receiver ||
      receiver.role !== 'receiver' ||
      receiver.accountStatus !== 'active' ||
      !receiver.isEmailVerified ||
      receiver.organizationApprovalStatus !== 'approved'
    ) {
      continue
    }

    if (existingRequestReceivers.has(receiver._id.toString())) {
      continue
    }

    if (!hasValidCoordinates(receiver.location)) {
      continue
    }

    const distanceKm = calculateDistanceKm(
      donation.location.coordinates,
      receiver.location.coordinates,
    )
    if (distanceKm > requirement.maxDistanceKm) {
      continue
    }

    const pickupEval = evaluatePickupCompatibility(donation, requirement, now)
    if (!pickupEval.compatible) {
      continue
    }

    const allergenEval = evaluateAllergenSafety(donation, requirement)
    if (!allergenEval.safe) {
      continue
    }

    const dietaryEval = evaluateDietaryCompatibility(donation, requirement)
    if (!dietaryEval.compatible) {
      continue
    }

    const recentCount = allocationCounts.get(receiver._id.toString()) || 0
    const scoring = scoreMatch({
      donation,
      requirement,
      distanceKm,
      allergenEval,
      dietaryEval,
      pickupEval,
      recentAllocationCount: recentCount,
    })

    rankedReceivers.push({
      receiver: {
        id: receiver._id,
        organizationName: receiver.organizationName || '',
        organizationType: receiver.organizationType || '',
        organizationDescription: receiver.organizationDescription || '',
        approximateLocation: buildApproximateLocationLabel(receiver.address),
        profileImage: receiver.profileImage || '',
        isEmailVerified: receiver.isEmailVerified,
        organizationApprovalStatus: receiver.organizationApprovalStatus,
      },
      requirementSummary: {
        preferredCategories: requirement.preferredCategories || [],
        dietaryPreferences: requirement.dietaryPreferences || [],
        expectedQuantity: requirement.expectedQuantity,
        quantityUnit: requirement.quantityUnit,
        beneficiaryCount: requirement.beneficiaryCount,
        maxDistanceKm: requirement.maxDistanceKm,
        canCollectFood: Boolean(requirement.canCollectFood),
        needsDelivery: Boolean(requirement.needsDelivery),
      },
      distanceKm,
      matchScore: scoring.matchScore,
      scoreBreakdown: scoring.scoreBreakdown,
      matchReasons: scoring.matchReasons,
      allergenInfoStatus: allergenEval.allergenInfoStatus,
      allergenWarning: allergenEval.allergenWarning,
      dietaryInfoStatus: dietaryEval.dietaryInfoStatus,
      ...(dietaryEval.dietaryWarning
        ? { dietaryWarning: dietaryEval.dietaryWarning }
        : {}),
    })
  }

  rankedReceivers.sort((a, b) => {
    if (b.matchScore !== a.matchScore) return b.matchScore - a.matchScore
    if (a.distanceKm !== b.distanceKm) return a.distanceKm - b.distanceKm
    return (
      (b.requirementSummary.beneficiaryCount || 0) -
      (a.requirementSummary.beneficiaryCount || 0)
    )
  })

  const total = rankedReceivers.length
  const totalPages = Math.max(1, Math.ceil(total / limit))
  const skip = (page - 1) * limit
  const pagedReceivers = rankedReceivers.slice(skip, skip + limit)

  return {
    donationId: donation._id,
    receivers: pagedReceivers,
    pagination: {
      total,
      page,
      limit,
      totalPages,
      hasNextPage: page < totalPages,
      hasPrevPage: page > 1,
    },
    weightsUsed: MATCHING_WEIGHTS,
  }
}

module.exports = {
  MATCHING_WEIGHTS,
  calculateDistanceKm,
  evaluateAllergenSafety,
  evaluateDietaryCompatibility,
  evaluatePickupCompatibility,
  findMatchesForReceiver,
  findEligibleReceiversForDonation,
}
