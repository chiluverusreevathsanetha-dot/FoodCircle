const mongoose = require('mongoose')
const Donation = require('./Donation')
const User = require('./User')

const REQUEST_STATUSES = [
  'pending',
  'approved',
  'rejected',
  'cancelled',
  'expired',
  'completed',
]

const ACTIVE_REQUEST_STATUSES = ['pending', 'approved']

const PICKUP_STATUSES = [
  'not_scheduled',
  'scheduled',
  'picked_up',
  'handed_over',
  'failed',
]

function isValidDate(value) {
  return value instanceof Date && Number.isFinite(value.getTime())
}

const requestSchema = new mongoose.Schema(
  {
    // 1. References
    donation: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Donation',
      required: [true, 'Donation reference is required.'],
    },
    receiver: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Receiver user reference is required.'],
    },

    // 2. Request details
    requestedQuantity: {
      type: Number,
      required: [true, 'Requested quantity is required.'],
      validate: {
        validator(value) {
          return Number.isFinite(value) && value > 0
        },
        message: 'Requested quantity must be greater than zero.',
      },
    },
    beneficiaryCount: {
      type: Number,
      required: [true, 'Beneficiary count is required.'],
      validate: {
        validator(value) {
          return Number.isInteger(value) && value >= 1
        },
        message: 'Beneficiary count must be a positive integer of at least 1.',
      },
    },
    preferredPickupTime: {
      type: Date,
      required: [true, 'Preferred pickup time is required.'],
      validate: {
        validator: isValidDate,
        message: 'Preferred pickup time must be a valid date.',
      },
    },
    message: {
      type: String,
      trim: true,
      maxlength: [1000, 'Message cannot exceed 1000 characters.'],
      default: '',
    },

    // 3. Request status
    status: {
      type: String,
      lowercase: true,
      trim: true,
      enum: {
        values: REQUEST_STATUSES,
        message:
          'Status must be pending, approved, rejected, cancelled, expired, or completed.',
      },
      default: 'pending',
    },

    // 4. Allocation and pickup
    approvedQuantity: {
      type: Number,
      default: 0,
      validate: [
        {
          validator(value) {
            if (!Number.isFinite(value) || value < 0) return false
            if (Number.isFinite(this.requestedQuantity)) {
              return value <= this.requestedQuantity + 1e-9
            }
            return true
          },
          message:
            'Approved quantity cannot be negative or greater than requested quantity.',
        },
        {
          validator(value) {
            if (this.status === 'approved' || this.status === 'completed') {
              return Number.isFinite(value) && value > 0
            }
            return true
          },
          message:
            'Approved quantity must be greater than zero when a request is approved or completed.',
        },
      ],
    },
    pickupStatus: {
      type: String,
      lowercase: true,
      trim: true,
      enum: {
        values: PICKUP_STATUSES,
        message:
          'Pickup status must be not_scheduled, scheduled, picked_up, handed_over, or failed.',
      },
      default: 'not_scheduled',
    },
    pickupNotes: {
      type: String,
      trim: true,
      maxlength: [1000, 'Pickup notes cannot exceed 1000 characters.'],
      default: '',
    },
  },
  {
    timestamps: true,
  },
)

// Indexes covering donation, receiver, status, and duplicate active-request prevention (no duplicates).
requestSchema.index(
  { donation: 1, receiver: 1 },
  {
    unique: true,
    partialFilterExpression: {
      status: { $in: ACTIVE_REQUEST_STATUSES },
    },
  },
)
requestSchema.index({ donation: 1, status: 1, createdAt: -1 })
requestSchema.index({ receiver: 1, status: 1, createdAt: -1 })
requestSchema.index({ status: 1, createdAt: -1 })

/**
 * Validates that a user account is an existing receiver and a donation is eligible
 * for request submission or approval without modifying donation inventory.
 */
