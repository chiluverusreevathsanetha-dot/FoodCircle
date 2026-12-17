const Donation = require('../models/Donation')
const Request = require('../models/Request')
const FoodRequirement = require('../models/FoodRequirement')
const PickupEvent = require('../models/PickupEvent')
const ApiError = require('../utils/ApiError')
const { notifySafe } = require('./notificationService')
const { runWithOptionalTransaction } = require('../utils/transactionHelper')
const { buildApproximateLocationLabel } = require('./donationService')
const {
  evaluateAllergenSafety,
  evaluateDietaryCompatibility,
} = require('./matchingService')

const SAFE_DONATION_PROJECTION =
  'donor foodName category quantity unit reservedQuantity remainingQuantity status safetyDeadline pickupStartTime pickupEndTime transportationPreference pickupAddress location allergens ingredients foodType'
const SAFE_RECEIVER_PROJECTION =
  'fullName organizationName organizationType organizationDescription address organizationApprovalStatus isEmailVerified profileImage'

function formatSafeReceiverSummary(receiverDoc) {
  if (!receiverDoc) return null
  if (typeof receiverDoc === 'object' && receiverDoc._id) {
    return {
      id: receiverDoc._id,
      organizationName: receiverDoc.organizationName || '',
      organizationType: receiverDoc.organizationType || '',
      organizationDescription: receiverDoc.organizationDescription || '',
      approximateLocation: buildApproximateLocationLabel(receiverDoc.address),
      organizationApprovalStatus: receiverDoc.organizationApprovalStatus,
      isEmailVerified: Boolean(receiverDoc.isEmailVerified),
      profileImage: receiverDoc.profileImage || '',
    }
  }
  return { id: receiverDoc }
}

