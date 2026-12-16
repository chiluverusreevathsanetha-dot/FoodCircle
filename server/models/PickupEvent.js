const mongoose = require('mongoose')
const Donation = require('./Donation')
const Request = require('./Request')
const User = require('./User')

const TRANSPORTATION_METHODS = ['donor_delivery', 'receiver_collection']

const PICKUP_EVENT_STATUSES = [
  'scheduled',
  'in_progress',
  'picked_up',
  'handed_over',
  'failed',
  'cancelled',
]

const ACTIVE_PICKUP_STATUSES = ['scheduled', 'in_progress', 'picked_up']

function isValidDate(value) {
  return value instanceof Date && Number.isFinite(value.getTime())
}

const handoverConfirmationSchema = new mongoose.Schema(
  {
    donorConfirmed: {
      type: Boolean,
      default: false,
    },
    receiverConfirmed: {
      type: Boolean,
      default: false,
    },
    confirmedAt: {
      type: Date,
      default: null,
    },
  },
  { _id: false },
)

const pickupEventSchema = new mongoose.Schema(
  {
    // 1. References
    donation: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Donation',
      required: [true, 'Donation reference is required.'],
    },
    request: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Request',
      required: [true, 'Request reference is required.'],
    },
    donor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Donor user reference is required.'],
    },
    receiver: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Receiver user reference is required.'],
    },

    // 2. Pickup schedule
    scheduledPickupTime: {
      type: Date,
      required: [true, 'Scheduled pickup time is required.'],
      validate: {
        validator: isValidDate,
        message: 'Scheduled pickup time must be a valid date.',
      },
    },
    actualPickupTime: {
      type: Date,
      validate: {
        validator(value) {
          if (value === null || value === undefined) return true
          if (!isValidDate(value)) return false
          if (
            isValidDate(this.scheduledPickupTime) &&
            value.getTime() < this.scheduledPickupTime.getTime()
          ) {
            const hasReason =
              (typeof this.notes === 'string' && this.notes.trim().length > 0) ||
              (typeof this.transportNotes === 'string' &&
                this.transportNotes.trim().length > 0)
            return hasReason
          }
          return true
        },
        message:
          'Actual pickup time cannot be earlier than scheduled pickup time without an explicitly recorded reason in notes or transportNotes.',
      },
    },
    estimatedArrivalTime: {
      type: Date,
      validate: {
        validator(value) {
          if (value === null || value === undefined) return true
          return isValidDate(value)
        },
        message: 'Estimated arrival time must be a valid date.',
      },
    },

    // 3. Transportation
    transportationMethod: {
      type: String,
      lowercase: true,
      trim: true,
      enum: {
        values: TRANSPORTATION_METHODS,
        message:
          'Transportation method must be donor_delivery or receiver_collection.',
      },
      default: 'receiver_collection',
    },
    transportNotes: {
      type: String,
      trim: true,
      maxlength: [1000, 'Transport notes cannot exceed 1000 characters.'],
      default: '',
    },

    // 4. Handover details
    status: {
      type: String,
      lowercase: true,
      trim: true,
      enum: {
        values: PICKUP_EVENT_STATUSES,
        message:
          'Status must be scheduled, in_progress, picked_up, handed_over, failed, or cancelled.',
      },
      default: 'scheduled',
      validate: {
        validator(value) {
          if (value !== 'handed_over') return true
          const conf = this.handoverConfirmation
          return Boolean(
            conf &&
              conf.donorConfirmed === true &&
              conf.receiverConfirmed === true &&
              isValidDate(conf.confirmedAt),
          )
        },
        message:
          'Handover cannot be marked handed_over until both donorConfirmed and receiverConfirmed are true with a valid confirmedAt timestamp.',
      },
    },
    handoverConfirmation: {
      type: handoverConfirmationSchema,
      default: () => ({
        donorConfirmed: false,
        receiverConfirmed: false,
        confirmedAt: null,
      }),
    },
    notes: {
      type: String,
      trim: true,
      maxlength: [1000, 'Notes cannot exceed 1000 characters.'],
      default: '',
    },
  },
  {
    timestamps: true,
  },
)

// Indexes covering request (partial unique active), donation, donor, receiver, and status without duplicates.
pickupEventSchema.index(
  { request: 1 },
  {
    unique: true,
    partialFilterExpression: {
      status: { $in: ACTIVE_PICKUP_STATUSES },
    },
  },
)
pickupEventSchema.index({ donation: 1, status: 1 })
pickupEventSchema.index({ donor: 1, status: 1, scheduledPickupTime: 1 })
pickupEventSchema.index({ receiver: 1, status: 1, scheduledPickupTime: 1 })
pickupEventSchema.index({ status: 1, scheduledPickupTime: 1 })

