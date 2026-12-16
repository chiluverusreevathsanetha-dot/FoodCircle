const express = require('express')
const {
  listOrganizationsForAdmin,
  getOrganizationByIdForAdmin,
  approveOrganization,
  rejectOrganization,
} = require('../controllers/organizationController')
const { protect, authorizeRoles } = require('../middleware/authMiddleware')

const router = express.Router()

router.use(protect, authorizeRoles('admin'))

router.get('/organizations', listOrganizationsForAdmin)
router.get('/organizations/:id', getOrganizationByIdForAdmin)
router.patch('/organizations/:id/approve', approveOrganization)
router.patch('/organizations/:id/reject', rejectOrganization)

module.exports = router
