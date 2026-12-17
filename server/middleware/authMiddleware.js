const jwt = require('jsonwebtoken')
const mongoose = require('mongoose')
const User = require('../models/User')
const ApiError = require('../utils/ApiError')

const OBJECT_ID_PATTERN = /^[a-fA-F0-9]{24}$/

/**
 * Extracts a Bearer token strictly from the Authorization request header.
 */
function extractBearerToken(req) {
  const authHeader = req.headers?.authorization
  if (authHeader === undefined) {
    throw new ApiError(401, 'Authentication required. Please provide a Bearer token.')
  }

  if (typeof authHeader !== 'string' || !authHeader.trim()) {
    throw new ApiError(401, 'Authentication required. Please provide a Bearer token.')
  }

  const parts = authHeader.trim().split(/\s+/)
  if (parts.length !== 2 || parts[0].toLowerCase() !== 'bearer' || !parts[1]) {
    throw new ApiError(401, 'Invalid authorization format. Use Bearer <token>.')
  }

  return parts[1]
}

/**
 * Creates a JWT authentication middleware validating token, tokenVersion, and DB user state.
 */
function createProtectMiddleware({
  allowPendingAccount = false,
  optional = false,
} = {}) {
  return async (req, _res, next) => {
    try {
      if (optional && req.headers?.authorization === undefined) {
        req.user = null
        return next()
      }

      const token = extractBearerToken(req)

      const jwtSecret =
        typeof process.env.JWT_SECRET === 'string' ? process.env.JWT_SECRET.trim() : ''
      if (!jwtSecret) {
        throw new ApiError(500, 'Authentication configuration is incomplete on the server.')
      }

      let decoded
      try {
        decoded = jwt.verify(token, jwtSecret)
      } catch (jwtError) {
        if (jwtError?.name === 'TokenExpiredError') {
          throw new ApiError(401, 'Your session has expired. Please log in again.')
        }
        throw new ApiError(401, 'Invalid authentication token.')
      }

      const userId = decoded && typeof decoded === 'object' ? decoded.id : null
      if (
        typeof userId !== 'string' ||
        !OBJECT_ID_PATTERN.test(userId) ||
        !mongoose.Types.ObjectId.isValid(userId)
      ) {
        throw new ApiError(401, 'Invalid authentication token payload.')
      }

      const user = await User.findById(userId).select('-password -__v')
      if (!user) {
        throw new ApiError(401, 'The account associated with this token no longer exists.')
      }

      const expectedTokenVersion = Number.isInteger(user.tokenVersion) ? user.tokenVersion : 0
      if (decoded.tokenVersion !== expectedTokenVersion) {
        throw new ApiError(401, 'Your session is no longer valid. Please log in again.')
      }

      if (user.accountStatus === 'suspended') {
        throw new ApiError(
          403,
          'Your account has been suspended. Please contact FoodCircle support.',
        )
      }

      if (!user.isEmailVerified) {
        throw new ApiError(
          403,
          'Your email address is not verified yet. Please verify your email before accessing this resource.',
        )
      }

      const isAllowedStatus =
        user.accountStatus === 'active' ||
        (allowPendingAccount && user.accountStatus === 'pending')

      if (!isAllowedStatus) {
        throw new ApiError(
          403,
          'Your account is currently pending activation and cannot access protected features yet.',
        )
      }

      req.user = {
        id: user._id.toString(),
        _id: user._id,
        fullName: user.fullName,
        email: user.email,
        role: user.role,
        phone: user.phone,
        profileImage: user.profileImage,
        organizationName: user.organizationName,
        organizationType: user.organizationType,
        organizationApprovalStatus: user.organizationApprovalStatus,
        address: user.address,
        isEmailVerified: user.isEmailVerified,
        accountStatus: user.accountStatus,
      }

      return next()
    } catch (error) {
      return next(error)
    }
  }
}

const protect = createProtectMiddleware({ allowPendingAccount: false })
const optionalProtect = createProtectMiddleware({
  allowPendingAccount: false,
  optional: true,
})
const protectOrganizationSubmission = createProtectMiddleware({
  allowPendingAccount: true,
})

/**
 * Restricts route access to users whose database-verified role matches one of the allowed roles.
 * Must run after protect middleware.
 */
function authorizeRoles(...roles) {
  const allowedRoles = new Set(roles.flat().filter((role) => typeof role === 'string'))

  return (req, _res, next) => {
    if (!req.user || typeof req.user.role !== 'string') {
      return next(new ApiError(401, 'Authentication required before checking permissions.'))
    }

    if (!allowedRoles.has(req.user.role)) {
      return next(new ApiError(403, 'You do not have permission to perform this action.'))
    }

    return next()
  }
}

/**
 * Ensures only fully active and organization-approved receivers can access food request actions.
 */
function requireApprovedReceiver(req, _res, next) {
  if (!req.user) {
    return next(new ApiError(401, 'Authentication required before checking permissions.'))
  }

  if (req.user.role !== 'receiver') {
    return next(new ApiError(403, 'Only receiver organizations can perform this action.'))
  }

  if (
    req.user.accountStatus !== 'active' ||
    req.user.organizationApprovalStatus !== 'approved'
  ) {
    return next(
      new ApiError(
        403,
        'Your organization must be approved and active before requesting food donations.',
      ),
    )
  }

  return next()
}

module.exports = {
  protect,
  optionalProtect,
  protectOrganizationSubmission,
  authorizeRoles,
  requireApprovedReceiver,
}
