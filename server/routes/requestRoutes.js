const express = require('express')
const {
  submitFoodRequest,
  getIncomingRequests,
  getMyRequests,
  decideRequest,
  cancelMyRequest,
} = require('../controllers/requestController')
const {
  protect,
  authorizeRoles,
  requireApprovedReceiver,
} = require('../middleware/authMiddleware')

const router = express.Router()

router.post(
  '/',
  protect,
  authorizeRoles('receiver'),
  requireApprovedReceiver,
  submitFoodRequest,
)

router.get(
  '/my',
  protect,
  authorizeRoles('receiver'),
  requireApprovedReceiver,
  getMyRequests,
)

router.get('/incoming', protect, authorizeRoles('donor'), getIncomingRequests)

router.patch(
  '/:id/decision',
  protect,
  authorizeRoles('donor'),
  decideRequest,
)

router.patch(
  '/:id/cancel',
  protect,
  authorizeRoles('receiver'),
  requireApprovedReceiver,
  cancelMyRequest,
)

module.exports = router
