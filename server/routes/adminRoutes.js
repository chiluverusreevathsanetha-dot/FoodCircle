const express = require('express')
const {
  listOrganizationsForAdmin,
  getOrganizationByIdForAdmin,
  decideOrganization,
  approveOrganization,
  rejectOrganization,
} = require('../controllers/organizationController')
const {
  getReviewsForAdmin,
  moderateReview,
} = require('../controllers/reviewController')
const {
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
} = require('../controllers/adminController')
const { protect, authorizeRoles } = require('../middleware/authMiddleware')

const router = express.Router()

router.use(protect, authorizeRoles('admin'))

// User management
router.get('/users', getUsers)
router.get('/users/:id', getUserById)
router.patch('/users/:id/status', updateUserStatus)

// Organization management
router.get('/organizations', listOrganizationsForAdmin)
router.get('/organizations/:id', getOrganizationByIdForAdmin)
router.patch('/organizations/:id/decision', decideOrganization)
router.patch('/organizations/:id/approve', approveOrganization)
router.patch('/organizations/:id/reject', rejectOrganization)

// Donation management & moderation
router.get('/donations', getDonations)
router.get('/donations/:id', getDonationById)
router.patch('/donations/:id/moderation', moderateDonation)

// Read-only request and pickup monitoring
router.get('/requests', getRequests)
router.get('/pickups', getPickups)
router.get('/pickups/:id', getPickupById)

// Platform analytics
router.get('/analytics/overview', getOverviewAnalytics)
router.get('/analytics/trends', getTrendsAnalytics)

// Reviews oversight & moderation
router.get('/reviews', getReviewsForAdmin)
router.patch('/reviews/:id/moderate', moderateReview)

// Immutable audit history
router.get('/audit-logs', getAuditLogs)

module.exports = router
