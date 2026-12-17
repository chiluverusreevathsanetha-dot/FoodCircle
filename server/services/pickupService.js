const Donation = require('../models/Donation')
const Request = require('../models/Request')
const PickupEvent = require('../models/PickupEvent')
const ApiError = require('../utils/ApiError')
const { notifyBatchSafe } = require('./notificationService')
const { runWithOptionalTransaction } = require('../utils/transactionHelper')
const { buildApproximateLocationLabel } = require('./donationService')

const SAFE_DONATION_PROJECTION =
  'foodName category quantity unit reservedQuantity remainingQuantity status pickupAddress location pickupStartTime pickupEndTime safetyDeadline transportationPreference'
const SAFE_USER_PROJECTION =
  'fullName organizationName organizationType address profileImage'

const ACTIVE_PICKUP_STATUSES = PickupEvent.ACTIVE_PICKUP_STATUSES || [
  'scheduled',
  'in_progress',
  'picked_up',
]

function formatPickupParticipant(userDoc) {
  if (!userDoc) return null
  if (typeof userDoc === 'object' && userDoc._id) {
    return {
      id: userDoc._id,
      fullName: userDoc.fullName,
      organizationName: userDoc.organizationName || '',
      organizationType: userDoc.organizationType || '',
      approximateLocation: buildApproximateLocationLabel(userDoc.address),
      profileImage: userDoc.profileImage || '',
    }
  }
  return { id: userDoc }
}

function formatPickupResponse(pickupDoc) {
  const donationDoc = pickupDoc.donation
  const formattedDonation =
    donationDoc && typeof donationDoc === 'object' && donationDoc._id
      ? {
          id: donationDoc._id,
          foodName: donationDoc.foodName,
          category: donationDoc.category,
          quantity: donationDoc.quantity,
          unit: donationDoc.unit,
          status: donationDoc.status,
          pickupAddress: donationDoc.pickupAddress,
          ...(donationDoc.location?.coordinates
            ? {
                location: {
                  type: donationDoc.location.type,
                  coordinates: donationDoc.location.coordinates,
                },
              }
            : {}),
          pickupStartTime: donationDoc.pickupStartTime,
          pickupEndTime: donationDoc.pickupEndTime,
          safetyDeadline: donationDoc.safetyDeadline,
          transportationPreference: donationDoc.transportationPreference,
        }
      : { id: donationDoc }

  const requestDoc = pickupDoc.request
  const formattedRequest =
    requestDoc && typeof requestDoc === 'object' && requestDoc._id
      ? {
          id: requestDoc._id,
          requestedQuantity: requestDoc.requestedQuantity,
          approvedQuantity: requestDoc.approvedQuantity,
          beneficiaryCount: requestDoc.beneficiaryCount,
          status: requestDoc.status,
          pickupStatus: requestDoc.pickupStatus,
        }
      : { id: requestDoc }

  return {
    id: pickupDoc._id,
    donation: formattedDonation,
    request: formattedRequest,
    donor: formatPickupParticipant(pickupDoc.donor),
    receiver: formatPickupParticipant(pickupDoc.receiver),
    scheduledPickupTime: pickupDoc.scheduledPickupTime,
    actualPickupTime: pickupDoc.actualPickupTime || null,
    estimatedArrivalTime: pickupDoc.estimatedArrivalTime || null,
    transportationMethod: pickupDoc.transportationMethod,
    transportNotes: pickupDoc.transportNotes || '',
    status: pickupDoc.status,
    handoverConfirmation: {
      donorConfirmed: Boolean(pickupDoc.handoverConfirmation?.donorConfirmed),
      receiverConfirmed: Boolean(pickupDoc.handoverConfirmation?.receiverConfirmed),
      confirmedAt: pickupDoc.handoverConfirmation?.confirmedAt || null,
    },
    notes: pickupDoc.notes || '',
    createdAt: pickupDoc.createdAt,
    updatedAt: pickupDoc.updatedAt,
  }
}

function resolveTransportationMethod({
  donorPreference,
  requestedMethod,
  actorRole,
}) {
  if (
    donorPreference === 'donor_delivery' ||
    donorPreference === 'receiver_collection'
  ) {
    if (requestedMethod && requestedMethod !== donorPreference) {
      throw new ApiError(
        403,
        `Transportation method must match the donor's selected preference (${donorPreference}) and cannot be overridden.`,
      )
    }
    return donorPreference
  }

  // donorPreference === 'decide_later'
  if (actorRole === 'receiver') {
    if (requestedMethod === 'donor_delivery') {
      throw new ApiError(
        403,
        'Receivers cannot select donor delivery when the donor has not offered delivery.',
      )
    }
    return 'receiver_collection'
  }

  return requestedMethod || 'receiver_collection'
}

