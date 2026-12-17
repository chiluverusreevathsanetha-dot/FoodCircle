const mongoose = require('mongoose')
const Request = require('./Request')
const User = require('./User')

const REVIEW_TYPES = ['donor_to_receiver', 'receiver_to_donor']
const REVIEW_MODERATION_STATUSES = ['visible', 'hidden', 'removed']

const reviewSchema = new mongoose.Schema(
  {
    // 1. References (immutable after creation so review history cannot be reassigned)
    request: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Request',
      required: [true, 'Request reference is required.'],
      immutable: true,
    },
    reviewer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Reviewer user reference is required.'],
      immutable: true,
    },
    reviewee: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Reviewee user reference is required.'],
      immutable: true,
      validate: {
        validator(value) {
          if (!value || !this.reviewer) return true
          return String(value) !== String(this.reviewer)
        },
        message: 'A user cannot review themselves.',
      },
    },

    // 2. Review information
    rating: {
      type: Number,
      required: [true, 'Rating is required.'],
      validate: {
        validator(value) {
          return Number.isInteger(value) && value >= 1 && value <= 5
        },
        message: 'Rating must be an integer between 1 and 5.',
      },
    },
    comment: {
      type: String,
      trim: true,
      maxlength: [1000, 'Comment cannot exceed 1000 characters.'],
      default: '',
    },
    reviewType: {
      type: String,
      required: [true, 'Review type is required.'],
      lowercase: true,
      trim: true,
      immutable: true,
      enum: {
        values: REVIEW_TYPES,
        message: 'Review type must be donor_to_receiver or receiver_to_donor.',
      },
    },

    // 3. Moderation & history preservation (reviews are soft-hidden/removed, never hard-deleted)
    moderationStatus: {
      type: String,
      lowercase: true,
      trim: true,
      enum: {
        values: REVIEW_MODERATION_STATUSES,
        message: 'Moderation status must be visible, hidden, or removed.',
      },
      default: 'visible',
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

// Compound unique index enforces one review per request per reviewer without duplicate field indexes.
reviewSchema.index({ request: 1, reviewer: 1 }, { unique: true })
reviewSchema.index({ reviewer: 1, createdAt: -1 })
reviewSchema.index({ reviewee: 1, moderationStatus: 1, createdAt: -1 })

/**
 * Validates completed handover state, participant membership, and role alignment with reviewType.
 * Backend review services should call this before saving so validation never relies on client checks alone.
 */
reviewSchema.statics.validateReviewContext = function validateReviewContext({
  requestDoc,
  donationDoc,
  reviewerUser,
  revieweeUser,
  reviewerId,
  revieweeId,
  reviewType,
}) {
  if (!reviewerId || !revieweeId) {
    return { valid: false, reason: 'Reviewer and reviewee are required.' }
  }
  if (String(reviewerId) === String(revieweeId)) {
    return { valid: false, reason: 'A user cannot review themselves.' }
  }
  if (!requestDoc) {
    return { valid: false, reason: 'Referenced request does not exist.' }
  }
  if (
    requestDoc.status !== 'completed' ||
    requestDoc.pickupStatus !== 'handed_over'
  ) {
    return {
      valid: false,
      reason:
        'Reviews can only be submitted after the request status is completed and pickupStatus is handed_over.',
    }
  }

  const resolvedDonorId = donationDoc?.donor || requestDoc.donation?.donor
  const resolvedReceiverId = requestDoc.receiver

  if (!resolvedDonorId || !resolvedReceiverId) {
    return {
      valid: false,
      reason: 'Could not verify donor and receiver participants for this request.',
    }
  }

  if (!reviewerUser || !revieweeUser) {
    return {
      valid: false,
      reason: 'Both reviewer and reviewee user accounts must exist.',
    }
  }

  if (reviewType === 'donor_to_receiver') {
    const participantsMatch =
      String(reviewerId) === String(resolvedDonorId) &&
      String(revieweeId) === String(resolvedReceiverId)
    if (!participantsMatch) {
      return {
        valid: false,
        reason:
          'Only the donor and receiver of this request can review each other.',
      }
    }
    if (reviewerUser.role !== 'donor' || revieweeUser.role !== 'receiver') {
      return {
        valid: false,
        reason:
          'donor_to_receiver reviews require a donor reviewer and a receiver reviewee.',
      }
    }
    return { valid: true, reason: null }
  }

  if (reviewType === 'receiver_to_donor') {
    const participantsMatch =
      String(reviewerId) === String(resolvedReceiverId) &&
      String(revieweeId) === String(resolvedDonorId)
    if (!participantsMatch) {
      return {
        valid: false,
        reason:
          'Only the receiver and donor of this request can review each other.',
      }
    }
    if (reviewerUser.role !== 'receiver' || revieweeUser.role !== 'donor') {
      return {
        valid: false,
        reason:
          'receiver_to_donor reviews require a receiver reviewer and a donor reviewee.',
      }
    }
    return { valid: true, reason: null }
  }

  return { valid: false, reason: 'Invalid review type.' }
}

// Enforce request completion, participant verification, role match, and single-review rule on DB save.
reviewSchema.pre('save', async function () {
  if (mongoose.connection.readyState !== 1) return

  const [requestDoc, reviewerUser, revieweeUser] = await Promise.all([
    Request.findById(this.request)
      .populate('donation', 'donor')
      .select('donation receiver status pickupStatus')
      .lean(),
    User.findById(this.reviewer).select('role').lean(),
    User.findById(this.reviewee).select('role').lean(),
  ])

  const check = this.constructor.validateReviewContext({
    requestDoc,
    donationDoc: requestDoc?.donation,
    reviewerUser,
    revieweeUser,
    reviewerId: this.reviewer,
    revieweeId: this.reviewee,
    reviewType: this.reviewType,
  })

  if (!check.valid) {
    throw new Error(check.reason)
  }

  if (this.isNew) {
    const existing = await this.constructor.exists({
      request: this.request,
      reviewer: this.reviewer,
      _id: { $ne: this._id },
    })
    if (existing) {
      throw new Error('You have already submitted a review for this request.')
    }
  }
})

reviewSchema.set('toJSON', {
  transform(_doc, ret) {
    delete ret.__v
    return ret
  },
})

const Review = mongoose.model('Review', reviewSchema)

module.exports = Review
module.exports.REVIEW_TYPES = REVIEW_TYPES
module.exports.REVIEW_MODERATION_STATUSES = REVIEW_MODERATION_STATUSES
