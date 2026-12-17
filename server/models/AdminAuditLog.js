const mongoose = require('mongoose')

const ADMIN_AUDIT_ACTION_TYPES = [
  'user_suspended',
  'user_reactivated',
  'organization_approved',
  'organization_rejected',
  'donation_moderated',
  'review_moderated',
  'system_announcement',
]

const ADMIN_AUDIT_TARGET_TYPES = [
  'User',
  'Organization',
  'Donation',
  'Review',
  'Platform',
]

const adminAuditLogSchema = new mongoose.Schema(
  {
    admin: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Acting administrator reference is required.'],
      immutable: true,
    },
    actionType: {
      type: String,
      required: [true, 'Audit action type is required.'],
      lowercase: true,
      trim: true,
      immutable: true,
      enum: {
        values: ADMIN_AUDIT_ACTION_TYPES,
        message: 'Invalid admin audit action type.',
      },
    },
    targetType: {
      type: String,
      required: [true, 'Audit target type is required.'],
      trim: true,
      immutable: true,
      enum: {
        values: ADMIN_AUDIT_TARGET_TYPES,
        message: 'Invalid admin audit target type.',
      },
    },
    targetId: {
      type: mongoose.Schema.Types.ObjectId,
      default: null,
      immutable: true,
    },
    targetSummary: {
      type: String,
      trim: true,
      maxlength: [200, 'Target summary cannot exceed 200 characters.'],
      default: '',
      immutable: true,
    },
    reason: {
      type: String,
      trim: true,
      maxlength: [500, 'Audit reason cannot exceed 500 characters.'],
      default: '',
      immutable: true,
    },
    previousState: {
      type: mongoose.Schema.Types.Mixed,
      default: null,
      immutable: true,
    },
    newState: {
      type: mongoose.Schema.Types.Mixed,
      default: null,
      immutable: true,
    },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
  },
)

adminAuditLogSchema.index({ createdAt: -1 })
adminAuditLogSchema.index({ admin: 1, createdAt: -1 })
adminAuditLogSchema.index({ targetType: 1, targetId: 1, createdAt: -1 })
adminAuditLogSchema.index({ actionType: 1, createdAt: -1 })

// Enforce append-only immutability on audit history records via standard Mongoose update/delete operations.
function rejectAuditMutation() {
  throw new Error('Admin audit log records are immutable and cannot be modified.')
}

adminAuditLogSchema.pre('updateOne', rejectAuditMutation)
adminAuditLogSchema.pre('updateMany', rejectAuditMutation)
adminAuditLogSchema.pre('findOneAndUpdate', rejectAuditMutation)
adminAuditLogSchema.pre('replaceOne', rejectAuditMutation)
adminAuditLogSchema.pre('findOneAndReplace', rejectAuditMutation)
adminAuditLogSchema.pre('deleteOne', rejectAuditMutation)
adminAuditLogSchema.pre('deleteMany', rejectAuditMutation)
adminAuditLogSchema.pre('findOneAndDelete', rejectAuditMutation)

adminAuditLogSchema.set('toJSON', {
  transform(_doc, ret) {
    delete ret.__v
    return ret
  },
})

const AdminAuditLog = mongoose.model('AdminAuditLog', adminAuditLogSchema)

module.exports = AdminAuditLog
module.exports.ADMIN_AUDIT_ACTION_TYPES = ADMIN_AUDIT_ACTION_TYPES
module.exports.ADMIN_AUDIT_TARGET_TYPES = ADMIN_AUDIT_TARGET_TYPES
