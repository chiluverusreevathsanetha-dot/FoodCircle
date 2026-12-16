const mongoose = require('mongoose')
const { generateSecureToken, hashToken } = require('../utils/tokenUtils')

const DEFAULT_RESET_TTL_MINUTES = 15

const passwordResetTokenSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User reference is required.'],
    },
    tokenHash: {
      type: String,
      required: [true, 'Password reset token hash is required.'],
      unique: true,
      trim: true,
      match: [/^[a-f0-9]{64}$/, 'Password reset token hash must be a valid SHA-256 digest.'],
    },
    expiresAt: {
      type: Date,
      required: [true, 'Password reset token expiry time is required.'],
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

// Supports looking up recent reset requests and invalidating prior unused tokens (tokenHash is already unique-indexed).
passwordResetTokenSchema.index({ user: 1, usedAt: 1, expiresAt: 1 })
passwordResetTokenSchema.index({ user: 1, createdAt: -1 })

/**
 * Generates a 256-bit random reset token, invalidates prior unused reset tokens
 * for the user, and persists only the SHA-256 hash and expiry timestamp in MongoDB.
 */
passwordResetTokenSchema.statics.issueForUser = async function (
  userId,
  ttlMinutes = DEFAULT_RESET_TTL_MINUTES,
) {
  const safeTtlMinutes =
    Number.isFinite(ttlMinutes) && ttlMinutes > 0
      ? ttlMinutes
      : DEFAULT_RESET_TTL_MINUTES

  const now = new Date()
  await this.updateMany(
    { user: userId, usedAt: null },
    { $set: { usedAt: now } },
  )

  const rawToken = generateSecureToken(32)
  const tokenHash = hashToken(rawToken)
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

const PasswordResetToken = mongoose.model(
  'PasswordResetToken',
  passwordResetTokenSchema,
)

module.exports = {
  PasswordResetToken,
  hashResetToken: hashToken,
  DEFAULT_RESET_TTL_MINUTES,
}
