const jwt = require('jsonwebtoken')
const User = require('../models/User')
const {
  EmailVerificationToken,
  hashVerificationToken,
} = require('../models/EmailVerificationToken')
const {
  PasswordResetToken,
  hashResetToken,
} = require('../models/PasswordResetToken')
const {
  sendVerificationEmail,
  sendPasswordResetEmail,
} = require('../services/emailService')
const ApiError = require('../utils/ApiError')

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const UPPERCASE_PATTERN = /[A-Z]/
const LOWERCASE_PATTERN = /[a-z]/
const NUMBER_PATTERN = /[0-9]/
const PUBLIC_ALLOWED_ROLES = new Set(['donor', 'receiver'])
const GENERIC_FORGOT_PASSWORD_MESSAGE =
  'If an account with that email address exists, we have sent a password reset link.'

function validateStrongPassword(password, fieldName = 'password') {
  if (typeof password !== 'string' || password.length === 0) {
    return {
      field: fieldName,
      message:
        fieldName === 'newPassword'
          ? 'New password is required.'
          : 'Password is required.',
    }
  }

  if (
    password.length < 8 ||
    !UPPERCASE_PATTERN.test(password) ||
    !LOWERCASE_PATTERN.test(password) ||
    !NUMBER_PATTERN.test(password)
  ) {
    return {
      field: fieldName,
      message:
        'Password must be at least 8 characters and include uppercase, lowercase, and a number.',
    }
  }

  return null
}

/**
 * Looks up a single-use token record by SHA-256 hash and validates it is unused and unexpired.
 */
async function findActiveTokenRecord(TokenModel, rawToken, hashFn, tokenLabel) {
  const tokenHash = hashFn(rawToken)
  const tokenRecord = await TokenModel.findOne({ tokenHash })

  if (!tokenRecord) {
    throw new ApiError(400, `Invalid ${tokenLabel}.`)
  }

  if (tokenRecord.usedAt !== null) {
    throw new ApiError(400, `This ${tokenLabel} has already been used.`)
  }

  const now = new Date()
  if (tokenRecord.expiresAt <= now) {
    throw new ApiError(400, `This ${tokenLabel} has expired.`)
  }

  return { tokenRecord, now }
}

function formatSafeUser(user) {
  return {
    id: user._id,
    fullName: user.fullName,
    email: user.email,
    role: user.role,
    organizationName: user.organizationName || '',
    organizationType: user.organizationType || '',
    organizationApprovalStatus: user.organizationApprovalStatus || 'not_submitted',
    isEmailVerified: user.isEmailVerified,
    accountStatus: user.accountStatus,
  }
}

function normalizeOptionalString(value) {
  if (value === undefined || value === null) return ''
  return typeof value === 'string' ? value.trim() : null
}

/**
 * POST /api/v1/auth/register
 * Registers a new FoodCircle donor or receiver account with unverified email status.
 */
