const express = require('express')
const {
  createPickup,
  getPickups,
  getPickupById,
  patchPickupStatus,
  confirmPickupHandover,
} = require('../controllers/pickupController')
const { protect, authorizeRoles } = require('../middleware/authMiddleware')

const router = express.Router()

router.post('/', protect, authorizeRoles('donor', 'receiver'), createPickup)
router.get(
  '/',
  protect,
  authorizeRoles('donor', 'receiver', 'admin'),
  getPickups,
)
router.get(
  '/:id',
  protect,
  authorizeRoles('donor', 'receiver', 'admin'),
  getPickupById,
)
router.patch(
  '/:id/status',
  protect,
  authorizeRoles('donor', 'receiver'),
  patchPickupStatus,
)
router.patch(
  '/:id/handover',
  protect,
  authorizeRoles('donor', 'receiver'),
  confirmPickupHandover,
)

module.exports = router
