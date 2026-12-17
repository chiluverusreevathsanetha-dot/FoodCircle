const express = require('express')
const {
  submitReview,
  getUserReviews,
  getMyReceivedReviews,
  getMySubmittedReviews,
} = require('../controllers/reviewController')
const {
  protect,
  optionalProtect,
  authorizeRoles,
} = require('../middleware/authMiddleware')

const router = express.Router()

router.post('/', protect, authorizeRoles('donor', 'receiver'), submitReview)

router.get('/my', protect, getMyReceivedReviews)
router.get('/my-submitted', protect, getMySubmittedReviews)
router.get('/user/:userId', optionalProtect, getUserReviews)

module.exports = router