async function registerUser(req, res, next) {
  try {
    const body = req.body && typeof req.body === 'object' ? req.body : {}
    const {
      fullName,
      email,
      password,
      role,
      phone,
      organizationName,
      organizationType,
      address,
    } = body

    const normalizedRole =
      typeof role === 'string' ? role.trim().toLowerCase() : ''

    if (normalizedRole === 'admin') {
      throw new ApiError(
        403,
        'Administrator accounts cannot be created through public registration.',
      )
    }

    const validationErrors = []

    const normalizedName =
      typeof fullName === 'string' ? fullName.trim() : ''
    if (!normalizedName) {
      validationErrors.push({
        field: 'fullName',
        message: 'Full name is required.',
      })
    } else if (normalizedName.length < 2) {
      validationErrors.push({
        field: 'fullName',
        message: 'Full name must be at least 2 characters long.',
      })
    }

    const normalizedEmail =
      typeof email === 'string' ? email.trim().toLowerCase() : ''
    if (!normalizedEmail) {
      validationErrors.push({
        field: 'email',
        message: 'Email address is required.',
      })
    } else if (!EMAIL_PATTERN.test(normalizedEmail)) {
      validationErrors.push({
        field: 'email',
        message: 'Please provide a valid email address.',
      })
    }

    const passwordError = validateStrongPassword(password, 'password')
    if (passwordError) {
      validationErrors.push(passwordError)
    }

    if (!normalizedRole) {
      validationErrors.push({
        field: 'role',
        message: 'Role is required and must be donor or receiver.',
      })
    } else if (!PUBLIC_ALLOWED_ROLES.has(normalizedRole)) {
      validationErrors.push({
        field: 'role',
        message: 'Public registration only supports donor or receiver accounts.',
      })
    }

    const cleanPhone = normalizeOptionalString(phone)
    if (cleanPhone === null) {
      validationErrors.push({
        field: 'phone',
        message: 'Phone number must be a text value.',
      })
    }

    const cleanOrgName = normalizeOptionalString(organizationName)
    if (cleanOrgName === null) {
      validationErrors.push({
        field: 'organizationName',
        message: 'Organization name must be a text value.',
      })
    } else if (normalizedRole === 'receiver' && !cleanOrgName) {
      validationErrors.push({
        field: 'organizationName',
        message: 'Organization name is required for receiver registration.',
      })
    }

    const cleanOrgType = normalizeOptionalString(organizationType)
    if (cleanOrgType === null) {
      validationErrors.push({
        field: 'organizationType',
        message: 'Organization type must be a text value.',
      })
    } else if (
      normalizedRole === 'receiver' &&
      organizationType !== undefined &&
      !cleanOrgType
    ) {
      validationErrors.push({
        field: 'organizationType',
        message: 'Organization type cannot be blank when provided.',
      })
    }

    const cleanAddress = normalizeOptionalString(address)
    if (cleanAddress === null) {
      validationErrors.push({
        field: 'address',
        message: 'Address must be a text value.',
      })
    }

    if (validationErrors.length > 0) {
      throw new ApiError(400, validationErrors[0].message, validationErrors)
    }

    const existingUser = await User.exists({ email: normalizedEmail })
    if (existingUser) {
      throw new ApiError(409, 'An account with this email already exists.')
    }

    const initialOrgApprovalStatus =
      normalizedRole === 'receiver' && cleanOrgName && cleanOrgType
        ? 'pending'
        : 'not_submitted'

    const createdUser = await User.create({
      fullName: normalizedName,
      email: normalizedEmail,
      password,
      role: normalizedRole,
      phone: cleanPhone,
      organizationName: cleanOrgName,
      organizationType: cleanOrgType,
      address: cleanAddress,
      organizationApprovalStatus: initialOrgApprovalStatus,
      isEmailVerified: false,
      accountStatus: 'pending',
    })

    try {
      const { rawToken, expiresAt } = await EmailVerificationToken.issueForUser(
        createdUser._id,
      )

      await sendVerificationEmail({
        to: createdUser.email,
        fullName: createdUser.fullName,
        verificationToken: rawToken,
        expiresAt,
      })
    } catch (dispatchError) {
      await Promise.allSettled([
        EmailVerificationToken.deleteMany({ user: createdUser._id }),
        User.deleteOne({ _id: createdUser._id }),
      ])

      if (dispatchError instanceof ApiError) {
        throw dispatchError
      }

      throw new ApiError(
        502,
        'Account could not be completed because the verification email failed to send. Please try again.',
      )
    }

    return res.status(201).json({
      success: true,
      message: 'Account registered successfully. Please verify your email address.',
      user: formatSafeUser(createdUser),
    })
  } catch (error) {
    return next(error)
  }
}

/**
 * POST /api/v1/auth/login
 * Authenticates an active, email-verified FoodCircle user and issues a signed JWT.
 */
