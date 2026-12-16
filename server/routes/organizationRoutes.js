const express = require('express')
const { submitOrganization } = require('../controllers/organizationController')
const {
  protectOrganizationSubmission,
  authorizeRoles,
} = require('../middleware/authMiddleware')

const router = express.Router()

router.post(
  '/submit',
  protectOrganizationSubmission,
  authorizeRoles('receiver'),
  submitOrganization,
)

module.exports = router
