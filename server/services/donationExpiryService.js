const Donation = require('../models/Donation')
const Request = require('../models/Request')
const PickupEvent = require('../models/PickupEvent')
const Notification = require('../models/Notification')
const { runWithOptionalTransaction } = require('../utils/transactionHelper')

const EXPIRABLE_DONATION_STATUSES = [
  'draft',
  'available',
  'partially_reserved',
  'reserved',
]

const DEFAULT_EXPIRY_INTERVAL_MS = 60 * 1000
const SCHEDULER_KEY = '__sharebiteDonationExpiryScheduler'

function getSchedulerRegistry() {
  if (!globalThis[SCHEDULER_KEY]) {
    globalThis[SCHEDULER_KEY] = {
      timer: null,
      isRunning: false,
      intervalMs: DEFAULT_EXPIRY_INTERVAL_MS,
    }
  }
  return globalThis[SCHEDULER_KEY]
}

/**
 * Atomically expires one donation past its safetyDeadline, updates open requests/pickups,
 * and inserts non-duplicated persistent notifications for affected donors and receivers.
 */
async function expireSingleDonation(donationId, now = new Date()) {
  return runWithOptionalTransaction(async (session) => {
    const existing = await Donation.findOne({
      _id: donationId,
      status: { $in: EXPIRABLE_DONATION_STATUSES },
      safetyDeadline: { $lte: now },
    }).session(session || null)

    if (!existing) {
      return null
    }

    const previousStatus = existing.status

    const claimedDonation = await Donation.findOneAndUpdate(
      {
        _id: donationId,
        status: previousStatus,
        safetyDeadline: { $lte: now },
      },
      {
        $set: {
          status: 'expired',
          expiredAt: now,
          reservedQuantity: 0,
          remainingQuantity: 0,
        },
      },
      {
        returnDocument: 'after',
        session: session || undefined,
      },
    )

    if (!claimedDonation) {
      return null
    }

    const openRequests = await Request.find({
      donation: claimedDonation._id,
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
            status: 'expired',
            approvedQuantity: 0,
            pickupStatus: 'failed',
            pickupNotes: 'Donation expired after passing its food safety deadline.',
          },
        },
        { session: session || undefined },
      )
    }

    const pickupUpdateResult = await PickupEvent.updateMany(
      {
        donation: claimedDonation._id,
        status: { $in: ['scheduled', 'in_progress'] },
      },
      {
        $set: {
          status: 'failed',
          notes: 'Pickup closed because the donation passed its food safety deadline.',
        },
      },
      { session: session || undefined },
    )

    const notificationsToCreate = []

    if (previousStatus !== 'draft') {
      notificationsToCreate.push({
        recipient: claimedDonation.donor,
        title: 'Food Donation Expired',
        message: `Your donation "${claimedDonation.foodName}" has passed its food safety deadline and has been marked as expired.`,
        type: 'donation_expired',
        relatedDonation: claimedDonation._id,
        relatedRequest: null,
        isRead: false,
        readAt: null,
      })
    }

    const seenReceivers = new Set()
    for (const reqDoc of openRequests) {
      const receiverIdStr = reqDoc.receiver.toString()
      if (seenReceivers.has(receiverIdStr)) continue
      seenReceivers.add(receiverIdStr)

      notificationsToCreate.push({
        recipient: reqDoc.receiver,
        title: 'Requested Donation Expired',
        message: `The food donation "${claimedDonation.foodName}" passed its food safety deadline and is no longer available.`,
        type: 'donation_expired',
        relatedDonation: claimedDonation._id,
        relatedRequest: reqDoc._id,
        isRead: false,
        readAt: null,
      })
    }

    if (notificationsToCreate.length > 0) {
      await Notification.insertMany(notificationsToCreate, {
        session: session || undefined,
      })
    }

    return {
      donationId: claimedDonation._id.toString(),
      previousStatus,
      expiredRequestsCount: affectedRequestIds.length,
      failedPickupsCount: pickupUpdateResult.modifiedCount || 0,
      notificationsCreated: notificationsToCreate.length,
    }
  })
}

/**
 * Scans for all non-completed, non-cancelled donations whose safetyDeadline <= now
 * and safely transitions them to expired. Safe to invoke repeatedly.
 */
async function processExpiredDonations({ now = new Date(), batchSize = 50 } = {}) {
  const registry = getSchedulerRegistry()
  if (registry.isRunning) {
    return {
      skipped: true,
      processedCount: 0,
      expiredDonationIds: [],
      expiredRequestsCount: 0,
      notificationsCreated: 0,
    }
  }

  registry.isRunning = true
  try {
    const candidates = await Donation.find({
      status: { $in: EXPIRABLE_DONATION_STATUSES },
      safetyDeadline: { $lte: now },
    })
      .select('_id')
      .sort({ safetyDeadline: 1 })
      .limit(batchSize)
      .lean()

    const expiredDonationIds = []
    let expiredRequestsCount = 0
    let notificationsCreated = 0

    for (const candidate of candidates) {
      const outcome = await expireSingleDonation(candidate._id, now)
      if (outcome) {
        expiredDonationIds.push(outcome.donationId)
        expiredRequestsCount += outcome.expiredRequestsCount
        notificationsCreated += outcome.notificationsCreated
      }
    }

    return {
      skipped: false,
      processedCount: expiredDonationIds.length,
      expiredDonationIds,
      expiredRequestsCount,
      notificationsCreated,
    }
  } finally {
    registry.isRunning = false
  }
}

/**
 * Starts a single global recurring expiry scheduler (safe against duplicate imports/reloads).
 */
function startDonationExpiryScheduler(intervalMs = DEFAULT_EXPIRY_INTERVAL_MS) {
  const registry = getSchedulerRegistry()
  if (registry.timer) {
    return registry.timer
  }

  const safeInterval =
    Number.isFinite(intervalMs) && intervalMs >= 5000
      ? intervalMs
      : DEFAULT_EXPIRY_INTERVAL_MS

  registry.intervalMs = safeInterval
  registry.timer = setInterval(() => {
    processExpiredDonations().catch((error) => {
      console.error('Donation expiry scheduler error:', error.message)
    })
  }, safeInterval)

  if (typeof registry.timer.unref === 'function') {
    registry.timer.unref()
  }

  return registry.timer
}

/**
 * Stops the active recurring expiry scheduler cleanly.
 */
function stopDonationExpiryScheduler() {
  const registry = getSchedulerRegistry()
  if (registry.timer) {
    clearInterval(registry.timer)
    registry.timer = null
  }
}

module.exports = {
  EXPIRABLE_DONATION_STATUSES,
  expireSingleDonation,
  processExpiredDonations,
  startDonationExpiryScheduler,
  stopDonationExpiryScheduler,
}