requestSchema.statics.validateEligibility = function validateEligibility({
  receiverUser,
  donationDoc,
  requestedQuantity = 0,
  approvedQuantity = 0,
  targetStatus = 'pending',
  now = new Date(),
}) {
  if (!receiverUser) {
    return { valid: false, reason: 'Referenced receiver user does not exist.' }
  }
  if (receiverUser.role !== 'receiver') {
    return {
      valid: false,
      reason: 'Only a receiver account can create a food request.',
    }
  }
  if (!donationDoc) {
    return { valid: false, reason: 'Referenced donation does not exist.' }
  }

  const deadlineMs =
    donationDoc.safetyDeadline instanceof Date
      ? donationDoc.safetyDeadline.getTime()
      : Date.parse(donationDoc.safetyDeadline)

  const isExpired =
    donationDoc.status === 'expired' ||
    !Number.isFinite(deadlineMs) ||
    deadlineMs <= now.getTime()

  if (isExpired) {
    return {
      valid: false,
      reason: 'Donation has expired and cannot be requested or approved.',
    }
  }

  if (
    donationDoc.status === 'cancelled' ||
    donationDoc.status === 'completed' ||
    donationDoc.status === 'draft'
  ) {
    return {
      valid: false,
      reason: `Donation with status "${donationDoc.status}" is not open for requests.`,
    }
  }

  if (targetStatus === 'approved') {
    if (!Number.isFinite(approvedQuantity) || approvedQuantity <= 0) {
      return {
        valid: false,
        reason: 'Approved quantity must be greater than zero.',
      }
    }
    if (
      Number.isFinite(requestedQuantity) &&
      approvedQuantity > requestedQuantity + 1e-9
    ) {
      return {
        valid: false,
        reason: 'Approved quantity cannot exceed requested quantity.',
      }
    }
    if (
      !Number.isFinite(donationDoc.remainingQuantity) ||
      donationDoc.remainingQuantity < approvedQuantity - 1e-9
    ) {
      return {
        valid: false,
        reason:
          'Insufficient remaining donation quantity to approve this allocation.',
      }
    }
  } else if (
    !Number.isFinite(donationDoc.remainingQuantity) ||
    donationDoc.remainingQuantity <= 0
  ) {
    return {
      valid: false,
      reason: 'Donation has no remaining quantity available to request.',
    }
  }

  return { valid: true, reason: null }
}

// Force initial submission defaults so creating a request cannot self-approve or allocate inventory.
requestSchema.pre('validate', function () {
  if (this.isNew) {
    this.status = 'pending'
    this.approvedQuantity = 0
    this.pickupStatus = 'not_scheduled'
  }
})

// Enforce receiver role, active-request uniqueness, and donation eligibility on submission or approval.
// Transitions to rejected, cancelled, expired, or completed are never blocked by subsequent donation expiry/depletion.
// Atomic donation quantity reservation will be executed separately by backend allocation services.
requestSchema.pre('save', async function () {
  if (mongoose.connection.readyState !== 1) return

  const needsDonationEligibilityCheck =
    this.isNew ||
    (this.isModified('status') && this.status === 'approved') ||
    (this.status === 'approved' && this.isModified('approvedQuantity'))

  if (needsDonationEligibilityCheck) {
    const [receiverUser, donationDoc] = await Promise.all([
      User.findById(this.receiver).select('role accountStatus').lean(),
      Donation.findById(this.donation)
        .select('status safetyDeadline remainingQuantity')
        .lean(),
    ])

    const eligibility = this.constructor.validateEligibility({
      receiverUser,
      donationDoc,
      requestedQuantity: this.requestedQuantity,
      approvedQuantity: this.approvedQuantity,
      targetStatus: this.status,
    })

    if (!eligibility.valid) {
      throw new Error(eligibility.reason)
    }
  }

  if (this.isNew && ACTIVE_REQUEST_STATUSES.includes(this.status)) {
    const duplicateActive = await this.constructor.exists({
      donation: this.donation,
      receiver: this.receiver,
      status: { $in: ACTIVE_REQUEST_STATUSES },
      _id: { $ne: this._id },
    })

    if (duplicateActive) {
      throw new Error(
        'An active pending or approved request already exists from this receiver for this donation.',
      )
    }
  }
})

requestSchema.set('toJSON', {
  transform(_doc, ret) {
    delete ret.__v
    return ret
  },
})

const Request = mongoose.model('Request', requestSchema)

module.exports = Request
module.exports.REQUEST_STATUSES = REQUEST_STATUSES
module.exports.ACTIVE_REQUEST_STATUSES = ACTIVE_REQUEST_STATUSES
module.exports.PICKUP_STATUSES = PICKUP_STATUSES
