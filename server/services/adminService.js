const User = require('../models/User')
const Donation = require('../models/Donation')
const Request = require('../models/Request')
const PickupEvent = require('../models/PickupEvent')
const Review = require('../models/Review')
const FoodRequirement = require('../models/FoodRequirement')
const AdminAuditLog = require('../models/AdminAuditLog')
const { notifySafe } = require('./notificationService')
const { recordAdminAuditLogSafe } = require('./auditLogService')
const { buildRatingSummaryForUser } = require('./reviewService')
const ApiError = require('../utils/ApiError')

const SAFE_PARTICIPANT_SELECT =
  'fullName email role phone organizationName organizationType organizationApprovalStatus accountStatus isEmailVerified'

function escapeRegex(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

function buildPagination(total, page, limit) {
  const totalPages = total > 0 ? Math.ceil(total / limit) : 0
  return {
    total,
    page,
    limit,
    totalPages,
    hasNextPage: page < totalPages,
    hasPrevPage: page > 1,
  }
}

function formatSafeAdminUser(userDoc) {
  return {
    id: String(userDoc._id),
    fullName: userDoc.fullName || '',
    email: userDoc.email || '',
    role: userDoc.role,
    phone: userDoc.phone || '',
    profileImage: userDoc.profileImage || '',
    organizationName: userDoc.organizationName || '',
    organizationType: userDoc.organizationType || '',
    organizationApprovalStatus: userDoc.organizationApprovalStatus || 'not_submitted',
    address: userDoc.address || '',
    isEmailVerified: Boolean(userDoc.isEmailVerified),
    accountStatus: userDoc.accountStatus,
    createdAt: userDoc.createdAt,
    updatedAt: userDoc.updatedAt,
  }
}

function formatSafeAdminDonation(donationDoc) {
  const donorObj =
    donationDoc.donor && typeof donationDoc.donor === 'object'
      ? donationDoc.donor
      : null

  return {
    id: String(donationDoc._id),
    foodName: donationDoc.foodName,
    category: donationDoc.category,
    description: donationDoc.description || '',
    quantity: donationDoc.quantity,
    reservedQuantity: donationDoc.reservedQuantity,
    remainingQuantity: donationDoc.remainingQuantity,
    unit: donationDoc.unit,
    foodType: donationDoc.foodType,
    status: donationDoc.status,
    moderationStatus: donationDoc.moderationStatus || 'active',
    moderatedBy: donationDoc.moderatedBy ? String(donationDoc.moderatedBy) : null,
    moderatedAt: donationDoc.moderatedAt || null,
    moderationReason: donationDoc.moderationReason || '',
    preparedAt: donationDoc.preparedAt || null,
    safetyDeadline: donationDoc.safetyDeadline,
    pickupStartTime: donationDoc.pickupStartTime,
    pickupEndTime: donationDoc.pickupEndTime,
    transportationPreference: donationDoc.transportationPreference,
    pickupAddress: donationDoc.pickupAddress,
    cancelledAt: donationDoc.cancelledAt || null,
    cancellationReason: donationDoc.cancellationReason || '',
    expiredAt: donationDoc.expiredAt || null,
    donor: donorObj
      ? {
          id: String(donorObj._id),
          fullName: donorObj.fullName || '',
          organizationName: donorObj.organizationName || '',
          organizationType: donorObj.organizationType || '',
          role: donorObj.role || 'donor',
          accountStatus: donorObj.accountStatus || '',
        }
      : donationDoc.donor
        ? String(donationDoc.donor)
        : null,
    createdAt: donationDoc.createdAt,
    updatedAt: donationDoc.updatedAt,
  }
}

function formatSafeAdminRequest(reqDoc) {
  const donationObj =
    reqDoc.donation && typeof reqDoc.donation === 'object'
      ? reqDoc.donation
      : null
  const receiverObj =
    reqDoc.receiver && typeof reqDoc.receiver === 'object'
      ? reqDoc.receiver
      : null

  return {
    id: String(reqDoc._id),
    status: reqDoc.status,
    pickupStatus: reqDoc.pickupStatus,
    requestedQuantity: reqDoc.requestedQuantity,
    approvedQuantity: reqDoc.approvedQuantity,
    beneficiaryCount: reqDoc.beneficiaryCount,
    preferredPickupTime: reqDoc.preferredPickupTime,
    message: reqDoc.message || '',
    pickupNotes: reqDoc.pickupNotes || '',
    donation: donationObj
      ? {
          id: String(donationObj._id),
          foodName: donationObj.foodName || '',
          category: donationObj.category || '',
          unit: donationObj.unit || '',
          status: donationObj.status || '',
          moderationStatus: donationObj.moderationStatus || 'active',
          safetyDeadline: donationObj.safetyDeadline || null,
          donor:
            donationObj.donor && typeof donationObj.donor === 'object'
              ? {
                  id: String(donationObj.donor._id),
                  fullName: donationObj.donor.fullName || '',
                  organizationName: donationObj.donor.organizationName || '',
                }
              : donationObj.donor
                ? String(donationObj.donor)
                : null,
        }
      : reqDoc.donation
        ? String(reqDoc.donation)
        : null,
    receiver: receiverObj
      ? {
          id: String(receiverObj._id),
          fullName: receiverObj.fullName || '',
          organizationName: receiverObj.organizationName || '',
          organizationType: receiverObj.organizationType || '',
          organizationApprovalStatus: receiverObj.organizationApprovalStatus || '',
          accountStatus: receiverObj.accountStatus || '',
        }
      : reqDoc.receiver
        ? String(reqDoc.receiver)
        : null,
    createdAt: reqDoc.createdAt,
    updatedAt: reqDoc.updatedAt,
  }
}

function formatSafeAdminPickup(pickupDoc) {
  const donorObj =
    pickupDoc.donor && typeof pickupDoc.donor === 'object'
      ? pickupDoc.donor
      : null
  const receiverObj =
    pickupDoc.receiver && typeof pickupDoc.receiver === 'object'
      ? pickupDoc.receiver
      : null
  const donationObj =
    pickupDoc.donation && typeof pickupDoc.donation === 'object'
      ? pickupDoc.donation
      : null
  const requestObj =
    pickupDoc.request && typeof pickupDoc.request === 'object'
      ? pickupDoc.request
      : null

  return {
    id: String(pickupDoc._id),
    status: pickupDoc.status,
    scheduledPickupTime: pickupDoc.scheduledPickupTime,
    estimatedArrivalTime: pickupDoc.estimatedArrivalTime || null,
    actualPickupTime: pickupDoc.actualPickupTime || null,
    transportationMethod: pickupDoc.transportationMethod,
    transportNotes: pickupDoc.transportNotes || '',
    notes: pickupDoc.notes || '',
    handoverConfirmation: {
      donorConfirmed: Boolean(pickupDoc.handoverConfirmation?.donorConfirmed),
      receiverConfirmed: Boolean(
        pickupDoc.handoverConfirmation?.receiverConfirmed,
      ),
      confirmedAt: pickupDoc.handoverConfirmation?.confirmedAt || null,
    },
    donor: donorObj
      ? {
          id: String(donorObj._id),
          fullName: donorObj.fullName || '',
          organizationName: donorObj.organizationName || '',
          accountStatus: donorObj.accountStatus || '',
        }
      : pickupDoc.donor
        ? String(pickupDoc.donor)
        : null,
    receiver: receiverObj
      ? {
          id: String(receiverObj._id),
          fullName: receiverObj.fullName || '',
          organizationName: receiverObj.organizationName || '',
          organizationType: receiverObj.organizationType || '',
          accountStatus: receiverObj.accountStatus || '',
        }
      : pickupDoc.receiver
        ? String(pickupDoc.receiver)
        : null,
    donation: donationObj ? formatSafeAdminDonation(donationObj) : null,
    request: requestObj
      ? {
          id: String(requestObj._id),
          requestedQuantity: requestObj.requestedQuantity,
          approvedQuantity: requestObj.approvedQuantity,
          beneficiaryCount: requestObj.beneficiaryCount,
          preferredPickupTime: requestObj.preferredPickupTime,
          status: requestObj.status,
          pickupStatus: requestObj.pickupStatus,
          createdAt: requestObj.createdAt,
          updatedAt: requestObj.updatedAt,
        }
      : null,
    createdAt: pickupDoc.createdAt,
    updatedAt: pickupDoc.updatedAt,
  }
}

/**
 * Lists users with role, status, verification, search, and pagination.
 */
async function listUsersForAdmin({
  page,
  limit,
  role,
  accountStatus,
  isEmailVerified,
  search,
}) {
  const filter = {}
  if (role) filter.role = role
  if (accountStatus) filter.accountStatus = accountStatus
  if (typeof isEmailVerified === 'boolean') {
    filter.isEmailVerified = isEmailVerified
  }

  if (search) {
    const pattern = new RegExp(escapeRegex(search), 'i')
    filter.$or = [
      { fullName: pattern },
      { email: pattern },
      { organizationName: pattern },
    ]
  }

  const skip = (page - 1) * limit
  const [total, users] = await Promise.all([
    User.countDocuments(filter),
    User.find(filter)
      .select('-password -__v -tokenVersion')
      .sort({ createdAt: -1, _id: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
  ])

  return {
    users: users.map(formatSafeAdminUser),
    pagination: buildPagination(total, page, limit),
  }
}

/**
 * Returns safe profile and relevant platform activity metrics for a single user.
 */
async function getUserDetailsForAdmin(userId) {
  const user = await User.findById(userId)
    .select('-password -__v -tokenVersion')
    .lean()

  if (!user) {
    throw new ApiError(404, 'User not found.')
  }

  const [
    donationsCreated,
    donationsCompleted,
    requestsSubmitted,
    requestsCompleted,
    pickupsAsDonor,
    pickupsAsReceiver,
    activeRequirement,
    ratingSummary,
    recentAuditCount,
  ] = await Promise.all([
    user.role === 'donor' ? Donation.countDocuments({ donor: user._id }) : 0,
    user.role === 'donor'
      ? Donation.countDocuments({ donor: user._id, status: 'completed' })
      : 0,
    user.role === 'receiver'
      ? Request.countDocuments({ receiver: user._id })
      : 0,
    user.role === 'receiver'
      ? Request.countDocuments({ receiver: user._id, status: 'completed' })
      : 0,
    user.role === 'donor' ? PickupEvent.countDocuments({ donor: user._id }) : 0,
    user.role === 'receiver'
      ? PickupEvent.countDocuments({ receiver: user._id })
      : 0,
    user.role === 'receiver'
      ? FoodRequirement.exists({ receiver: user._id, isActive: true })
      : null,
    buildRatingSummaryForUser(user._id),
    AdminAuditLog.countDocuments({ targetId: user._id }),
  ])

  return {
    user: formatSafeAdminUser(user),
    activitySummary: {
      donationsCreated,
      donationsCompleted,
      requestsSubmitted,
      requestsCompleted,
      pickupsParticipated: pickupsAsDonor + pickupsAsReceiver,
      hasActiveFoodRequirement: Boolean(activeRequirement),
      ratingSummary,
      auditRecordsCount: recentAuditCount,
    },
  }
}

/**
 * Suspends or reactivates an eligible user account while protecting admin continuity and verification/approval rules.
 */
async function updateUserAccountStatusByAdmin({
  targetUserId,
  adminUser,
  accountStatus,
  reason,
}) {
  if (String(targetUserId) === String(adminUser._id)) {
    throw new ApiError(
      403,
      'Administrators cannot suspend or change their own account status.',
    )
  }

  const targetUser = await User.findById(targetUserId).select('-password -__v')
  if (!targetUser) {
    throw new ApiError(404, 'User not found.')
  }

  const previousStatus = targetUser.accountStatus

  if (accountStatus === previousStatus) {
    throw new ApiError(
      400,
      `User account is already "${previousStatus}".`,
    )
  }

  if (accountStatus === 'suspended') {
    if (targetUser.role === 'admin' && previousStatus === 'active') {
      const otherActiveAdmins = await User.countDocuments({
        _id: { $ne: targetUser._id },
        role: 'admin',
        accountStatus: 'active',
        isEmailVerified: true,
      })

      if (otherActiveAdmins < 1) {
        throw new ApiError(
          400,
          'Cannot suspend the last active administrator account.',
        )
      }
    }

    targetUser.accountStatus = 'suspended'
    targetUser.tokenVersion =
      (Number.isInteger(targetUser.tokenVersion) ? targetUser.tokenVersion : 0) +
      1
  } else if (accountStatus === 'active') {
    if (!targetUser.isEmailVerified) {
      throw new ApiError(
        400,
        'Cannot activate an account whose email address has not been verified.',
      )
    }

    if (
      targetUser.role === 'receiver' &&
      targetUser.organizationApprovalStatus !== 'approved'
    ) {
      throw new ApiError(
        400,
        'Receiver accounts require organization approval before account activation.',
      )
    }

    targetUser.accountStatus = 'active'
  }

  await targetUser.save()

  const actionType =
    accountStatus === 'suspended' ? 'user_suspended' : 'user_reactivated'
  const effectiveReason =
    reason ||
    (accountStatus === 'active' ? 'Account reactivated by administrator.' : '')

  await Promise.all([
    notifySafe({
      recipient: targetUser._id,
      title:
        accountStatus === 'suspended'
          ? 'Account Suspended'
          : 'Account Reactivated',
      message:
        accountStatus === 'suspended'
          ? `Your FoodCircle account has been suspended by an administrator. Reason: ${effectiveReason}`
          : 'Your FoodCircle account has been reactivated by an administrator.',
      type: 'system_announcement',
      eventKey: `admin_user_status:${targetUser._id}:${accountStatus}:${Date.now()}`,
    }),
    recordAdminAuditLogSafe({
      adminId: adminUser._id,
      actionType,
      targetType: 'User',
      targetId: targetUser._id,
      targetSummary: `${targetUser.fullName} (${targetUser.role})`,
      reason: effectiveReason,
      previousState: { accountStatus: previousStatus },
      newState: { accountStatus: targetUser.accountStatus },
    }),
  ])

  return {
    message:
      accountStatus === 'suspended'
        ? 'User account suspended successfully.'
        : 'User account reactivated successfully.',
    user: formatSafeAdminUser(targetUser),
  }
}

/**
 * Lists donations with filters for status, category, donor, expiry state, and foodName search.
 */
async function listDonationsForAdmin({
  page,
  limit,
  status,
  category,
  moderationStatus,
  donorId,
  expiryFilter,
  search,
}) {
  const now = new Date()
  const filter = {}

  if (status) filter.status = status
  if (category) filter.category = category
  if (moderationStatus) filter.moderationStatus = moderationStatus
  if (donorId) filter.donor = donorId

  if (expiryFilter === 'expired') {
    filter.$or = [{ status: 'expired' }, { safetyDeadline: { $lte: now } }]
  } else if (expiryFilter === 'active') {
    filter.safetyDeadline = { $gt: now }
  } else if (expiryFilter === 'expiring_soon') {
    const soonThreshold = new Date(now.getTime() + 6 * 60 * 60 * 1000)
    filter.safetyDeadline = { $gt: now, $lte: soonThreshold }
    filter.status = { $in: ['available', 'partially_reserved', 'reserved'] }
  }

  if (search) {
    const pattern = new RegExp(escapeRegex(search), 'i')
    filter.foodName = pattern
  }

  const skip = (page - 1) * limit
  const [total, docs] = await Promise.all([
    Donation.countDocuments(filter),
    Donation.find(filter)
      .populate(
        'donor',
        'fullName organizationName organizationType role accountStatus',
      )
      .sort({ createdAt: -1, _id: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
  ])

  return {
    donations: docs.map(formatSafeAdminDonation),
    pagination: buildPagination(total, page, limit),
  }
}

/**
 * Returns full donation details along with associated request and pickup history.
 */
async function getDonationHistoryForAdmin(donationId) {
  const donation = await Donation.findById(donationId)
    .populate(
      'donor',
      'fullName organizationName organizationType role accountStatus',
    )
    .lean()

  if (!donation) {
    throw new ApiError(404, 'Food donation not found.')
  }

  const [requests, pickups] = await Promise.all([
    Request.find({ donation: donation._id })
      .populate('receiver', SAFE_PARTICIPANT_SELECT)
      .sort({ createdAt: -1 })
      .lean(),
    PickupEvent.find({ donation: donation._id })
      .populate('donor', 'fullName organizationName accountStatus')
      .populate(
        'receiver',
        'fullName organizationName organizationType accountStatus',
      )
      .sort({ createdAt: -1 })
      .lean(),
  ])

  return {
    donation: formatSafeAdminDonation(donation),
    requests: requests.map(formatSafeAdminRequest),
    pickups: pickups.map(formatSafeAdminPickup),
  }
}

/**
 * Moderates a donation (active, flagged, removed) without modifying quantities or safety deadlines.
 */
async function moderateDonationByAdmin({
  donationId,
  adminUser,
  moderationStatus,
  reason,
}) {
  const donation = await Donation.findById(donationId).populate(
    'donor',
    'fullName organizationName organizationType role accountStatus',
  )

  if (!donation) {
    throw new ApiError(404, 'Food donation not found.')
  }

  const previousModerationStatus = donation.moderationStatus || 'active'

  donation.moderationStatus = moderationStatus
  donation.moderatedBy = adminUser._id
  donation.moderatedAt = new Date()
  donation.moderationReason = reason

  await donation.save()

  const donorId = donation.donor?._id || donation.donor

  await Promise.all([
    notifySafe({
      recipient: donorId,
      title: `Donation Moderation Update: ${donation.foodName}`,
      message:
        moderationStatus === 'active'
          ? `Your food donation "${donation.foodName}" moderation status was restored to active. Note: ${reason}`
          : `Your food donation "${donation.foodName}" has been marked "${moderationStatus}" by a platform administrator. Reason: ${reason}`,
      type: 'system_announcement',
      relatedDonation: donation._id,
      eventKey: `admin_donation_mod:${donation._id}:${moderationStatus}:${donation.moderatedAt.getTime()}`,
    }),
    recordAdminAuditLogSafe({
      adminId: adminUser._id,
      actionType: 'donation_moderated',
      targetType: 'Donation',
      targetId: donation._id,
      targetSummary: `${donation.foodName} (${donation.category})`,
      reason,
      previousState: { moderationStatus: previousModerationStatus },
      newState: { moderationStatus },
    }),
  ])

  return {
    message: `Donation moderation status updated to "${moderationStatus}".`,
    donation: formatSafeAdminDonation(donation),
  }
}

/**
 * Lists requests for admin read-only monitoring with status and date filtering.
 */
async function listRequestsForAdmin({
  page,
  limit,
  status,
  pickupStatus,
  donationId,
  receiverId,
  dateFrom,
  dateTo,
}) {
  const filter = {}
  if (status) filter.status = status
  if (pickupStatus) filter.pickupStatus = pickupStatus
  if (donationId) filter.donation = donationId
  if (receiverId) filter.receiver = receiverId

  if (dateFrom || dateTo) {
    filter.createdAt = {}
    if (dateFrom) filter.createdAt.$gte = dateFrom
    if (dateTo) filter.createdAt.$lte = dateTo
  }

  const skip = (page - 1) * limit
  const [total, docs] = await Promise.all([
    Request.countDocuments(filter),
    Request.find(filter)
      .populate({
        path: 'donation',
        select: 'foodName category unit status moderationStatus safetyDeadline donor',
        populate: { path: 'donor', select: 'fullName organizationName' },
      })
      .populate('receiver', SAFE_PARTICIPANT_SELECT)
      .sort({ createdAt: -1, _id: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
  ])

  return {
    requests: docs.map(formatSafeAdminRequest),
    pagination: buildPagination(total, page, limit),
  }
}

/**
 * Lists pickup events for admin read-only monitoring with status and date filtering.
 */
async function listPickupsForAdmin({
  page,
  limit,
  status,
  dateField,
  dateFrom,
  dateTo,
}) {
  const filter = {}
  if (status) filter.status = status

  if (dateFrom || dateTo) {
    filter[dateField] = {}
    if (dateFrom) filter[dateField].$gte = dateFrom
    if (dateTo) filter[dateField].$lte = dateTo
  }

  const skip = (page - 1) * limit
  const [total, docs] = await Promise.all([
    PickupEvent.countDocuments(filter),
    PickupEvent.find(filter)
      .populate('donation')
      .populate('request')
      .populate('donor', 'fullName organizationName accountStatus')
      .populate(
        'receiver',
        'fullName organizationName organizationType accountStatus',
      )
      .sort({ createdAt: -1, _id: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
  ])

  return {
    pickups: docs.map(formatSafeAdminPickup),
    pagination: buildPagination(total, page, limit),
  }
}

/**
 * Returns a single pickup event alongside its associated request and donation history (read-only).
 */
async function getPickupHistoryForAdmin(pickupId) {
  const pickup = await PickupEvent.findById(pickupId)
    .populate({
      path: 'donation',
      populate: {
        path: 'donor',
        select: 'fullName organizationName organizationType role accountStatus',
      },
    })
    .populate('request')
    .populate('donor', 'fullName organizationName accountStatus')
    .populate(
      'receiver',
      'fullName organizationName organizationType accountStatus',
    )
    .lean()

  if (!pickup) {
    throw new ApiError(404, 'Pickup event not found.')
  }

  return {
    pickup: formatSafeAdminPickup(pickup),
  }
}

/**
 * Computes reliable platform-wide aggregate metrics using MongoDB queries and aggregations.
 */
async function getAnalyticsOverview() {
  const [
    totalRegisteredUsers,
    activeDonors,
    activeReceiverOrganizations,
    pendingOrganizationApprovals,
    suspendedUsers,
    donationStatusAgg,
    requestQuantityAgg,
    completedHandoverCountAgg,
    reviewStatsAgg,
  ] = await Promise.all([
    User.countDocuments({}),
    User.countDocuments({
      role: 'donor',
      accountStatus: 'active',
      isEmailVerified: true,
    }),
    User.countDocuments({
      role: 'receiver',
      accountStatus: 'active',
      isEmailVerified: true,
      organizationApprovalStatus: 'approved',
    }),
    User.countDocuments({
      role: 'receiver',
      organizationApprovalStatus: 'pending',
    }),
    User.countDocuments({ accountStatus: 'suspended' }),
    Donation.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
          totalQuantity: { $sum: '$quantity' },
          reservedQuantity: { $sum: '$reservedQuantity' },
          remainingQuantity: { $sum: '$remainingQuantity' },
        },
      },
    ]),
    Request.aggregate([
      {
        $group: {
          _id: null,
          totalRequests: { $sum: 1 },
          totalRequestedQuantity: { $sum: '$requestedQuantity' },
          totalApprovedQuantity: {
            $sum: {
              $cond: [
                { $in: ['$status', ['approved', 'completed']] },
                '$approvedQuantity',
                0,
              ],
            },
          },
        },
      },
    ]),
    PickupEvent.aggregate([
      {
        $match: {
          status: 'handed_over',
          'handoverConfirmation.donorConfirmed': true,
          'handoverConfirmation.receiverConfirmed': true,
        },
      },
      {
        $group: {
          _id: '$request',
        },
      },
      {
        $count: 'completedHandovers',
      },
    ]),
    Review.aggregate([
      {
        $match: {
          moderationStatus: 'visible',
          rating: { $in: [1, 2, 3, 4, 5] },
        },
      },
      {
        $group: {
          _id: null,
          totalReviews: { $sum: 1 },
          ratingSum: { $sum: '$rating' },
        },
      },
    ]),
  ])

  const statusMap = {}
  let totalDonations = 0
  let totalReservedQuantity = 0

  for (const row of donationStatusAgg) {
    statusMap[row._id] = row.count
    totalDonations += row.count
    if (['available', 'partially_reserved', 'reserved', 'completed'].includes(row._id)) {
      totalReservedQuantity += row.reservedQuantity || 0
    }
  }

  const reqMetrics = requestQuantityAgg[0] || {
    totalRequests: 0,
    totalRequestedQuantity: 0,
    totalApprovedQuantity: 0,
  }

  const completedHandovers =
    completedHandoverCountAgg[0]?.completedHandovers || 0

  const reviewStats = reviewStatsAgg[0] || { totalReviews: 0, ratingSum: 0 }
  const averageRating =
    reviewStats.totalReviews > 0
      ? Math.round((reviewStats.ratingSum / reviewStats.totalReviews) * 100) / 100
      : 0

  return {
    overview: {
      totalRegisteredUsers,
      activeDonors,
      activeReceiverOrganizations,
      pendingOrganizationApprovals,
      suspendedUsers,
      totalDonations,
      availableDonations:
        (statusMap.available || 0) + (statusMap.partially_reserved || 0),
      completedDonations: statusMap.completed || 0,
      cancelledDonations: statusMap.cancelled || 0,
      expiredDonations: statusMap.expired || 0,
      totalRequests: reqMetrics.totalRequests,
      totalRequestedQuantity: reqMetrics.totalRequestedQuantity,
      totalApprovedQuantity: reqMetrics.totalApprovedQuantity,
      totalReservedQuantity,
      completedHandovers,
      totalReviews: reviewStats.totalReviews,
      averageRating,
    },
    donationStatusBreakdown: {
      draft: statusMap.draft || 0,
      available: statusMap.available || 0,
      partially_reserved: statusMap.partially_reserved || 0,
      reserved: statusMap.reserved || 0,
      completed: statusMap.completed || 0,
      expired: statusMap.expired || 0,
      cancelled: statusMap.cancelled || 0,
    },
    generatedAt: new Date().toISOString(),
  }
}

/**
 * Computes chronological donation and verified handover trends over a bounded date range.
 */
async function getAnalyticsTrends({ startDate, endDate, granularity }) {
  const dateFormat =
    granularity === 'month'
      ? '%Y-%m'
      : granularity === 'week'
        ? '%G-W%V'
        : '%Y-%m-%d'

  const [donationTrendRows, handoverTrendRows] = await Promise.all([
    Donation.aggregate([
      {
        $match: {
          status: { $ne: 'draft' },
          createdAt: { $gte: startDate, $lte: endDate },
        },
      },
      {
        $group: {
          _id: {
            $dateToString: { format: dateFormat, date: '$createdAt' },
          },
          donationsCreated: { $sum: 1 },
          totalDonatedQuantity: { $sum: '$quantity' },
        },
      },
      { $sort: { _id: 1 } },
    ]),
    PickupEvent.aggregate([
      {
        $match: {
          status: 'handed_over',
          'handoverConfirmation.donorConfirmed': true,
          'handoverConfirmation.receiverConfirmed': true,
        },
      },
      {
        $addFields: {
          handoverCompletedAt: {
            $ifNull: ['$handoverConfirmation.confirmedAt', '$updatedAt'],
          },
        },
      },
      {
        $match: {
          handoverCompletedAt: { $gte: startDate, $lte: endDate },
        },
      },
      {
        $group: {
          _id: '$request',
          handoverCompletedAt: { $first: '$handoverCompletedAt' },
        },
      },
      {
        $group: {
          _id: {
            $dateToString: { format: dateFormat, date: '$handoverCompletedAt' },
          },
          completedHandovers: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]),
  ])

  const bucketMap = new Map()

  for (const row of donationTrendRows) {
    bucketMap.set(row._id, {
      period: row._id,
      donationsCreated: row.donationsCreated,
      totalDonatedQuantity: row.totalDonatedQuantity,
      completedHandovers: 0,
    })
  }

  for (const row of handoverTrendRows) {
    const existing = bucketMap.get(row._id) || {
      period: row._id,
      donationsCreated: 0,
      totalDonatedQuantity: 0,
      completedHandovers: 0,
    }
    existing.completedHandovers = row.completedHandovers
    bucketMap.set(row._id, existing)
  }

  const series = Array.from(bucketMap.values()).sort((a, b) =>
    a.period.localeCompare(b.period),
  )

  return {
    range: {
      startDate: startDate.toISOString(),
      endDate: endDate.toISOString(),
      granularity,
    },
    series,
  }
}

module.exports = {
  listUsersForAdmin,
  getUserDetailsForAdmin,
  updateUserAccountStatusByAdmin,
  listDonationsForAdmin,
  getDonationHistoryForAdmin,
  moderateDonationByAdmin,
  listRequestsForAdmin,
  listPickupsForAdmin,
  getPickupHistoryForAdmin,
  getAnalyticsOverview,
  getAnalyticsTrends,
}