async function loginUser(req, res, next) {
  try {
    const body = req.body && typeof req.body === 'object' ? req.body : {}
    const { email, password } = body

    const validationErrors = []
    const normalizedEmail = typeof email === 'string' ? email.trim().toLowerCase() : ''

    if (!normalizedEmail) {
      validationErrors.push('Email is required.')
    }
    if (typeof password !== 'string' || !password) {
      validationErrors.push('Password is required.')
    }

    if (validationErrors.length > 0) {
      throw new ApiError(400, 'Validation failed.', validationErrors)
    }

    const user = await User.findOne({ email: normalizedEmail }).select('+password')
    if (!user || !(await user.comparePassword(password))) {
      throw new ApiError(401, 'Invalid email or password.')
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
        'Your email address is not verified yet. Please verify your email before logging in.',
      )
    }

    if (user.accountStatus !== 'active') {
      throw new ApiError(
        403,
        'Your account is currently pending activation and cannot access protected features yet.',
      )
    }

    const jwtSecret =
      typeof process.env.JWT_SECRET === 'string' ? process.env.JWT_SECRET.trim() : ''
    if (!jwtSecret) {
      throw new ApiError(500, 'Authentication configuration is incomplete on the server.')
    }

    const expiresIn =
      typeof process.env.JWT_EXPIRES_IN === 'string' && process.env.JWT_EXPIRES_IN.trim()
        ? process.env.JWT_EXPIRES_IN.trim()
        : '1d'

    const token = jwt.sign(
      {
        id: user._id.toString(),
        role: user.role,
        tokenVersion: Number.isInteger(user.tokenVersion) ? user.tokenVersion : 0,
      },
      jwtSecret,
      { expiresIn },
    )

    return res.status(200).json({
      success: true,
      message: 'Login successful.',
      token,
      user: formatSafeUser(user),
    })
  } catch (error) {
    return next(error)
  }
}

/**
 * Checks whether verifying the user's email satisfies all activation requirements for their role.
 * Receiver organizations require separate admin approval before becoming active.
 */
function canActivateUponEmailVerification(user) {
  if (user.accountStatus !== 'pending') return false
  if (user.role === 'donor') return true
  if (user.role === 'receiver') {
    return user.organizationApprovalStatus === 'approved'
  }
  return false
}

/**
 * POST /api/v1/auth/verify-email
 * Verifies a user's email using a single-use cryptographic token.
 */
async function verifyEmail(req, res, next) {
  try {
    const body = req.body && typeof req.body === 'object' ? req.body : {}
    const { token } = body

    const rawToken = typeof token === 'string' ? token.trim() : ''
    if (!rawToken) {
      throw new ApiError(400, 'Verification token is required.', [
        { field: 'token', message: 'Verification token is required.' },
      ])
    }

    const { tokenRecord, now } = await findActiveTokenRecord(
      EmailVerificationToken,
      rawToken,
      hashVerificationToken,
      'verification token',
    )

    const user = await User.findById(tokenRecord.user)
    if (!user) {
      throw new ApiError(404, 'The account associated with this token no longer exists.')
    }

    if (user.accountStatus === 'suspended') {
      throw new ApiError(
        403,
        'Your account has been suspended. Please contact FoodCircle support.',
      )
    }

    const consumedToken = await EmailVerificationToken.findOneAndUpdate(
      {
        _id: tokenRecord._id,
        usedAt: null,
        expiresAt: { $gt: now },
      },
      { $set: { usedAt: now } },
      { returnDocument: 'after' },
    )

    if (!consumedToken) {
      throw new ApiError(400, 'This verification token has already been used or expired.')
    }

    user.isEmailVerified = true
    if (canActivateUponEmailVerification(user)) {
      user.accountStatus = 'active'
    }
    await user.save()

    await EmailVerificationToken.updateMany(
      { user: user._id, usedAt: null },
      { $set: { usedAt: now } },
    )

    const message =
      user.role === 'receiver' && user.accountStatus === 'pending'
        ? 'Email verified successfully. Your organization account remains pending until administrator approval.'
        : 'Email verified successfully. Your account is now active.'

    return res.status(200).json({
      success: true,
      message,
      user: formatSafeUser(user),
    })
  } catch (error) {
    return next(error)
  }
}

/**
 * POST /api/v1/auth/forgot-password
 * Issues a single-use password reset token (stored hashed) and emails a reset link.
 * Always returns the same generic response regardless of whether the email is registered.
 */
