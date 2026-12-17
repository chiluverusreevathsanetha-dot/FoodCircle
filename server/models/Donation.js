const mongoose = require('mongoose')
const User = require('./User')
const { locationSchema } = require('../utils/geoSchema')

const DONATION_CATEGORIES = [
  'vegetarian',
  'non-vegetarian',
  'bakery',
  'dairy',
  'fruits',
  'vegetables',
  'snacks',
  'meals',
  'other',
]

const QUANTITY_UNITS = ['plates', 'kg', 'packets', 'servings', 'boxes']

const FOOD_TYPES = ['vegetarian', 'non-vegetarian', 'vegan', 'other']

const TRANSPORTATION_PREFERENCES = [
  'donor_delivery',
  'receiver_collection',
  'decide_later',
]

const DONATION_STATUSES = [
  'draft',
  'available',
  'partially_reserved',
  'reserved',
  'completed',
  'expired',
  'cancelled',
]

const DONATION_MODERATION_STATUSES = ['active', 'flagged', 'removed']

function isValidDate(value) {
  return value instanceof Date && Number.isFinite(value.getTime())
}

const donationSchema = new mongoose.Schema(
  {
    // 1. Donor information
    donor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Donor reference is required.'],
    },

    // 2. Food information
    foodName: {
      type: String,
      required: [true, 'Food name is required.'],
      trim: true,
      minlength: [2, 'Food name must be at least 2 characters long.'],
      maxlength: [150, 'Food name cannot exceed 150 characters.'],
    },
    category: {
      type: String,
      required: [true, 'Food category is required.'],
      lowercase: true,
      trim: true,
      enum: {
        values: DONATION_CATEGORIES,
        message:
          'Category must be vegetarian, non-vegetarian, bakery, dairy, fruits, vegetables, snacks, meals, or other.',
      },
    },
    description: {
      type: String,
      trim: true,
      maxlength: [1500, 'Description cannot exceed 1500 characters.'],
      default: '',
    },
    quantity: {
      type: Number,
      required: [true, 'Total quantity is required.'],
      validate: {
        validator(value) {
          return Number.isFinite(value) && value > 0
        },
        message: 'Quantity must be greater than zero.',
      },
    },
    unit: {
      type: String,
      required: [true, 'Quantity unit is required.'],
      lowercase: true,
      trim: true,
      enum: {
        values: QUANTITY_UNITS,
        message: 'Unit must be plates, kg, packets, servings, or boxes.',
      },
    },
    images: {
      type: [
        {
          type: String,
          trim: true,
          validate: {
            validator(url) {
              return typeof url === 'string' && url.length > 0 && url.length <= 1000
            },
            message: 'Each image URL must be a valid non-empty string.',
          },
        },
      ],
      default: [],
    },
    foodType: {
      type: String,
      lowercase: true,
      trim: true,
      enum: {
        values: FOOD_TYPES,
        message: 'Food type must be vegetarian, non-vegetarian, vegan, or other.',
      },
      default: 'other',
    },
    ingredients: {
      type: String,
      trim: true,
      maxlength: [1000, 'Ingredients cannot exceed 1000 characters.'],
      default: '',
    },
    allergens: {
      type: [
        {
          type: String,
          trim: true,
          maxlength: [80, 'Each allergen label cannot exceed 80 characters.'],
        },
      ],
      default: [],
    },
    storageInstructions: {
      type: String,
      trim: true,
      maxlength: [500, 'Storage instructions cannot exceed 500 characters.'],
      default: '',
    },
    preparedAt: {
      type: Date,
    },
    safetyDeadline: {
      type: Date,
      required: [true, 'Food safety deadline is required.'],
      validate: {
        validator(deadline) {
          if (!isValidDate(deadline)) return false
          if (isValidDate(this.preparedAt)) {
            return deadline.getTime() > this.preparedAt.getTime()
          }
          return true
        },
        message: 'Food safety deadline must be later than preparation time.',
      },
    },

    // 3. Pickup information
    pickupAddress: {
      type: String,
      required: [true, 'Pickup address is required.'],
      trim: true,
      minlength: [5, 'Pickup address must be at least 5 characters long.'],
      maxlength: [300, 'Pickup address cannot exceed 300 characters.'],
    },
    location: {
      type: locationSchema,
      default: undefined,
    },
    pickupStartTime: {
      type: Date,
      required: [true, 'Pickup start time is required.'],
      validate: {
        validator(startTime) {
          if (!isValidDate(startTime)) return false
          if (isValidDate(this.safetyDeadline)) {
            return startTime.getTime() <= this.safetyDeadline.getTime()
          }
          return true
        },
        message:
          'Pickup start time cannot be later than the food safety deadline.',
      },
    },
    pickupEndTime: {
      type: Date,
      required: [true, 'Pickup end time is required.'],
      validate: [
        {
          validator(endTime) {
            if (!isValidDate(endTime)) return false
            if (isValidDate(this.pickupStartTime)) {
              return endTime.getTime() > this.pickupStartTime.getTime()
            }
            return true
          },
          message: 'Pickup end time must be after pickup start time.',
        },
        {
          validator(endTime) {
            if (!isValidDate(endTime)) return false
            if (isValidDate(this.safetyDeadline)) {
              return endTime.getTime() <= this.safetyDeadline.getTime()
            }
            return true
          },
          message:
            'Pickup end time cannot exceed the food safety deadline regardless of transportation preference.',
        },
      ],
    },
    transportationPreference: {
      type: String,
      lowercase: true,
      trim: true,
      enum: {
        values: TRANSPORTATION_PREFERENCES,
        message:
          'Transportation preference must be donor_delivery, receiver_collection, or decide_later.',
      },
      default: 'receiver_collection',
    },

    // 4. Donation status
    status: {
      type: String,
      lowercase: true,
      trim: true,
      enum: {
        values: DONATION_STATUSES,
        message:
          'Status must be draft, available, partially_reserved, reserved, completed, expired, or cancelled.',
      },
      default: 'available',
    },
    reservedQuantity: {
      type: Number,
      default: 0,
      validate: {
        validator(value) {
          if (!Number.isFinite(value) || value < 0) return false
          if (Number.isFinite(this.quantity)) {
            return value <= this.quantity + 1e-9
          }
          return true
        },
        message: 'Reserved quantity cannot be negative or exceed total quantity.',
      },
    },
    remainingQuantity: {
      type: Number,
      required: [true, 'Remaining quantity is required.'],
      validate: {
        validator(value) {
          if (!Number.isFinite(value) || value < 0) return false
          if (Number.isFinite(this.quantity)) {
            if (value > this.quantity + 1e-9) return false
            if (Number.isFinite(this.reservedQuantity)) {
              return value + this.reservedQuantity <= this.quantity + 1e-9
            }
          }
          return true
        },
        message:
          'Remaining quantity cannot be negative or exceed available total quantity.',
      },
    },
    cancelledAt: {
      type: Date,
      default: null,
    },
    cancellationReason: {
      type: String,
      trim: true,
      maxlength: [500, 'Cancellation reason cannot exceed 500 characters.'],
      default: '',
    },
    expiredAt: {
      type: Date,
      default: null,
    },
    moderationStatus: {
      type: String,
      lowercase: true,
      trim: true,
      enum: {
        values: DONATION_MODERATION_STATUSES,
        message: 'Moderation status must be active, flagged, or removed.',
      },
      default: 'active',
    },
    moderatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    moderatedAt: {
      type: Date,
      default: null,
    },
    moderationReason: {
      type: String,
      trim: true,
      maxlength: [500, 'Moderation reason cannot exceed 500 characters.'],
      default: '',
    },
  },
  {
    timestamps: true,
  },
)

