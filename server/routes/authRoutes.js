const express = require('express')
const {
  registerUser,
  loginUser,
  getCurrentUser,
  verifyEmail,
  forgotPassword,
  resetPassword,
} = require('../controllers/authController')
const { protect } = require('../middleware/authMiddleware')
const {
  authRateLimiter,
  passwordResetRateLimiter,
} = require('../middleware/rateLimitMiddleware')

const router = express.Router()

router.post('/register', authRateLimiter, registerUser)
router.post('/login', authRateLimiter, loginUser)
router.get('/me', protect, getCurrentUser)
router.post('/verify-email', authRateLimiter, verifyEmail)
router.post('/forgot-password', passwordResetRateLimiter, forgotPassword)
router.post('/reset-password', authRateLimiter, resetPassword)

module.exports = router
