const express = require('express')
const {
  registerUser,
  loginUser,
  verifyEmail,
  forgotPassword,
  resetPassword,
} = require('../controllers/authController')
const { passwordResetRateLimiter } = require('../middleware/rateLimitMiddleware')

const router = express.Router()

router.post('/register', registerUser)
router.post('/login', loginUser)
router.post('/verify-email', verifyEmail)
router.post('/forgot-password', passwordResetRateLimiter, forgotPassword)
router.post('/reset-password', resetPassword)

module.exports = router
