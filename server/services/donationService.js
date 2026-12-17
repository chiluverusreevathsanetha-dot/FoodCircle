const Donation = require('../models/Donation')
const Request = require('../models/Request')
const PickupEvent = require('../models/PickupEvent')
const User = require('../models/User')
const ApiError = require('../utils/ApiError')
const { notifyBatchSafe } = require('./notificationService')
const { runWithOptionalTransaction } = require('../utils/transactionHelper')

const PUBLIC_DONOR_PROJECTION =
  'fullName organizationName organizationType profileImage'

/**
 * Derives a coarse area label without leaking exact street numbers or unit details.
 */
function buildApproximateLocationLabel(pickupAddress) {
  if (typeof pickupAddress !== 'string' || !pickupAddress.trim()) {
    return 'Approximate pickup area shared after request approval'
  }
  const parts = pickupAddress
    .split(',')
    .map((part) => part.trim())
    .filter(Boolean)

  if (parts.length >= 2) {
    return parts.slice(-2).join(', ')
  }
  return 'Approximate pickup area shared after request approval'
}

function formatSafeDonorSummary(donorDoc) {
  if (!donorDoc) return null
  if (typeof donorDoc === 'object' && donorDoc._id) {
    return {
      id: donorDoc._id,
      fullName: donorDoc.fullName,
      organizationName: donorDoc.organizationName || '',
      organizationType: donorDoc.organizationType || '',
      profileImage: donorDoc.profileImage || '',
    }
  }
  return { id: donorDoc }
}

/**
 * Formats a donation response, revealing exact pickup address and coordinates only
 * to authorized viewers (owning donor, admin, or allocated receiver).
 */
function formatDonationResponse(
  donationDoc,
  { includeExactPickup = false, distanceKm = undefined } = {},
) {
  const base = {
    id: donationDoc._id,
    donor: formatSafeDonorSummary(donationDoc.donor),
    foodName: donationDoc.foodName,
    category: donationDoc.category,
    description: donationDoc.description,
    quantity: donationDoc.quantity,
    unit: donationDoc.unit,
    reservedQuantity: donationDoc.reservedQuantity,
    remainingQuantity: donationDoc.remainingQuantity,
    images: Array.isArray(donationDoc.images) ? donationDoc.images : [],
    foodType: donationDoc.foodType,
    ingredients: donationDoc.ingredients,
    allergens: Array.isArray(donationDoc.allergens) ? donationDoc.allergens : [],
    storageInstructions: donationDoc.storageInstructions,
    preparedAt: donationDoc.preparedAt || null,
    safetyDeadline: donationDoc.safetyDeadline,
    approximateLocation: buildApproximateLocationLabel(donationDoc.pickupAddress),
    pickupStartTime: donationDoc.pickupStartTime,
    pickupEndTime: donationDoc.pickupEndTime,
    transportationPreference: donationDoc.transportationPreference,
    status: donationDoc.status,
    cancelledAt: donationDoc.cancelledAt || null,
    cancellationReason: donationDoc.cancellationReason || '',
    expiredAt: donationDoc.expiredAt || null,
    createdAt: donationDoc.createdAt,
    updatedAt: donationDoc.updatedAt,
  }

  if (includeExactPickup) {
    base.pickupAddress = donationDoc.pickupAddress
    if (donationDoc.location?.coordinates) {
      base.location = {
        type: donationDoc.location.type,
        coordinates: donationDoc.location.coordinates,
      }
    }
  } else {
    base.pickupAddressProtected = true
  }

  if (typeof distanceKm === 'number' && Number.isFinite(distanceKm)) {
    base.distanceKm = distanceKm
  }

  return base
}

/**
 * Creates a new food donation for an authenticated donor (draft or published/available).
 */
async function createDonationForDonor(donorId, validatedPayload) {
  const { action, data } = validatedPayload
  const initialStatus = action === 'draft' ? 'draft' : 'available'

  const created = await Donation.create({
    ...data,
    donor: donorId,
    status: initialStatus,
    reservedQuantity: 0,
    remainingQuantity: data.quantity,
  })

  await created.populate('donor', PUBLIC_DONOR_PROJECTION)
  return formatDonationResponse(created, { includeExactPickup: true })
}

