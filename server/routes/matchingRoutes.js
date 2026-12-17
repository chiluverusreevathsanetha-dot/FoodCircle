const express = require('express')
const {
  getMatchingDonationsForReceiver,
  getEligibleReceiversForDonation,
} = require('../controllers/matchingController')
const {
  protect,
  authorizeRoles,
  requireApprovedReceiver,
} = require('../middleware/authMiddleware')

const router = express.Router()

router.get(
  '/nearby',
  protect,
  authorizeRoles('receiver'),
  requireApprovedReceiver,
  getMatchingDonationsForReceiver,
)

router.get(
  '/donations/:donationId/receivers',
  protect,
  authorizeRoles('donor'),
  getEligibleReceiversForDonation,
)

module.exports = router