// Geospatial index for nearby-donation matching (single index definitions; no duplicates).
donationSchema.index({ location: '2dsphere' })
donationSchema.index({ status: 1, safetyDeadline: 1 })
donationSchema.index({ donor: 1, createdAt: -1 })

// Backend-controlled quantity initialization on creation: ignore any client-supplied reserved/remaining counts.
donationSchema.pre('validate', function () {
  if (this.isNew) {
    this.reservedQuantity = 0
    this.remainingQuantity =
      Number.isFinite(this.quantity) && this.quantity > 0 ? this.quantity : 0
  }
})

// Verify referenced donor User exists when persisted against a live MongoDB connection.
donationSchema.pre('save', async function () {
  if (!this.isModified('donor')) return
  if (mongoose.connection.readyState !== 1) return

  const donorExists = await User.exists({ _id: this.donor })
  if (!donorExists) {
    throw new Error('Referenced donor User document does not exist.')
  }
})

donationSchema.set('toJSON', {
  transform(_doc, ret) {
    delete ret.__v
    return ret
  },
})

const Donation = mongoose.model('Donation', donationSchema)

module.exports = Donation
module.exports.DONATION_CATEGORIES = DONATION_CATEGORIES
module.exports.QUANTITY_UNITS = QUANTITY_UNITS
module.exports.FOOD_TYPES = FOOD_TYPES
module.exports.TRANSPORTATION_PREFERENCES = TRANSPORTATION_PREFERENCES
module.exports.DONATION_STATUSES = DONATION_STATUSES
module.exports.DONATION_MODERATION_STATUSES = DONATION_MODERATION_STATUSES
