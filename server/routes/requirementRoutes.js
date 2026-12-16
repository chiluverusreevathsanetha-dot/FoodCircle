const express = require('express')
const {
  createRequirement,
  getMyRequirement,
  updateMyRequirement,
  deactivateMyRequirement,
} = require('../controllers/requirementController')
const {
  protect,
  authorizeRoles,
  requireApprovedReceiver,
} = require('../middleware/authMiddleware')

const router = express.Router()

router.use(protect, authorizeRoles('receiver'), requireApprovedReceiver)

router.post('/', createRequirement)
router.get('/me', getMyRequirement)
router.patch('/me', updateMyRequirement)
router.delete('/me', deactivateMyRequirement)

module.exports = router