/**
 * Cross-document validation helper to be enforced in backend pickup services as well as DB hooks.
 */
pickupEventSchema.statics.validateCrossDocumentRules =
  function validateCrossDocumentRules({
    donationDoc,
    requestDoc,
    donorUser,
    receiverUser,
    donorId,
    receiverId,
    scheduledPickupTime,
    enforceDeadline = true,
  }) {
    if (!donationDoc) {
      return { valid: false, reason: 'Referenced donation does not exist.' }
    }
    if (!requestDoc) {
      return { valid: false, reason: 'Referenced request does not exist.' }
    }
    if (!donorUser || donorUser.role !== 'donor') {
      return { valid: false, reason: 'Referenced donor must be a valid donor account.' }
    }
    if (!receiverUser || receiverUser.role !== 'receiver') {
      return {
        valid: false,
        reason: 'Referenced receiver must be a valid receiver account.',
      }
    }

    if (String(requestDoc.donation) !== String(donationDoc._id)) {
      return {
        valid: false,
        reason: 'The referenced request does not belong to the referenced donation.',
      }
    }
    if (String(requestDoc.receiver) !== String(receiverId)) {
      return {
        valid: false,
        reason: 'The pickup receiver does not match the request receiver.',
      }
    }
    if (String(donationDoc.donor) !== String(donorId)) {
      return {
        valid: false,
        reason: 'The pickup donor does not match the donation donor.',
      }
    }

    if (enforceDeadline) {
      const deadlineMs =
        donationDoc.safetyDeadline instanceof Date
          ? donationDoc.safetyDeadline.getTime()
          : Date.parse(donationDoc.safetyDeadline)
      const scheduledMs =
        scheduledPickupTime instanceof Date
          ? scheduledPickupTime.getTime()
          : Date.parse(scheduledPickupTime)

      if (!Number.isFinite(deadlineMs) || !Number.isFinite(scheduledMs)) {
        return {
          valid: false,
          reason: 'Donation safety deadline and scheduled pickup time must be valid dates.',
        }
      }
      if (scheduledMs > deadlineMs) {
        return {
          valid: false,
          reason: 'Scheduled pickup time must not exceed the donation safety deadline.',
        }
      }
    }

    return { valid: true, reason: null }
  }

// Enforce cross-document consistency and prevent duplicate active pickups when connected to MongoDB.
pickupEventSchema.pre('save', async function () {
  if (mongoose.connection.readyState !== 1) return

  const [donationDoc, requestDoc, donorUser, receiverUser] = await Promise.all([
    Donation.findById(this.donation).select('donor safetyDeadline status').lean(),
    Request.findById(this.request).select('donation receiver status').lean(),
    User.findById(this.donor).select('role').lean(),
    User.findById(this.receiver).select('role').lean(),
  ])

  const check = this.constructor.validateCrossDocumentRules({
    donationDoc,
    requestDoc,
    donorUser,
    receiverUser,
    donorId: this.donor,
    receiverId: this.receiver,
    scheduledPickupTime: this.scheduledPickupTime,
    enforceDeadline:
      this.isNew ||
      this.isModified('scheduledPickupTime') ||
      ACTIVE_PICKUP_STATUSES.includes(this.status),
  })

  if (!check.valid) {
    throw new Error(check.reason)
  }

  if (ACTIVE_PICKUP_STATUSES.includes(this.status)) {
    const existingActive = await this.constructor.exists({
      request: this.request,
      status: { $in: ACTIVE_PICKUP_STATUSES },
      _id: { $ne: this._id },
    })
    if (existingActive) {
      throw new Error(
        'An active pickup event already exists for this request.',
      )
    }
  }
})

pickupEventSchema.set('toJSON', {
  transform(_doc, ret) {
    delete ret.__v
    return ret
  },
})

const PickupEvent = mongoose.model('PickupEvent', pickupEventSchema)

module.exports = PickupEvent
module.exports.TRANSPORTATION_METHODS = TRANSPORTATION_METHODS
module.exports.PICKUP_EVENT_STATUSES = PICKUP_EVENT_STATUSES
module.exports.ACTIVE_PICKUP_STATUSES = ACTIVE_PICKUP_STATUSES
