const mongoose = require('mongoose')
const User = require('./User')
const { QUANTITY_UNITS } = require('./Donation')

const MAX_REQUIREMENT_DISTANCE_KM = 100

const PREFERRED_CATEGORIES = [
  'meals',
  'fruits',
  'vegetables',
  'bakery',
  'dairy',
  'snacks',
  'other',
]

const DIETARY_PREFERENCES = [
  'vegetarian',
  'non_vegetarian',
  'vegan',
  'no_preference',
]

const foodRequirementSchema = new mongoose.Schema(
  {
    // 1. Receiver
    receiver: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Receiver user reference is required.'],
    },

    // 2. Food preferences
    preferredCategories: {
      type: [
        {
          type: String,
          lowercase: true,
          trim: true,
          enum: {
            values: PREFERRED_CATEGORIES,
            message:
              'Category must be meals, fruits, vegetables, bakery, dairy, snacks, or other.',
          },
        },
      ],
      default: [],
    },
    dietaryPreferences: {
      type: [
        {
          type: String,
          lowercase: true,
          trim: true,
          enum: {
            values: DIETARY_PREFERENCES,
            message:
              'Dietary preference must be vegetarian, non_vegetarian, vegan, or no_preference.',
          },
        },
      ],
      default: [],
    },
    excludedAllergens: {
      type: [
        {
          type: String,
          lowercase: true,
          trim: true,
          maxlength: [80, 'Each excluded allergen cannot exceed 80 characters.'],
        },
      ],
      default: [],
    },
    additionalNotes: {
      type: String,
      trim: true,
      maxlength: [1000, 'Additional notes cannot exceed 1000 characters.'],
      default: '',
    },

    // 3. Quantity and beneficiaries
    expectedQuantity: {
      type: Number,
      required: [true, 'Expected quantity is required.'],
      validate: {
        validator(value) {
          return Number.isFinite(value) && value > 0
        },
        message: 'Expected quantity must be greater than zero.',
      },
    },
    quantityUnit: {
      type: String,
      required: [true, 'Quantity unit is required.'],
      lowercase: true,
      trim: true,
      enum: {
        values: QUANTITY_UNITS,
        message: 'Quantity unit must be plates, kg, packets, servings, or boxes.',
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

    // 4. Pickup preferences
    maxDistanceKm: {
      type: Number,
      required: [true, 'Maximum distance in kilometers is required.'],
      validate: {
        validator(value) {
          return (
            Number.isFinite(value) &&
            value > 0 &&
            value <= MAX_REQUIREMENT_DISTANCE_KM
          )
        },
        message: `Maximum distance must be greater than 0 and at most ${MAX_REQUIREMENT_DISTANCE_KM} km.`,
      },
    },
    preferredPickupTimes: {
      type: [
        {
          type: String,
          trim: true,
          validate: {
            validator(slot) {
              return typeof slot === 'string' && slot.length > 0 && slot.length <= 100
            },
            message: 'Each preferred pickup window must be 1 to 100 characters.',
          },
        },
      ],
      default: [],
    },
    canCollectFood: {
      type: Boolean,
      default: false,
    },
    needsDelivery: {
      type: Boolean,
      default: false,
    },

    // 5. Requirement status
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  },
)

// Indexes for receiver lookup, matching, and enforcing at most one active requirement per receiver (no duplicates).
foodRequirementSchema.index({ receiver: 1, isActive: 1 })
foodRequirementSchema.index({ isActive: 1, preferredCategories: 1 })
foodRequirementSchema.index(
  { receiver: 1 },
  {
    unique: true,
    partialFilterExpression: { isActive: true },
  },
)

/**
 * Validates that a user account exists and has the receiver role.
 */
foodRequirementSchema.statics.validateReceiverUser = function validateReceiverUser(
  userDoc,
) {
  if (!userDoc) {
    return { valid: false, reason: 'Referenced receiver user does not exist.' }
  }
  if (userDoc.role !== 'receiver') {
    return {
      valid: false,
      reason: 'Only accounts with the receiver role can own food requirements.',
    }
  }
  return { valid: true, reason: null }
}

// Verify referenced receiver User exists and holds receiver role when connected to MongoDB.
foodRequirementSchema.pre('save', async function () {
  if (!this.isModified('receiver')) return
  if (mongoose.connection.readyState !== 1) return

  const receiverUser = await User.findById(this.receiver)
    .select('role accountStatus')
    .lean()

  const check = this.constructor.validateReceiverUser(receiverUser)
  if (!check.valid) {
    throw new Error(check.reason)
  }
})

foodRequirementSchema.set('toJSON', {
  transform(_doc, ret) {
    delete ret.__v
    return ret
  },
})

const FoodRequirement = mongoose.model('FoodRequirement', foodRequirementSchema)

module.exports = FoodRequirement
module.exports.PREFERRED_CATEGORIES = PREFERRED_CATEGORIES
module.exports.DIETARY_PREFERENCES = DIETARY_PREFERENCES
module.exports.QUANTITY_UNITS = QUANTITY_UNITS
module.exports.MAX_REQUIREMENT_DISTANCE_KM = MAX_REQUIREMENT_DISTANCE_KM