function formatSafeDonationSummary(
  donationDoc,
  { includeExactPickup = false } = {},
) {
  if (!donationDoc) return null
  if (typeof donationDoc !== 'object' || !donationDoc._id) {
    return { id: donationDoc }
  }

  const base = {
    id: donationDoc._id,
    foodName: donationDoc.foodName,
    category: donationDoc.category,
    foodType: donationDoc.foodType,
    quantity: donationDoc.quantity,
    unit: donationDoc.unit,
    reservedQuantity: donationDoc.reservedQuantity,
    remainingQuantity: donationDoc.remainingQuantity,
    status: donationDoc.status,
    safetyDeadline: donationDoc.safetyDeadline,
    pickupStartTime: donationDoc.pickupStartTime,
    pickupEndTime: donationDoc.pickupEndTime,
    transportationPreference: donationDoc.transportationPreference,
    approximateLocation: buildApproximateLocationLabel(donationDoc.pickupAddress),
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

  return base
}

function formatRequestResponse(requestDoc, { includeExactPickup = false } = {}) {
  return {
    id: requestDoc._id,
    donation: formatSafeDonationSummary(requestDoc.donation, {
      includeExactPickup,
    }),
    receiver: formatSafeReceiverSummary(requestDoc.receiver),
    requestedQuantity: requestDoc.requestedQuantity,
    approvedQuantity: requestDoc.approvedQuantity,
    beneficiaryCount: requestDoc.beneficiaryCount,
    preferredPickupTime: requestDoc.preferredPickupTime,
    message: requestDoc.message || '',
    status: requestDoc.status,
    pickupStatus: requestDoc.pickupStatus,
    pickupNotes: requestDoc.pickupNotes || '',
    createdAt: requestDoc.createdAt,
    updatedAt: requestDoc.updatedAt,
  }
}

/**
 * Receiver submits a new pending food request without reserving donation inventory.
 */
async function createFoodRequest(receiverId, payload) {
  const {
    donationId,
    requestedQuantity,
    beneficiaryCount,
    preferredPickupTime,
    message,
  } = payload
  const now = new Date()

  const [donation, activeRequirement, existingActiveRequest] = await Promise.all([
    Donation.findById(donationId),
    FoodRequirement.findOne({ receiver: receiverId, isActive: true }).lean(),
    Request.exists({
      donation: donationId,
      receiver: receiverId,
      status: { $in: ['pending', 'approved'] },
    }),
  ])

  if (!donation) {
    throw new ApiError(404, 'Food donation not found.')
  }

  if (donation.moderationStatus === 'removed') {
    throw new ApiError(
      400,
      'This donation has been removed by platform moderation and cannot accept new requests.',
    )
  }

  if (existingActiveRequest) {
    throw new ApiError(
      409,
      'You already have an active pending or approved request for this donation.',
    )
  }

  if (!['available', 'partially_reserved'].includes(donation.status)) {
    throw new ApiError(
      400,
      `Donations with status "${donation.status}" cannot accept new requests.`,
    )
  }

  if (
    !Number.isFinite(donation.remainingQuantity) ||
    donation.remainingQuantity <= 0
  ) {
    throw new ApiError(400, 'This donation has no remaining quantity available.')
  }

  if (requestedQuantity > donation.remainingQuantity + 1e-9) {
    throw new ApiError(
      400,
      `Requested quantity (${requestedQuantity}) exceeds the remaining available quantity (${donation.remainingQuantity}).`,
    )
  }

  if (donation.safetyDeadline.getTime() <= now.getTime()) {
    throw new ApiError(
      400,
      'This donation has passed its food safety deadline and cannot be requested.',
    )
  }

  if (donation.pickupEndTime.getTime() <= now.getTime()) {
    throw new ApiError(
      400,
      'The pickup window for this donation has already closed.',
    )
  }

  if (preferredPickupTime.getTime() <= now.getTime()) {
    throw new ApiError(
      400,
      'Preferred pickup time must be in the future.',
    )
  }

  if (
    preferredPickupTime.getTime() < donation.pickupStartTime.getTime() ||
    preferredPickupTime.getTime() > donation.pickupEndTime.getTime()
  ) {
    throw new ApiError(
      400,
      'Preferred pickup time must fall within the donor pickup window.',
    )
  }

  if (preferredPickupTime.getTime() > donation.safetyDeadline.getTime()) {
    throw new ApiError(
      400,
      'Preferred pickup time cannot exceed the food safety deadline.',
    )
  }

  const requirementForSafety = activeRequirement || {
    excludedAllergens: [],
    dietaryPreferences: [],
  }

  const allergenEval = evaluateAllergenSafety(donation, requirementForSafety)
  if (!allergenEval.safe) {
    throw new ApiError(400, allergenEval.conflictReason)
  }

  if (activeRequirement) {
    const dietaryEval = evaluateDietaryCompatibility(donation, activeRequirement)
    if (!dietaryEval.compatible) {
      throw new ApiError(400, dietaryEval.conflictReason)
    }
  }

  let createdRequest
  try {
    createdRequest = await Request.create({
      donation: donation._id,
      receiver: receiverId,
      requestedQuantity,
      beneficiaryCount,
      preferredPickupTime,
      message,
      status: 'pending',
      approvedQuantity: 0,
      pickupStatus: 'not_scheduled',
    })
  } catch (error) {
    if (error?.code === 11000) {
      throw new ApiError(
        409,
        'You already have an active pending or approved request for this donation.',
      )
    }
    throw error
  }

  await createdRequest.populate([
    { path: 'donation', select: SAFE_DONATION_PROJECTION },
    { path: 'receiver', select: SAFE_RECEIVER_PROJECTION },
  ])

  const orgDisplay =
    createdRequest.receiver?.organizationName || 'A community organization'

  await notifySafe({
    recipient: donation.donor,
    title: 'New Food Request Received',
    message: `${orgDisplay} requested ${requestedQuantity} ${donation.unit} from "${donation.foodName}".`,
    type: 'new_request',
    relatedDonation: donation._id,
    relatedRequest: createdRequest._id,
    eventKey: `new_request:${createdRequest._id}`,
  })

  return {
    request: formatRequestResponse(createdRequest, {
      includeExactPickup: false,
    }),
    allergenInfoStatus: allergenEval.allergenInfoStatus,
    allergenWarning: allergenEval.allergenWarning,
  }
}

/**
 * Lists paginated incoming requests for donations owned strictly by the authenticated donor.
 */
async function listIncomingRequestsForDonor(
  donorId,
  { page, limit, status, donationId, sortOrder },
) {
  const emptySummary = {
    total: 0,
    pending: 0,
    approved: 0,
    rejected: 0,
    cancelled: 0,
    expired: 0,
    completed: 0,
  }

  let targetDonationIds = []
  let allOwnedDonationIds = []

  if (donationId) {
    const [donation, ownedDonations] = await Promise.all([
      Donation.findById(donationId).select('donor').lean(),
      Donation.find({ donor: donorId }).select('_id').lean(),
    ])
    if (!donation) {
      throw new ApiError(404, 'Food donation not found.')
    }
    if (donation.donor.toString() !== donorId.toString()) {
      throw new ApiError(
        403,
        'You do not have permission to view incoming requests for this donation.',
      )
    }
    targetDonationIds = [donation._id]
    allOwnedDonationIds = ownedDonations.map((d) => d._id)
  } else {
    const ownedDonations = await Donation.find({ donor: donorId })
      .select('_id')
      .lean()
    targetDonationIds = ownedDonations.map((d) => d._id)
    allOwnedDonationIds = targetDonationIds
  }

  if (targetDonationIds.length === 0) {
    return {
      requests: [],
      summary: emptySummary,
      pagination: {
        total: 0,
        page,
        limit,
        totalPages: 1,
        hasNextPage: false,
        hasPrevPage: false,
      },
    }
  }

  const filter = { donation: { $in: targetDonationIds } }
  if (status) {
    filter.status = status
  }

  const skip = (page - 1) * limit

  const [requests, total, summaryAgg] = await Promise.all([
    Request.find(filter)
      .populate('donation', SAFE_DONATION_PROJECTION)
      .populate('receiver', SAFE_RECEIVER_PROJECTION)
      .sort(sortOrder)
      .skip(skip)
      .limit(limit),
    Request.countDocuments(filter),
    Request.aggregate([
      { $match: { donation: { $in: allOwnedDonationIds } } },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]),
  ])

  const summary = { ...emptySummary }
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
    requests: requests.map((reqDoc) =>
      formatRequestResponse(reqDoc, { includeExactPickup: true }),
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
 * Lists paginated requests submitted by the authenticated receiver.
 */
async function listMyRequestsForReceiver(
  receiverId,
  { page, limit, status, donationId, sortOrder },
) {
  const filter = { receiver: receiverId }
  if (status) filter.status = status
  if (donationId) filter.donation = donationId

  const skip = (page - 1) * limit

  const [requests, total, summaryAgg] = await Promise.all([
    Request.find(filter)
      .populate('donation', SAFE_DONATION_PROJECTION)
      .populate('receiver', SAFE_RECEIVER_PROJECTION)
      .sort(sortOrder)
      .skip(skip)
      .limit(limit),
    Request.countDocuments(filter),
    Request.aggregate([
      { $match: { receiver: receiverId } },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]),
  ])

  const summary = {
    total: 0,
    pending: 0,
    approved: 0,
    rejected: 0,
    cancelled: 0,
    expired: 0,
    completed: 0,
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
    requests: requests.map((reqDoc) =>
      formatRequestResponse(reqDoc, {
        includeExactPickup:
          reqDoc.status === 'approved' || reqDoc.status === 'completed',
      }),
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
 * Atomically approves (with full or split quantity allocation) or rejects a pending request
 * inside a MongoDB transaction where supported.
 */
async function decideOnIncomingRequest(
  requestId,
  donorId,
  { action, approvedQuantity, pickupNotes },
) {
  const now = new Date()

  const txResult = await runWithOptionalTransaction(async (session) => {
    const requestDoc = await Request.findById(requestId).session(session || null)
    if (!requestDoc) {
      throw new ApiError(404, 'Food request not found.')
    }

    const donation = await Donation.findById(requestDoc.donation).session(
      session || null,
    )
    if (!donation) {
      throw new ApiError(404, 'Associated food donation not found.')
    }

    if (donation.donor.toString() !== donorId.toString()) {
      throw new ApiError(
        403,
        'You do not have permission to decide on requests for this donation.',
      )
    }

    if (requestDoc.status !== 'pending') {
      throw new ApiError(
        400,
        `Only pending requests can be decided. Current status is "${requestDoc.status}".`,
      )
    }

    if (action === 'reject') {
      const rejected = await Request.findOneAndUpdate(
        { _id: requestDoc._id, status: 'pending' },
        {
          $set: {
            status: 'rejected',
            approvedQuantity: 0,
            pickupStatus: 'not_scheduled',
            pickupNotes,
          },
        },
        {
          returnDocument: 'after',
          session: session || undefined,
        },
      )

      if (!rejected) {
        throw new ApiError(
          409,
          'Request status changed concurrently and could not be rejected.',
        )
      }

      await rejected.populate([
        { path: 'donation', select: SAFE_DONATION_PROJECTION },
        { path: 'receiver', select: SAFE_RECEIVER_PROJECTION },
      ])

      const reasonSuffix = pickupNotes ? ` Note: ${pickupNotes}` : ''
      return {
        result: {
          request: formatRequestResponse(rejected, { includeExactPickup: true }),
        },
        notification: {
          recipient: requestDoc.receiver,
          title: 'Food Request Not Approved',
          message: `Your request for "${donation.foodName}" was declined by the donor.${reasonSuffix}`,
          type: 'request_rejected',
          relatedDonation: donation._id,
          relatedRequest: rejected._id,
          eventKey: `request_rejected:${rejected._id}`,
        },
      }
    }

    // Approval branch
    if (!['available', 'partially_reserved'].includes(donation.status)) {
      throw new ApiError(
        400,
        `Cannot approve request because donation status is "${donation.status}".`,
      )
    }

    if (donation.safetyDeadline.getTime() <= now.getTime()) {
      throw new ApiError(
        400,
        'Cannot approve request because the donation has passed its food safety deadline.',
      )
    }

    if (donation.pickupEndTime.getTime() <= now.getTime()) {
      throw new ApiError(
        400,
        'Cannot approve request because the donation pickup window has ended.',
      )
    }

    if (approvedQuantity > requestDoc.requestedQuantity + 1e-9) {
      throw new ApiError(
        400,
        `Approved quantity (${approvedQuantity}) cannot exceed requested quantity (${requestDoc.requestedQuantity}).`,
      )
    }

    if (approvedQuantity > donation.remainingQuantity + 1e-9) {
      throw new ApiError(
        400,
        `Insufficient remaining donation quantity (${donation.remainingQuantity} available) for approval of ${approvedQuantity}.`,
      )
    }

    const nextRemaining = Math.max(
      0,
      Math.round((donation.remainingQuantity - approvedQuantity) * 1e6) / 1e6,
    )
    const nextReserved =
      Math.round((donation.reservedQuantity + approvedQuantity) * 1e6) / 1e6
    const nextDonationStatus = nextRemaining <= 1e-9 ? 'reserved' : 'partially_reserved'

    const updatedDonation = await Donation.findOneAndUpdate(
      {
        _id: donation._id,
        status: { $in: ['available', 'partially_reserved'] },
        safetyDeadline: { $gt: now },
        remainingQuantity: donation.remainingQuantity,
      },
      {
        $set: {
          reservedQuantity: nextReserved,
          remainingQuantity: nextRemaining,
          status: nextDonationStatus,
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
        'Donation availability changed concurrently; please refresh and try again.',
      )
    }

    const approved = await Request.findOneAndUpdate(
      { _id: requestDoc._id, status: 'pending' },
      {
        $set: {
          status: 'approved',
          approvedQuantity,
          pickupStatus: 'not_scheduled',
          pickupNotes,
        },
      },
      {
        returnDocument: 'after',
        session: session || undefined,
      },
    )

    if (!approved) {
      throw new ApiError(
        409,
        'Request status changed concurrently and could not be approved.',
      )
    }

    await approved.populate([
      { path: 'donation', select: SAFE_DONATION_PROJECTION },
      { path: 'receiver', select: SAFE_RECEIVER_PROJECTION },
    ])

    const isPartial = approvedQuantity < requestDoc.requestedQuantity - 1e-9
    return {
      result: {
        request: formatRequestResponse(approved, { includeExactPickup: true }),
      },
      notification: {
        recipient: requestDoc.receiver,
        title: isPartial
          ? 'Food Request Partially Allocated'
          : 'Food Request Approved',
        message: isPartial
          ? `The donor allocated ${approvedQuantity} ${donation.unit} (out of ${requestDoc.requestedQuantity} requested) for "${donation.foodName}". Exact pickup details are now available.`
          : `Your request for ${approvedQuantity} ${donation.unit} of "${donation.foodName}" has been approved. Exact pickup details are now available.`,
        type: 'request_approved',
        relatedDonation: updatedDonation._id,
        relatedRequest: approved._id,
        eventKey: `request_approved:${approved._id}`,
      },
    }
  })

  await notifySafe(txResult.notification)
  return txResult.result
}

/**
 * Allows the owning receiver to cancel a pending or approved request, safely restoring
 * any allocated donation quantity inside a transaction.
 */
async function cancelRequestByReceiver(requestId, receiverId) {
  const now = new Date()

  const txResult = await runWithOptionalTransaction(async (session) => {
    const requestDoc = await Request.findById(requestId).session(session || null)
    if (!requestDoc) {
      throw new ApiError(404, 'Food request not found.')
    }

    if (requestDoc.receiver.toString() !== receiverId.toString()) {
      throw new ApiError(
        403,
        'You do not have permission to cancel this food request.',
      )
    }

    if (!['pending', 'approved'].includes(requestDoc.status)) {
      throw new ApiError(
        400,
        `Requests with status "${requestDoc.status}" cannot be cancelled.`,
      )
    }

    const activePickup = await PickupEvent.exists({
      request: requestDoc._id,
      status: { $in: ['in_progress', 'picked_up', 'handed_over'] },
    }).session(session || null)

    if (activePickup) {
      throw new ApiError(
        409,
        'Cannot cancel this request because food pickup is already in progress or completed.',
      )
    }

    const wasApproved = requestDoc.status === 'approved'
    const quantityToRestore = wasApproved ? requestDoc.approvedQuantity : 0

    const cancelledReq = await Request.findOneAndUpdate(
      {
        _id: requestDoc._id,
        receiver: receiverId,
        status: { $in: ['pending', 'approved'] },
      },
      {
        $set: {
          status: 'cancelled',
          approvedQuantity: 0,
          pickupStatus: 'failed',
          pickupNotes: 'Cancelled by receiver organization.',
        },
      },
      {
        returnDocument: 'after',
        session: session || undefined,
      },
    )

    if (!cancelledReq) {
      throw new ApiError(
        409,
        'Request status changed concurrently and could not be cancelled.',
      )
    }

    const donation = await Donation.findById(requestDoc.donation).session(
      session || null,
    )

    if (
      wasApproved &&
      donation &&
      quantityToRestore > 0 &&
      !['completed', 'expired', 'cancelled'].includes(donation.status) &&
      donation.safetyDeadline instanceof Date &&
      donation.safetyDeadline.getTime() > now.getTime()
    ) {
      const nextReserved = Math.max(
        0,
        Math.round((donation.reservedQuantity - quantityToRestore) * 1e6) / 1e6,
      )
      const nextRemaining = Math.min(
        donation.quantity,
        Math.round((donation.remainingQuantity + quantityToRestore) * 1e6) / 1e6,
      )

      const nextStatus = nextReserved <= 1e-9 ? 'available' : 'partially_reserved'

      await Donation.updateOne(
        {
          _id: donation._id,
          status: { $nin: ['completed', 'expired', 'cancelled'] },
          safetyDeadline: { $gt: now },
        },
        {
          $set: {
            reservedQuantity: nextReserved,
            remainingQuantity: nextRemaining,
            status: nextStatus,
          },
        },
        { session: session || undefined },
      )
    }

    await PickupEvent.updateMany(
      {
        request: cancelledReq._id,
        status: 'scheduled',
      },
      {
        $set: {
          status: 'cancelled',
          notes: 'Cancelled because the receiver cancelled their food request.',
        },
      },
      { session: session || undefined },
    )

    await cancelledReq.populate([
      { path: 'donation', select: SAFE_DONATION_PROJECTION },
      { path: 'receiver', select: SAFE_RECEIVER_PROJECTION },
    ])

    let notification = null
    if (donation) {
      notification = {
        recipient: donation.donor,
        title:
          wasApproved && quantityToRestore > 0
            ? 'Reserved Food Request Cancelled'
            : 'Food Request Cancelled',
        message:
          wasApproved && quantityToRestore > 0
            ? `A receiver cancelled their approved reservation (${quantityToRestore} ${donation.unit}) for "${donation.foodName}". That quantity has been released and is available again.`
            : `A receiver cancelled their pending request for "${donation.foodName}".`,
        type: 'request_cancelled',
        relatedDonation: donation._id,
        relatedRequest: cancelledReq._id,
        eventKey: `request_cancelled:receiver:${cancelledReq._id}`,
      }
    }

    return {
      result: {
        request: formatRequestResponse(cancelledReq, { includeExactPickup: false }),
      },
      notification,
    }
  })

  if (txResult.notification) {
    await notifySafe(txResult.notification)
  }

  return txResult.result
}

module.exports = {
  createFoodRequest,
  listIncomingRequestsForDonor,
  listMyRequestsForReceiver,
  decideOnIncomingRequest,
  cancelRequestByReceiver,
}