async function forgotPassword(req, res, next) {
  try {
    const body = req.body && typeof req.body === 'object' ? req.body : {}
    const { email } = body

    const normalizedEmail = typeof email === 'string' ? email.trim().toLowerCase() : ''
    if (!normalizedEmail) {
      throw new ApiError(400, 'Email address is required.', [
        { field: 'email', message: 'Email address is required.' },
      ])
    }

    if (!EMAIL_PATTERN.test(normalizedEmail)) {
      throw new ApiError(400, 'Please provide a valid email address.', [
        { field: 'email', message: 'Please provide a valid email address.' },
      ])
    }

    const user = await User.findOne({ email: normalizedEmail })
    if (!user || user.accountStatus === 'suspended') {
      return res.status(200).json({
        success: true,
        message: GENERIC_FORGOT_PASSWORD_MESSAGE,
      })
    }

    const { rawToken, expiresAt, tokenRecord } = await PasswordResetToken.issueForUser(
      user._id,
    )

    try {
      await sendPasswordResetEmail({
        to: user.email,
        fullName: user.fullName,
        resetToken: rawToken,
        expiresAt,
      })
    } catch (dispatchError) {
      await PasswordResetToken.deleteOne({ _id: tokenRecord._id }).catch(() => {})

      if (dispatchError instanceof ApiError) {
        throw dispatchError
      }

      throw new ApiError(
        502,
        'Unable to send password reset email right now. Please try again later.',
      )
    }

    return res.status(200).json({
      success: true,
      message: GENERIC_FORGOT_PASSWORD_MESSAGE,
    })
  } catch (error) {
    return next(error)
  }
}

/**
 * POST /api/v1/auth/reset-password
 * Resets a user's password with a valid single-use reset token and invalidates existing sessions.
 */
async function resetPassword(req, res, next) {
  try {
    const body = req.body && typeof req.body === 'object' ? req.body : {}
    const { token, newPassword } = body

    const validationErrors = []
    const rawToken = typeof token === 'string' ? token.trim() : ''
    if (!rawToken) {
      validationErrors.push({
        field: 'token',
        message: 'Password reset token is required.',
      })
    }

    const passwordError = validateStrongPassword(newPassword, 'newPassword')
    if (passwordError) {
      validationErrors.push(passwordError)
    }

    if (validationErrors.length > 0) {
      throw new ApiError(400, validationErrors[0].message, validationErrors)
    }

    const { tokenRecord, now } = await findActiveTokenRecord(
      PasswordResetToken,
      rawToken,
      hashResetToken,
      'password reset token',
    )

    const user = await User.findById(tokenRecord.user).select('+password')
    if (!user) {
      throw new ApiError(404, 'The account associated with this token no longer exists.')
    }

    if (user.accountStatus === 'suspended') {
      throw new ApiError(
        403,
        'Your account has been suspended. Please contact FoodCircle support.',
      )
    }

    const consumedToken = await PasswordResetToken.findOneAndUpdate(
      {
        _id: tokenRecord._id,
        usedAt: null,
        expiresAt: { $gt: now },
      },
      { $set: { usedAt: now } },
      { returnDocument: 'after' },
    )

    if (!consumedToken) {
      throw new ApiError(400, 'This password reset token has already been used or expired.')
    }

    user.password = newPassword
    user.tokenVersion = (Number.isInteger(user.tokenVersion) ? user.tokenVersion : 0) + 1
    await user.save()

    await PasswordResetToken.updateMany(
      { user: user._id, usedAt: null },
      { $set: { usedAt: now } },
    )

    return res.status(200).json({
      success: true,
      message: 'Your password has been reset successfully. Please log in with your new password.',
    })
  } catch (error) {
    return next(error)
  }
}

/**
 * GET /api/v1/auth/me
 * Returns authoritative profile and role state for the authenticated user session.
 */
async function getCurrentUser(req, res) {
  return res.status(200).json({
    success: true,
    user: formatSafeUser(req.user),
  })
}

module.exports = {
  registerUser,
  loginUser,
  getCurrentUser,
  verifyEmail,
  forgotPassword,
  resetPassword,
}