/**
 * Schedules a pickup event for an approved food request, respecting donor transportation
 * preference, donation pickup window, safety deadline, and duplicate prevention.
 */
async function schedulePickup(actorUser, payload) {
  const {
    requestId,
    scheduledPickupTime,
    estimatedArrivalTime,
    transportationMethod,
    transportNotes,
    notes,
  } = payload
  const now = new Date()

  if (
    actorUser.role === 'receiver' &&
    actorUser.organizationApprovalStatus !== 'approved'
  ) {
    throw new ApiError(
      403,
      'Only approved receiver organizations can schedule pickups.',
    )
  }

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

    const isDonorOwner = donation.donor.toString() === actorUser.id
    const isRequestReceiver = requestDoc.receiver.toString() === actorUser.id

    if (!isDonorOwner && !isRequestReceiver) {
      throw new ApiError(
        403,
        'Only the donation owner or approved receiver can schedule pickup for this request.',
      )
    }

    if (requestDoc.status !== 'approved') {
      throw new ApiError(
        400,
        `Pickup can only be scheduled for approved requests. Current request status is "${requestDoc.status}".`,
      )
    }

    if (!['available', 'partially_reserved', 'reserved'].includes(donation.status)) {
      throw new ApiError(
        400,
        `Cannot schedule pickup because donation status is "${donation.status}".`,
      )
    }

    if (donation.safetyDeadline.getTime() <= now.getTime()) {
      throw new ApiError(
        400,
        'Cannot schedule pickup because this donation has passed its food safety deadline.',
      )
    }

    if (scheduledPickupTime.getTime() <= now.getTime()) {
      throw new ApiError(400, 'Scheduled pickup time must be in the future.')
    }

    if (
      scheduledPickupTime.getTime() < donation.pickupStartTime.getTime() ||
      scheduledPickupTime.getTime() > donation.pickupEndTime.getTime()
    ) {
      throw new ApiError(
        400,
        'Scheduled pickup time must fall within the donation pickup window.',
      )
    }

    if (scheduledPickupTime.getTime() > donation.safetyDeadline.getTime()) {
      throw new ApiError(
        400,
        'Scheduled pickup time cannot exceed the food safety deadline.',
      )
    }

    if (estimatedArrivalTime) {
      if (estimatedArrivalTime.getTime() <= now.getTime()) {
        throw new ApiError(400, 'Estimated arrival time must be in the future.')
      }
      if (estimatedArrivalTime.getTime() > donation.safetyDeadline.getTime()) {
        throw new ApiError(
          400,
          'Estimated arrival time cannot exceed the food safety deadline.',
        )
      }
    }

    const resolvedMethod = resolveTransportationMethod({
      donorPreference: donation.transportationPreference,
      requestedMethod: transportationMethod,
      actorRole: isDonorOwner ? 'donor' : 'receiver',
    })

    const existingActivePickup = await PickupEvent.exists({
      request: requestDoc._id,
      status: { $in: ACTIVE_PICKUP_STATUSES },
    }).session(session || null)

    if (existingActivePickup) {
      throw new ApiError(
        409,
        'An active pickup schedule already exists for this request.',
      )
    }

    let createdPickup
    try {
      const [createdDoc] = await PickupEvent.create(
        [
          {
            donation: donation._id,
            request: requestDoc._id,
            donor: donation.donor,
            receiver: requestDoc.receiver,
            scheduledPickupTime,
            ...(estimatedArrivalTime ? { estimatedArrivalTime } : {}),
            transportationMethod: resolvedMethod,
            transportNotes,
            notes,
            status: 'scheduled',
            handoverConfirmation: {
              donorConfirmed: false,
              receiverConfirmed: false,
              confirmedAt: null,
            },
          },
        ],
        { session: session || undefined },
      )
      createdPickup = createdDoc
    } catch (error) {
      if (error?.code === 11000) {
        throw new ApiError(
          409,
          'An active pickup schedule already exists for this request.',
        )
      }
      throw error
    }

    await Request.updateOne(
      { _id: requestDoc._id },
      {
        $set: {
          pickupStatus: 'scheduled',
          ...(notes ? { pickupNotes: notes } : {}),
        },
      },
      { session: session || undefined },
    )

    await createdPickup.populate([
      { path: 'donation', select: SAFE_DONATION_PROJECTION },
      { path: 'request', select: 'requestedQuantity approvedQuantity beneficiaryCount status pickupStatus' },
      { path: 'donor', select: SAFE_USER_PROJECTION },
      { path: 'receiver', select: SAFE_USER_PROJECTION },
    ])

    const notifyRecipient = isDonorOwner ? requestDoc.receiver : donation.donor
    return {
      pickup: formatPickupResponse(createdPickup),
      notification: {
        recipient: notifyRecipient,
        title: 'Pickup Scheduled',
        message: `Pickup for "${donation.foodName}" has been scheduled for ${scheduledPickupTime.toISOString()} (${resolvedMethod.replace('_', ' ')}).`,
        type: 'pickup_reminder',
        relatedDonation: donation._id,
        relatedRequest: requestDoc._id,
        eventKey: `pickup_scheduled:${createdPickup._id}:${notifyRecipient}`,
      },
    }
  })

  await notifyBatchSafe([txResult.notification])
  return txResult.pickup
}

