const mongoose = require('mongoose')
const { generateSecureToken, hashToken } = require('../utils/tokenUtils')

const DEFAULT_VERIFICATION_TTL_MINUTES = 15

/**
 * Computes a deterministic SHA-256 hex digest for a raw verification token.
 */
function hashVerificationToken(rawToken) {
  return hashToken(rawToken)
}

const emailVerificationTokenSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User reference is required.'],
    },
    tokenHash: {
      type: String,
      required: [true, 'Verification token hash is required.'],
      unique: true,
      trim: true,
      match: [/^[a-f0-9]{64}$/, 'Verification token hash must be a valid SHA-256 digest.'],
    },
    expiresAt: {
      type: Date,
      required: [true, 'Verification token expiry time is required.'],
    },
    usedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  },
)

// Supports invalidating prior unused tokens for a user (tokenHash is already unique-indexed above).
emailVerificationTokenSchema.index({ user: 1, usedAt: 1, expiresAt: 1 })

/**
 * Generates a fresh 256-bit random verification token, invalidates prior unused tokens
 * for the user, and persists only the SHA-256 hash and expiry timestamp in MongoDB.
 */
emailVerificationTokenSchema.statics.issueForUser = async function (
  userId,
  ttlMinutes = DEFAULT_VERIFICATION_TTL_MINUTES,
) {
  const safeTtlMinutes =
    Number.isFinite(ttlMinutes) && ttlMinutes > 0
      ? ttlMinutes
      : DEFAULT_VERIFICATION_TTL_MINUTES

  const now = new Date()
  await this.updateMany(
    { user: userId, usedAt: null },
    { $set: { usedAt: now } },
  )

  const rawToken = generateSecureToken(32)
  const tokenHash = hashVerificationToken(rawToken)
  const expiresAt = new Date(now.getTime() + safeTtlMinutes * 60 * 1000)

  const tokenRecord = await this.create({
    user: userId,
    tokenHash,
    expiresAt,
    usedAt: null,
  })

  return {
    rawToken,
    expiresAt,
    tokenRecord,
  }
}

const EmailVerificationToken = mongoose.model(
  'EmailVerificationToken',
  emailVerificationTokenSchema,
)

module.exports = {
  EmailVerificationToken,
  hashVerificationToken,
  DEFAULT_VERIFICATION_TTL_MINUTES,
}
