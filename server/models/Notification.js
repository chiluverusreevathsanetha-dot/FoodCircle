const mongoose = require('mongoose')
const User = require('./User')

const NOTIFICATION_TYPES = [
  'new_request',
  'request_approved',
  'request_rejected',
  'donation_expiring',
  'donation_expired',
  'pickup_reminder',
  'pickup_completed',
  'request_cancelled',
  'system_announcement',
]

function isValidDate(value) {
  return value instanceof Date && Number.isFinite(value.getTime())
}

const notificationSchema = new mongoose.Schema(
  {
    // 1. Recipient
    recipient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Recipient user reference is required.'],
    },

    // 2. Notification content
    title: {
      type: String,
      required: [true, 'Notification title is required.'],
      trim: true,
      minlength: [2, 'Notification title must be at least 2 characters long.'],
      maxlength: [160, 'Notification title cannot exceed 160 characters.'],
    },
    message: {
      type: String,
      required: [true, 'Notification message is required.'],
      trim: true,
      minlength: [2, 'Notification message must be at least 2 characters long.'],
      maxlength: [1000, 'Notification message cannot exceed 1000 characters.'],
    },
    type: {
      type: String,
      required: [true, 'Notification type is required.'],
      lowercase: true,
      trim: true,
      enum: {
        values: NOTIFICATION_TYPES,
        message: 'Invalid notification type.',
      },
    },

    // 3. Related records
    relatedDonation: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Donation',
      default: null,
    },
    relatedRequest: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Request',
      default: null,
    },

    // 4. Read, archive, and deduplication metadata (persistent notifications; no TTL expiry)
    eventKey: {
      type: String,
      trim: true,
      maxlength: [200, 'Event key cannot exceed 200 characters.'],
      default: undefined,
    },
    isArchived: {
      type: Boolean,
      default: false,
    },
    archivedAt: {
      type: Date,
      default: null,
    },
    isRead: {
      type: Boolean,
      default: false,
    },
    readAt: {
      type: Date,
      default: null,
      validate: [
        {
          validator(value) {
            if (this.isRead) {
              return isValidDate(value)
            }
            return true
          },
          message:
            'A valid readAt date is required when a notification is marked as read.',
        },
        {
          validator(value) {
            if (!this.isRead && value !== null && value !== undefined) {
              return false
            }
            return true
          },
          message: 'Unread notifications must not have a readAt timestamp.',
        },
      ],
    },
  },
  {
    timestamps: true,
  },
)

// Indexes for active newest-first feed, unread counts, and idempotent retry deduplication (no duplicates, no TTL expiry).
notificationSchema.index({ recipient: 1, isArchived: 1, createdAt: -1 })
notificationSchema.index({ recipient: 1, isArchived: 1, isRead: 1 })
notificationSchema.index(
  { recipient: 1, eventKey: 1 },
  {
    unique: true,
    partialFilterExpression: {
      eventKey: { $type: 'string' },
    },
  },
)

/**
 * Marks this notification read with a validated timestamp.
 */
notificationSchema.methods.markAsRead = function markAsRead(timestamp = new Date()) {
  this.isRead = true
  this.readAt = timestamp
  return this
}

// Verify referenced recipient User exists when persisted against a live MongoDB connection.
notificationSchema.pre('save', async function () {
  if (!this.isModified('recipient')) return
  if (mongoose.connection.readyState !== 1) return

  const recipientExists = await User.exists({ _id: this.recipient })
  if (!recipientExists) {
    throw new Error('Referenced recipient User document does not exist.')
  }
})

notificationSchema.set('toJSON', {
  transform(_doc, ret) {
    delete ret.__v
    return ret
  },
})

const Notification = mongoose.model('Notification', notificationSchema)

module.exports = Notification
module.exports.NOTIFICATION_TYPES = NOTIFICATION_TYPES