function escapeRegex(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

/**
 * Lists paginated donations belonging strictly to the authenticated donor,
 * plus exact status summary counts across all owned donations.
 */
async function listDonationsForDonor(
  donorId,
  { page, limit, status, category, search, sortOrder },
) {
  const filter = { donor: donorId }
  if (status) {
    filter.status = status
  }
  if (category) {
    filter.category = category
  }
  if (search) {
    filter.foodName = new RegExp(escapeRegex(search), 'i')
  }

  const skip = (page - 1) * limit

  const [donations, total, summaryAgg] = await Promise.all([
    Donation.find(filter)
      .populate('donor', PUBLIC_DONOR_PROJECTION)
      .sort(sortOrder)
      .skip(skip)
      .limit(limit),
    Donation.countDocuments(filter),
    Donation.aggregate([
      { $match: { donor: donorId } },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]),
  ])

  const summary = {
    total: 0,
    draft: 0,
    available: 0,
    partially_reserved: 0,
    reserved: 0,
    completed: 0,
    expired: 0,
    cancelled: 0,
  }
  for (const row of summaryAgg) {
    const key = row._id
    const count = row.count || 0
    summary.total += count
    if (Object.prototype.hasOwnProperty.call(summary, key)) {
      summary[key] = count
    }
  }

  const totalPages = Math.max(1, Math.ceil(total / limit))

  return {
    donations: donations.map((doc) =>
      formatDonationResponse(doc, { includeExactPickup: true }),
    ),
    summary,
    pagination: {
      total,
      page,
      limit,
      totalPages,
      hasNextPage: page < totalPages,
      hasPrevPage: page > 1,
    },
  }
}

/**
 * Updates editable fields of a donor-owned donation while preserving reservations and safety deadlines.
 */
async function updateDonationForDonor(donationId, donorId, { action, updates }) {
  const now = new Date()
  const donation = await Donation.findById(donationId)

  if (!donation) {
    throw new ApiError(404, 'Food donation not found.')
  }

  if (donation.donor.toString() !== donorId.toString()) {
    throw new ApiError(403, 'You do not have permission to edit this donation.')
  }

  if (!['draft', 'available', 'partially_reserved'].includes(donation.status)) {
    throw new ApiError(
      400,
      `Donations with status "${donation.status}" cannot be edited.`,
    )
  }

  if (
    donation.status !== 'draft' &&
    donation.safetyDeadline instanceof Date &&
    donation.safetyDeadline.getTime() <= now.getTime()
  ) {
    throw new ApiError(
      400,
      'This donation has passed its food safety deadline and can no longer be edited.',
    )
  }

  if (donation.status === 'partially_reserved') {
    if (action === 'draft') {
      throw new ApiError(
        400,
        'Partially reserved donations cannot be reverted to draft status.',
      )
    }
    if (updates.unit !== undefined && updates.unit !== donation.unit) {
      throw new ApiError(
        400,
        'Cannot change the quantity unit once part of the donation is reserved.',
      )
    }
    if (
      updates.quantity !== undefined &&
      updates.quantity < donation.reservedQuantity - 1e-9
    ) {
      throw new ApiError(
        400,
        `Total quantity (${updates.quantity}) cannot be less than already reserved quantity (${donation.reservedQuantity}).`,
      )
    }
  }

  const nextPreparedAt = Object.prototype.hasOwnProperty.call(updates, 'preparedAt')
    ? updates.preparedAt
    : donation.preparedAt
  const nextSafetyDeadline = updates.safetyDeadline || donation.safetyDeadline
  const nextPickupStart = updates.pickupStartTime || donation.pickupStartTime
  const nextPickupEnd = updates.pickupEndTime || donation.pickupEndTime

  if (
    nextPreparedAt instanceof Date &&
    nextSafetyDeadline.getTime() <= nextPreparedAt.getTime()
  ) {
    throw new ApiError(
      400,
      'Food safety deadline must be later than preparation time.',
    )
  }

  if (nextPickupEnd.getTime() <= nextPickupStart.getTime()) {
    throw new ApiError(400, 'Pickup end time must be after pickup start time.')
  }

  if (nextPickupStart.getTime() > nextSafetyDeadline.getTime()) {
    throw new ApiError(
      400,
      'Pickup start time cannot be later than the food safety deadline.',
    )
  }

  if (nextPickupEnd.getTime() > nextSafetyDeadline.getTime()) {
    throw new ApiError(
      400,
      'Pickup must finish before or at the food safety deadline.',
    )
  }

  const willBePublished =
    donation.status !== 'draft' || action === 'publish'
  if (willBePublished) {
    if (nextSafetyDeadline.getTime() <= now.getTime()) {
      throw new ApiError(
        400,
        'Published donations must have a future food safety deadline.',
      )
    }
    if (nextPickupEnd.getTime() <= now.getTime()) {
      throw new ApiError(
        400,
        'Published donations must have a pickup window ending in the future.',
      )
    }
  }

  for (const [key, value] of Object.entries(updates)) {
    donation[key] = value
  }

  const nextQuantity = donation.quantity
  const nextRemaining = Math.max(
    0,
    Math.round((nextQuantity - donation.reservedQuantity) * 1e6) / 1e6,
  )
  donation.remainingQuantity = nextRemaining

  if (donation.status === 'draft' && action === 'publish') {
    donation.status = 'available'
  } else if (donation.status === 'partially_reserved' && nextRemaining <= 1e-9) {
    donation.status = 'reserved'
  }

  await donation.save()
  await donation.populate('donor', PUBLIC_DONOR_PROJECTION)

  return formatDonationResponse(donation, { includeExactPickup: true })
}

/**
 * Fetches a single donation while enforcing draft privacy and exact pickup location protection.
 */
async function getDonationDetailsForViewer(donationId, viewerUser) {
  const donation = await Donation.findById(donationId).populate(
    'donor',
    PUBLIC_DONOR_PROJECTION,
  )

  if (!donation) {
    throw new ApiError(404, 'Food donation not found.')
  }

  const donorId = donation.donor?._id
    ? donation.donor._id.toString()
    : donation.donor?.toString()
  const isOwner = Boolean(viewerUser && viewerUser.id === donorId)
  const isAdmin = Boolean(viewerUser && viewerUser.role === 'admin')

  if (donation.status === 'draft' && !isOwner && !isAdmin) {
    throw new ApiError(404, 'Food donation not found.')
  }

  if (donation.moderationStatus === 'removed' && !isOwner && !isAdmin) {
    throw new ApiError(404, 'Food donation not found.')
  }

  let isAllocatedReceiver = false
  if (viewerUser && viewerUser.role === 'receiver' && !isOwner && !isAdmin) {
    const approvedRequestExists = await Request.exists({
      donation: donation._id,
      receiver: viewerUser._id,
      status: { $in: ['approved', 'completed'] },
    })
    isAllocatedReceiver = Boolean(approvedRequestExists)
  }

  return formatDonationResponse(donation, {
    includeExactPickup: isOwner || isAdmin || isAllocatedReceiver,
  })
}

/**
 * Discovers nearby eligible donations sorted nearest-first using MongoDB 2dsphere $geoNear,
 * omitting exact pickup addresses and donor private contact fields.
 */
async function browseNearbyDonations({
  latitude,
  longitude,
  radiusKm,
  category,
  foodType,
  page,
  limit,
}) {
  const now = new Date()
  const geoQuery = {
    status: { $in: ['available', 'partially_reserved'] },
    moderationStatus: { $ne: 'removed' },
    remainingQuantity: { $gt: 0 },
    safetyDeadline: { $gt: now },
    pickupEndTime: { $gt: now },
  }

  if (category) {
    geoQuery.category = category
  }

  if (foodType) {
    geoQuery.foodType = foodType
  }

  const skip = (page - 1) * limit
  const usersCollection = User.collection.collectionName

  const [aggregated] = await Donation.aggregate([
    {
      $geoNear: {
        near: {
          type: 'Point',
          coordinates: [longitude, latitude],
        },
        key: 'location',
        spherical: true,
        maxDistance: radiusKm * 1000,
        distanceField: 'distanceMeters',
        query: geoQuery,
      },
    },
    {
      $match: {
        $expr: {
          $and: [
            { $lt: ['$pickupStartTime', '$pickupEndTime'] },
            { $lte: ['$pickupEndTime', '$safetyDeadline'] },
          ],
        },
      },
    },
    {
      $facet: {
        metadata: [{ $count: 'total' }],
        items: [
          { $sort: { distanceMeters: 1, createdAt: -1 } },
          { $skip: skip },
          { $limit: limit },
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
            $project: {
              donorDoc: 0,
              __v: 0,
            },
          },
        ],
      },
    },
  ])

  const total = aggregated?.metadata?.[0]?.total || 0
  const items = Array.isArray(aggregated?.items) ? aggregated.items : []
  const totalPages = Math.max(1, Math.ceil(total / limit))

  const donations = items.map((doc) => {
    const distanceKm = Math.round((doc.distanceMeters / 1000) * 100) / 100
    return formatDonationResponse(doc, {
      includeExactPickup: false,
      distanceKm,
    })
  })

  return {
    donations,
    pagination: {
      total,
      page,
      limit,
      totalPages,
      hasNextPage: page < totalPages,
      hasPrevPage: page > 1,
    },
    filters: {
      latitude,
      longitude,
      radiusKm,
      ...(category ? { category } : {}),
      ...(foodType ? { foodType } : {}),
    },
  }
}