async function listPickupsForUser(actorUser, { page, limit, status, sortOrder }) {
  if (
    actorUser.role === 'receiver' &&
    actorUser.organizationApprovalStatus !== 'approved'
  ) {
    throw new ApiError(
      403,
      'Only approved receiver organizations can access pickup schedules.',
    )
  }

  const emptySummary = {
    total: 0,
    scheduled: 0,
    in_progress: 0,
    picked_up: 0,
    handed_over: 0,
    failed: 0,
    cancelled: 0,
  }

  const baseOwnerFilter = {}
  if (actorUser.role === 'donor') {
    baseOwnerFilter.donor = actorUser._id
  } else if (actorUser.role === 'receiver') {
    baseOwnerFilter.receiver = actorUser._id
  }

  const filter = { ...baseOwnerFilter }
  if (status) {
    filter.status = status
  }

  const skip = (page - 1) * limit

  const [pickups, total, summaryAgg] = await Promise.all([
    PickupEvent.find(filter)
      .populate('donation', SAFE_DONATION_PROJECTION)
      .populate(
        'request',
        'requestedQuantity approvedQuantity beneficiaryCount status pickupStatus',
      )
      .populate('donor', SAFE_USER_PROJECTION)
      .populate('receiver', SAFE_USER_PROJECTION)
      .sort(sortOrder)
      .skip(skip)
      .limit(limit),
    PickupEvent.countDocuments(filter),
    PickupEvent.aggregate([
      { $match: baseOwnerFilter },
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
    pickups: pickups.map(formatPickupResponse),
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

async function getPickupByIdForUser(pickupId, actorUser) {
  const pickup = await PickupEvent.findById(pickupId)
    .populate('donation', SAFE_DONATION_PROJECTION)
    .populate(
      'request',
      'requestedQuantity approvedQuantity beneficiaryCount status pickupStatus',
    )
    .populate('donor', SAFE_USER_PROJECTION)
    .populate('receiver', SAFE_USER_PROJECTION)

  if (!pickup) {
    throw new ApiError(404, 'Pickup event not found.')
  }

  const isDonor = pickup.donor?._id
    ? pickup.donor._id.toString() === actorUser.id
    : pickup.donor?.toString() === actorUser.id
  const isReceiver = pickup.receiver?._id
    ? pickup.receiver._id.toString() === actorUser.id
    : pickup.receiver?.toString() === actorUser.id
  const isAdmin = actorUser.role === 'admin'

  if (!isDonor && !isReceiver && !isAdmin) {
    throw new ApiError(403, 'You do not have permission to view this pickup.')
  }

  return formatPickupResponse(pickup)
}

/**
 * Transitions pickup status along valid non-handover lifecycle steps (in_progress, picked_up, failed, cancelled).
 */
async function updatePickupStatus(
  pickupId,
  actorUser,
  { status, actualPickupTime, notes, transportNotes },
) {
  const now = new Date()

  const txResult = await runWithOptionalTransaction(async (session) => {
    const pickup = await PickupEvent.findById(pickupId).session(session || null)
    if (!pickup) {
      throw new ApiError(404, 'Pickup event not found.')
    }

    const isDonor = pickup.donor.toString() === actorUser.id
    const isReceiver = pickup.receiver.toString() === actorUser.id
    if (!isDonor && !isReceiver) {
      throw new ApiError(
        403,
        'Only the participating donor or receiver can update pickup status.',
      )
    }

    if (['handed_over', 'cancelled', 'failed'].includes(pickup.status)) {
      throw new ApiError(
        400,
        `Cannot update pickup from terminal status "${pickup.status}".`,
      )
    }

    if (status === 'in_progress' && pickup.status !== 'scheduled') {
      throw new ApiError(
        400,
        'Only scheduled pickups can transition to in_progress.',
      )
    }

    if (
      status === 'picked_up' &&
      !['scheduled', 'in_progress'].includes(pickup.status)
    ) {
      throw new ApiError(
        400,
        'Pickup must be scheduled or in_progress before marking picked_up.',
      )
    }

    if (status === 'cancelled' && pickup.status === 'picked_up') {
      throw new ApiError(
        400,
        'Cannot cancel a pickup that has already been marked picked_up.',
      )
    }

    const effectiveActualPickupTime =
      status === 'picked_up' ? actualPickupTime || now : pickup.actualPickupTime

    if (
      status === 'picked_up' &&
      effectiveActualPickupTime.getTime() < pickup.scheduledPickupTime.getTime() &&
      !notes &&
      !transportNotes &&
      !pickup.notes &&
      !pickup.transportNotes
    ) {
      throw new ApiError(
        400,
        'Provide a reason in notes or transportNotes when recording actual pickup earlier than scheduledPickupTime.',
      )
    }

    pickup.status = status
    if (effectiveActualPickupTime) {
      pickup.actualPickupTime = effectiveActualPickupTime
    }
    if (notes) pickup.notes = notes
    if (transportNotes) pickup.transportNotes = transportNotes
    await pickup.save({ session: session || undefined })

    const requestPickupStatus =
      status === 'in_progress'
        ? 'scheduled'
        : status === 'picked_up'
          ? 'picked_up'
          : 'failed'

    await Request.updateOne(
      { _id: pickup.request },
      { $set: { pickupStatus: requestPickupStatus } },
      { session: session || undefined },
    )

    const otherPartyId = isDonor ? pickup.receiver : pickup.donor
    const donationDoc = await Donation.findById(pickup.donation)
      .select('foodName')
      .session(session || null)

    await pickup.populate([
      { path: 'donation', select: SAFE_DONATION_PROJECTION },
      {
        path: 'request',
        select:
          'requestedQuantity approvedQuantity beneficiaryCount status pickupStatus',
      },
      { path: 'donor', select: SAFE_USER_PROJECTION },
      { path: 'receiver', select: SAFE_USER_PROJECTION },
    ])

    return {
      pickup: formatPickupResponse(pickup),
      notification: {
        recipient: otherPartyId,
        title: `Pickup Status Updated: ${status.replace('_', ' ')}`,
        message: `Pickup for "${donationDoc?.foodName || 'Food Donation'}" is now marked as ${status.replace('_', ' ')}.`,
        type: 'pickup_reminder',
        relatedDonation: pickup.donation,
        relatedRequest: pickup.request,
        eventKey: `pickup_status:${pickup._id}:${status}`,
      },
    }
  })

  await notifyBatchSafe([txResult.notification])
  return txResult.pickup
}

/**
 * Records donor or receiver handover confirmation and completes handover/request/donation
 * atomically once BOTH donorConfirmed and receiverConfirmed are true.
 */
async function confirmHandover(pickupId, actorUser, { notes = '' } = {}) {
  const now = new Date()

  if (actorUser.role === 'admin') {
    throw new ApiError(
      403,
      'Administrators cannot confirm or falsely complete food handovers.',
    )
  }

  const txResult = await runWithOptionalTransaction(async (session) => {
    const pickup = await PickupEvent.findById(pickupId).session(session || null)
    if (!pickup) {
      throw new ApiError(404, 'Pickup event not found.')
    }

    const isDonor = pickup.donor.toString() === actorUser.id
    const isReceiver = pickup.receiver.toString() === actorUser.id
    if (!isDonor && !isReceiver) {
      throw new ApiError(
        403,
        'Only the participating donor or receiver can confirm food handover.',
      )
    }

    if (['cancelled', 'failed', 'handed_over'].includes(pickup.status)) {
      throw new ApiError(
        400,
        `Handover cannot be confirmed for a pickup with status "${pickup.status}".`,
      )
    }

    const donation = await Donation.findById(pickup.donation).session(
      session || null,
    )
    if (!donation) {
      throw new ApiError(404, 'Associated donation not found.')
    }

    if (isDonor && pickup.handoverConfirmation?.donorConfirmed) {
      throw new ApiError(400, 'Donor has already confirmed this handover.')
    }

    if (isReceiver && pickup.handoverConfirmation?.receiverConfirmed) {
      throw new ApiError(400, 'Receiver has already confirmed this handover.')
    }

    if (isDonor) {
      pickup.handoverConfirmation.donorConfirmed = true
    } else {
      pickup.handoverConfirmation.receiverConfirmed = true
    }

    if (notes) {
      pickup.notes = notes
    }

    const bothConfirmed =
      Boolean(pickup.handoverConfirmation.donorConfirmed) &&
      Boolean(pickup.handoverConfirmation.receiverConfirmed)

    let notificationsToCreate = []

    if (bothConfirmed) {
      pickup.handoverConfirmation.confirmedAt = now
      if (!pickup.actualPickupTime) {
        if (now.getTime() < pickup.scheduledPickupTime.getTime() && !pickup.notes && !pickup.transportNotes) {
          pickup.notes = 'Confirmed completed handover ahead of scheduled time.'
        }
        pickup.actualPickupTime = now
      }
      pickup.status = 'handed_over'
      await pickup.save({ session: session || undefined })

      await Request.updateOne(
        { _id: pickup.request },
        {
          $set: {
            status: 'completed',
            pickupStatus: 'handed_over',
          },
        },
        { session: session || undefined },
      )

      const remainingOpenRequests = await Request.countDocuments({
        donation: donation._id,
        status: { $in: ['pending', 'approved'] },
      }).session(session || null)

      if (
        donation.remainingQuantity <= 1e-9 &&
        remainingOpenRequests === 0 &&
        !['cancelled', 'expired', 'completed'].includes(donation.status)
      ) {
        await Donation.updateOne(
          { _id: donation._id },
          { $set: { status: 'completed' } },
          { session: session || undefined },
        )
      }

      notificationsToCreate = [
        {
          recipient: pickup.donor,
          title: 'Food Handover Completed',
          message: `Both parties confirmed handover for "${donation.foodName}". Thank you for rescuing food with FoodCircle.`,
          type: 'pickup_completed',
          relatedDonation: donation._id,
          relatedRequest: pickup.request,
          eventKey: `pickup_completed:${pickup._id}:${pickup.donor}`,
        },
        {
          recipient: pickup.receiver,
          title: 'Food Handover Completed',
          message: `Handover for "${donation.foodName}" has been confirmed and marked completed.`,
          type: 'pickup_completed',
          relatedDonation: donation._id,
          relatedRequest: pickup.request,
          eventKey: `pickup_completed:${pickup._id}:${pickup.receiver}`,
        },
      ]
    } else {
      await pickup.save({ session: session || undefined })

      const otherPartyId = isDonor ? pickup.receiver : pickup.donor
      const actorLabel = isDonor ? 'The donor' : 'The receiver organization'

      notificationsToCreate = [
        {
          recipient: otherPartyId,
          title: 'Handover Confirmation Requested',
          message: `${actorLabel} confirmed handover for "${donation.foodName}". Please submit your confirmation to complete the handover.`,
          type: 'pickup_reminder',
          relatedDonation: donation._id,
          relatedRequest: pickup.request,
          eventKey: `handover_requested:${pickup._id}:${isDonor ? 'donor' : 'receiver'}`,
        },
      ]
    }

    await pickup.populate([
      { path: 'donation', select: SAFE_DONATION_PROJECTION },
      {
        path: 'request',
        select:
          'requestedQuantity approvedQuantity beneficiaryCount status pickupStatus',
      },
      { path: 'donor', select: SAFE_USER_PROJECTION },
      { path: 'receiver', select: SAFE_USER_PROJECTION },
    ])

    return {
      result: {
        completed: bothConfirmed,
        pickup: formatPickupResponse(pickup),
      },
      notificationsToCreate,
    }
  })

  await notifyBatchSafe(txResult.notificationsToCreate)
  return txResult.result
}

module.exports = {
  schedulePickup,
  listPickupsForUser,
  getPickupByIdForUser,
  updatePickupStatus,
  confirmHandover,
}
