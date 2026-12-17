const express = require('express')
const {
  createDonation,
  getMyDonations,
  updateDonation,
  getNearbyDonations,
  getDonationById,
  cancelDonation,
} = require('../controllers/donationController')
const {
  protect,
  optionalProtect,
  authorizeRoles,
  requireApprovedReceiver,
} = require('../middleware/authMiddleware')

const router = express.Router()

router.post('/', protect, authorizeRoles('donor'), createDonation)
router.get('/my', protect, authorizeRoles('donor'), getMyDonations)
router.get(
  '/nearby',
  protect,
  authorizeRoles('receiver'),
  requireApprovedReceiver,
  getNearbyDonations,
)
router.get('/:id', optionalProtect, getDonationById)
router.patch('/:id', protect, authorizeRoles('donor'), updateDonation)
router.patch('/:id/cancel', protect, authorizeRoles('donor'), cancelDonation)

module.exports = router