/**
 * Safely cancels a donor-owned donation inside a transaction (where supported),
 * rejecting completed/expired/in-transit donations and cancelling open requests & pickups with notifications.
 */
async function cancelDonationForDonor(
  donationId,
  donorId,
  { cancellationReason = '' } = {},
) {
  const now = new Date()

  const txResult = await runWithOptionalTransaction(async (session) => {
    const donation = await Donation.findById(donationId).session(session || null)
    if (!donation) {
      throw new ApiError(404, 'Food donation not found.')
    }

    if (donation.donor.toString() !== donorId.toString()) {
      throw new ApiError(403, 'You do not have permission to cancel this donation.')
    }

    if (donation.status === 'completed') {
      throw new ApiError(400, 'Completed donations cannot be cancelled.')
    }

    if (donation.status === 'expired') {
      throw new ApiError(400, 'Expired donations cannot be cancelled.')
    }

    if (donation.status === 'cancelled') {
      throw new ApiError(400, 'This donation has already been cancelled.')
    }

    if (
      donation.safetyDeadline instanceof Date &&
      donation.safetyDeadline.getTime() <= now.getTime()
    ) {
      throw new ApiError(
        400,
        'This donation has passed its food safety deadline and cannot be cancelled.',
      )
    }

    const activePickupInProgress = await PickupEvent.exists({
      donation: donation._id,
      status: { $in: ['in_progress', 'picked_up', 'handed_over'] },
    }).session(session || null)

    if (activePickupInProgress) {
      throw new ApiError(
        409,
        'Cannot cancel this donation because food pickup is already in progress or handed over.',
      )
    }

    const updatedDonation = await Donation.findOneAndUpdate(
      {
        _id: donation._id,
        donor: donorId,
        status: { $in: ['draft', 'available', 'partially_reserved', 'reserved'] },
        safetyDeadline: { $gt: now },
      },
      {
        $set: {
          status: 'cancelled',
          cancelledAt: now,
          cancellationReason,
          reservedQuantity: 0,
          remainingQuantity: 0,
        },
      },
      {
        returnDocument: 'after',
        session: session || undefined,
      },
    )

    if (!updatedDonation) {
      throw new ApiError(
        409,
        'Donation status changed concurrently and could not be cancelled.',
      )
    }

    const openRequests = await Request.find({
      donation: updatedDonation._id,
      status: { $in: ['pending', 'approved'] },
    }).session(session || null)

    const affectedRequestIds = openRequests.map((reqDoc) => reqDoc._id)

    if (affectedRequestIds.length > 0) {
      await Request.updateMany(
        {
          _id: { $in: affectedRequestIds },
          status: { $in: ['pending', 'approved'] },
        },
        {
          $set: {
            status: 'cancelled',
            approvedQuantity: 0,
            pickupStatus: 'failed',
            pickupNotes: cancellationReason
              ? `Donation cancelled by donor: ${cancellationReason}`
              : 'Donation cancelled by donor.',
          },
        },
        { session: session || undefined },
      )
    }

    const pickupUpdate = await PickupEvent.updateMany(
      {
        donation: updatedDonation._id,
        status: 'scheduled',
      },
      {
        $set: {
          status: 'cancelled',
          notes: cancellationReason
            ? `Pickup cancelled by donor: ${cancellationReason}`
            : 'Pickup cancelled because donor cancelled the donation.',
        },
      },
      { session: session || undefined },
    )

    const notificationsToCreate = []
    const seenReceivers = new Set()
    for (const reqDoc of openRequests) {
      const receiverKey = reqDoc.receiver.toString()
      if (seenReceivers.has(receiverKey)) continue
      seenReceivers.add(receiverKey)

      const wasApproved = reqDoc.status === 'approved'
      const reasonSuffix = cancellationReason
        ? ` Reason: ${cancellationReason}`
        : ''

      notificationsToCreate.push({
        recipient: reqDoc.receiver,
        title: wasApproved
          ? 'Approved Food Reservation Cancelled'
          : 'Food Donation Cancelled',
        message: wasApproved
          ? `The donor cancelled "${updatedDonation.foodName}" and its scheduled reservation.${reasonSuffix}`
          : `The donor cancelled "${updatedDonation.foodName}" while your request was pending.${reasonSuffix}`,
        type: 'request_cancelled',
        relatedDonation: updatedDonation._id,
        relatedRequest: reqDoc._id,
        eventKey: `donation_cancelled:${updatedDonation._id}:${receiverKey}`,
      })
    }

    await updatedDonation.populate('donor', PUBLIC_DONOR_PROJECTION)

    return {
      result: {
        donation: formatDonationResponse(updatedDonation, {
          includeExactPickup: true,
        }),
        cancelledRequestsCount: affectedRequestIds.length,
        cancelledPickupsCount: pickupUpdate.modifiedCount || 0,
      },
      notificationsToCreate,
    }
  })

  const notifyResult = await notifyBatchSafe(txResult.notificationsToCreate)

  return {
    ...txResult.result,
    notificationsCreated: notifyResult.createdCount,
  }
}

module.exports = {
  createDonationForDonor,
  listDonationsForDonor,
  updateDonationForDonor,
  getDonationDetailsForViewer,
  browseNearbyDonations,
  cancelDonationForDonor,
  formatDonationResponse,
  buildApproximateLocationLabel,
}
