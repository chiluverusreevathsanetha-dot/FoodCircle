const mongoose = require('mongoose')
const bcrypt = require('bcryptjs')
const { locationSchema } = require('../utils/geoSchema')

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const userSchema = new mongoose.Schema(
  {
    fullName: {
      type: String,
      required: [true, 'Full name is required.'],
      trim: true,
      minlength: [2, 'Full name must be at least 2 characters long.'],
      maxlength: [100, 'Full name cannot exceed 100 characters.'],
    },
    email: {
      type: String,
      required: [true, 'Email address is required.'],
      unique: true,
      lowercase: true,
      trim: true,
      maxlength: [254, 'Email address cannot exceed 254 characters.'],
      match: [EMAIL_PATTERN, 'Please provide a valid email address.'],
    },
    password: {
      type: String,
      required: [true, 'Password is required.'],
      minlength: [8, 'Password must be at least 8 characters long.'],
      select: false,
    },
    role: {
      type: String,
      required: [true, 'Account role is required.'],
      enum: {
        values: ['donor', 'receiver', 'admin'],
        message: 'Role must be donor, receiver, or admin.',
      },
    },
    phone: {
      type: String,
      trim: true,
      maxlength: [25, 'Phone number cannot exceed 25 characters.'],
      default: '',
    },
    profileImage: {
      type: String,
      trim: true,
      maxlength: [500, 'Profile image path cannot exceed 500 characters.'],
      default: '',
    },
    organizationName: {
      type: String,
      trim: true,
      maxlength: [150, 'Organization name cannot exceed 150 characters.'],
      default: '',
    },
    organizationType: {
      type: String,
      trim: true,
      maxlength: [80, 'Organization type cannot exceed 80 characters.'],
      default: '',
    },
    organizationApprovalStatus: {
      type: String,
      enum: {
        values: ['not_submitted', 'pending', 'approved', 'rejected'],
        message:
          'Organization approval status must be not_submitted, pending, approved, or rejected.',
      },
      default: 'not_submitted',
    },
    organizationDescription: {
      type: String,
      trim: true,
      maxlength: [1000, 'Organization description cannot exceed 1000 characters.'],
      default: '',
    },
    organizationDocumentUrls: {
      type: [
        {
          type: String,
          trim: true,
          maxlength: [500, 'Document URL cannot exceed 500 characters.'],
        },
      ],
      default: [],
      validate: {
        validator: (urls) => Array.isArray(urls) && urls.length <= 10,
        message: 'You can attach up to 10 organization document URLs.',
      },
    },
    organizationReviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    organizationReviewedAt: {
      type: Date,
      default: null,
    },
    organizationRejectionReason: {
      type: String,
      trim: true,
      maxlength: [500, 'Rejection reason cannot exceed 500 characters.'],
      default: '',
    },
    address: {
      type: String,
      trim: true,
      maxlength: [300, 'Address cannot exceed 300 characters.'],
      default: '',
    },
    location: {
      type: locationSchema,
      default: undefined,
    },
    isEmailVerified: {
      type: Boolean,
      default: false,
    },
    accountStatus: {
      type: String,
      enum: {
        values: ['active', 'suspended', 'pending'],
        message: 'Account status must be active, suspended, or pending.',
      },
      default: 'pending',
    },
    tokenVersion: {
      type: Number,
      default: 0,
      min: 0,
    },
  },
  {
    timestamps: true,
  },
)

// Geospatial index for future nearby-donation matching (single index; email index comes from unique: true).
userSchema.index({ location: '2dsphere' })
userSchema.index({ role: 1, organizationApprovalStatus: 1, createdAt: -1 })

// Hash plain-text password before saving whenever it is new or modified.
userSchema.pre('save', async function () {
  if (!this.isModified('password')) return
  const salt = await bcrypt.genSalt(10)
  this.password = await bcrypt.hash(this.password, salt)
})

/**
 * Compares a plain-text login password against this user's stored bcrypt hash.
 */
userSchema.methods.comparePassword = async function (candidatePassword) {
  if (typeof candidatePassword !== 'string' || !candidatePassword) {
    return false
  }
  if (!this.password) {
    throw new Error(
      'Cannot compare password because the password field was not selected.',
    )
  }
  return bcrypt.compare(candidatePassword, this.password)
}

// Strip password and internal version key from JSON and plain object responses.
const redactUserTransform = (_doc, ret) => {
  delete ret.password
  delete ret.__v
  return ret
}

userSchema.set('toJSON', { transform: redactUserTransform })
userSchema.set('toObject', { transform: redactUserTransform })

const User = mongoose.model('User', userSchema)

module.exports = User
