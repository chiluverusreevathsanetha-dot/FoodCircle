const {
  validateAdminObjectId,
  validateAdminUsersQuery,
  validateAdminUpdateUserStatusPayload,
  validateAdminDonationsQuery,
  validateAdminModerateDonationPayload,
  validateAdminRequestsQuery,
  validateAdminPickupsQuery,
  validateAnalyticsTrendsQuery,
  validateAuditLogsQuery,
} = require('../validators/adminValidator')
const {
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
} = require('../services/adminService')
const { listAdminAuditLogs } = require('../services/auditLogService')

async function getUsers(req, res, next) {
  try {
    const queryOptions = validateAdminUsersQuery(req.query)
    const result = await listUsersForAdmin(queryOptions)

    return res.status(200).json({
      success: true,
      ...result,
    })
  } catch (error) {
    return next(error)
  }
}

async function getUserById(req, res, next) {
  try {
    validateAdminObjectId(req.params.id, 'user ID')
    const result = await getUserDetailsForAdmin(req.params.id)

    return res.status(200).json({
      success: true,
      ...result,
    })
  } catch (error) {
    return next(error)
  }
}

async function updateUserStatus(req, res, next) {
  try {
    validateAdminObjectId(req.params.id, 'user ID')
    const payload = validateAdminUpdateUserStatusPayload(req.body)
    const result = await updateUserAccountStatusByAdmin({
      targetUserId: req.params.id,
      adminUser: req.user,
      ...payload,
    })

    return res.status(200).json({
      success: true,
      ...result,
    })
  } catch (error) {
    return next(error)
  }
}

async function getDonations(req, res, next) {
  try {
    const queryOptions = validateAdminDonationsQuery(req.query)
    const result = await listDonationsForAdmin(queryOptions)

    return res.status(200).json({
      success: true,
      ...result,
    })
  } catch (error) {
    return next(error)
  }
}

async function getDonationById(req, res, next) {
  try {
    validateAdminObjectId(req.params.id, 'donation ID')
    const result = await getDonationHistoryForAdmin(req.params.id)

    return res.status(200).json({
      success: true,
      ...result,
    })
  } catch (error) {
    return next(error)
  }
}

async function moderateDonation(req, res, next) {
  try {
    validateAdminObjectId(req.params.id, 'donation ID')
    const payload = validateAdminModerateDonationPayload(req.body)
    const result = await moderateDonationByAdmin({
      donationId: req.params.id,
      adminUser: req.user,
      ...payload,
    })

    return res.status(200).json({
      success: true,
      ...result,
    })
  } catch (error) {
    return next(error)
  }
}

async function getRequests(req, res, next) {
  try {
    const queryOptions = validateAdminRequestsQuery(req.query)
    const result = await listRequestsForAdmin(queryOptions)

    return res.status(200).json({
      success: true,
      ...result,
    })
  } catch (error) {
    return next(error)
  }
}

async function getPickups(req, res, next) {
  try {
    const queryOptions = validateAdminPickupsQuery(req.query)
    const result = await listPickupsForAdmin(queryOptions)

    return res.status(200).json({
      success: true,
      ...result,
    })
  } catch (error) {
    return next(error)
  }
}

async function getPickupById(req, res, next) {
  try {
    validateAdminObjectId(req.params.id, 'pickup ID')
    const result = await getPickupHistoryForAdmin(req.params.id)

    return res.status(200).json({
      success: true,
      ...result,
    })
  } catch (error) {
    return next(error)
  }
}

async function getOverviewAnalytics(_req, res, next) {
  try {
    const result = await getAnalyticsOverview()

    return res.status(200).json({
      success: true,
      ...result,
    })
  } catch (error) {
    return next(error)
  }
}

async function getTrendsAnalytics(req, res, next) {
  try {
    const queryOptions = validateAnalyticsTrendsQuery(req.query)
    const result = await getAnalyticsTrends(queryOptions)

    return res.status(200).json({
      success: true,
      ...result,
    })
  } catch (error) {
    return next(error)
  }
}

async function getAuditLogs(req, res, next) {
  try {
    const queryOptions = validateAuditLogsQuery(req.query)
    const result = await listAdminAuditLogs(queryOptions)

    return res.status(200).json({
      success: true,
      ...result,
    })
  } catch (error) {
    return next(error)
  }
}

module.exports = {
  getUsers,
  getUserById,
  updateUserStatus,
  getDonations,
  getDonationById,
  moderateDonation,
  getRequests,
  getPickups,
  getPickupById,
  getOverviewAnalytics,
  getTrendsAnalytics,
  getAuditLogs,
}
