const Notification = require('../models/Notification')
const User = require('../models/User')
const ApiError = require('../utils/ApiError')

// Optional real-time transport callback (structured for future authenticated Socket.IO user rooms)
let realtimeNotifier = null

function registerRealtimeNotifier(fn) {
  realtimeNotifier = typeof fn === 'function' ? fn : null
}

function formatNotificationResponse(doc) {
  return {
    id: doc._id,
    recipient: doc.recipient,
    title: doc.title,
    message: doc.message,
    type: doc.type,
    relatedDonation: doc.relatedDonation || null,
    relatedRequest: doc.relatedRequest || null,
    isRead: Boolean(doc.isRead),
    readAt: doc.readAt || null,
    createdAt: doc.createdAt,
    updatedAt: doc.updatedAt,
  }
}

function emitRealtimeSafe(notificationDocs) {
  if (!realtimeNotifier || !Array.isArray(notificationDocs)) return
  for (const doc of notificationDocs) {
    try {
      realtimeNotifier(
        doc.recipient.toString(),
        formatNotificationResponse(doc),
      )
    } catch (err) {
      console.error('Realtime notification emit skipped:', err.message)
    }
  }
}

/**
 * Safely persists one or more notifications outside caller business transactions,
 * ignoring duplicate eventKey retries and swallowing dispatch errors so core workflows never roll back.
 */
async function notifyBatchSafe(items) {
  const inputList = Array.isArray(items) ? items : [items]
  if (inputList.length === 0) {
    return { createdCount: 0, notifications: [] }
  }

  const sanitizedDocs = inputList
    .filter((item) => item && item.recipient && item.title && item.message && item.type)
    .map((item) => ({
      recipient: item.recipient,
      title: String(item.title).trim().slice(0, 160),
      message: String(item.message).trim().slice(0, 1000),
      type: String(item.type).trim().toLowerCase(),
      relatedDonation: item.relatedDonation || null,
      relatedRequest: item.relatedRequest || null,
      ...(typeof item.eventKey === 'string' && item.eventKey.trim()
        ? { eventKey: item.eventKey.trim().slice(0, 200) }
        : {}),
      isArchived: false,
      archivedAt: null,
      isRead: false,
      readAt: null,
    }))

  if (sanitizedDocs.length === 0) {
    return { createdCount: 0, notifications: [] }
  }

  try {
    const inserted = await Notification.insertMany(sanitizedDocs, {
      ordered: false,
    })
    emitRealtimeSafe(inserted)
    return {
      createdCount: inserted.length,
      notifications: inserted,
    }
  } catch (error) {
    // BulkWrite / ordered:false reports insertedDocs even when duplicate eventKey (11000) rows were skipped
    const insertedFromPartial = Array.isArray(error?.insertedDocs)
      ? error.insertedDocs
      : []

    if (insertedFromPartial.length > 0) {
      emitRealtimeSafe(insertedFromPartial)
    }

    const writeErrors = Array.isArray(error?.writeErrors) ? error.writeErrors : []
    const onlyDuplicateKeyErrors =
      error?.code === 11000 ||
      (writeErrors.length > 0 &&
        writeErrors.every((we) => we?.code === 11000 || we?.err?.code === 11000))

    if (!onlyDuplicateKeyErrors) {
      console.error('Notification dispatch failed safely:', error.message)
    }

    return {
      createdCount: insertedFromPartial.length,
      notifications: insertedFromPartial,
    }
  }
}

async function notifySafe(item) {
  return notifyBatchSafe([item])
}

/**
 * Lists active (non-archived) notifications for the authenticated recipient, newest first.
 */
async function listMyNotifications(
  recipientId,
  { page = 1, limit = 10, isRead = undefined, type = '' } = {},
) {
  const filter = {
    recipient: recipientId,
    isArchived: false,
  }

  if (typeof isRead === 'boolean') {
    filter.isRead = isRead
  }

  if (type) {
    filter.type = type
  }

  const skip = (page - 1) * limit

  const [notifications, total, unreadCount] = await Promise.all([
    Notification.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
    Notification.countDocuments(filter),
    Notification.countDocuments({
      recipient: recipientId,
      isArchived: false,
      isRead: false,
    }),
  ])

  const totalPages = Math.max(1, Math.ceil(total / limit))

  return {
    notifications: notifications.map(formatNotificationResponse),
    unreadCount,
    pagination: {
      total,
      page,
      limit,
      totalPages,
      hasNextPage: page < totalPages,
      hasPrevPage: page > 1,
    },
  }
}

/**
 * Returns unread active notification count for the authenticated user.
 */
async function getUnreadNotificationCount(recipientId) {
  const unreadCount = await Notification.countDocuments({
    recipient: recipientId,
    isArchived: false,
    isRead: false,
  })
  return { unreadCount }
}

/**
 * Marks a single notification owned by recipientId as read.
 */
async function markNotificationAsRead(notificationId, recipientId) {
  const notification = await Notification.findById(notificationId)
  if (!notification || notification.isArchived) {
    throw new ApiError(404, 'Notification not found.')
  }

  if (notification.recipient.toString() !== recipientId.toString()) {
    throw new ApiError(
      403,
      'You do not have permission to update another user’s notification.',
    )
  }

  if (!notification.isRead) {
    notification.markAsRead(new Date())
    await notification.save()
  }

  return formatNotificationResponse(notification)
}

/**
 * Marks all active unread notifications for recipientId as read.
 */
async function markAllNotificationsAsRead(recipientId) {
  const now = new Date()
  const result = await Notification.updateMany(
    {
      recipient: recipientId,
      isArchived: false,
      isRead: false,
    },
    {
      $set: {
        isRead: true,
        readAt: now,
      },
    },
  )

  return {
    updatedCount: result.modifiedCount || 0,
  }
}

/**
 * Soft-deletes (archives) one notification belonging to recipientId while preserving history.
 */
async function archiveNotification(notificationId, recipientId) {
  const notification = await Notification.findById(notificationId)
  if (!notification || notification.isArchived) {
    throw new ApiError(404, 'Notification not found.')
  }

  if (notification.recipient.toString() !== recipientId.toString()) {
    throw new ApiError(
      403,
      'You do not have permission to delete another user’s notification.',
    )
  }

  notification.isArchived = true
  notification.archivedAt = new Date()
  await notification.save()

  return formatNotificationResponse(notification)
}

/**
 * Sends a targeted admin announcement to active eligible users matching targetAudience.
 */
async function publishSystemAnnouncement({
  title,
  message,
  targetAudience = 'all',
  announcementKey = '',
}) {
  const audienceFilter =
    targetAudience === 'donor'
      ? { role: 'donor', accountStatus: 'active', isEmailVerified: true }
      : targetAudience === 'receiver'
        ? {
            role: 'receiver',
            accountStatus: 'active',
            isEmailVerified: true,
            organizationApprovalStatus: 'approved',
          }
        : {
            $or: [
              { role: 'donor', accountStatus: 'active', isEmailVerified: true },
              {
                role: 'receiver',
                accountStatus: 'active',
                isEmailVerified: true,
                organizationApprovalStatus: 'approved',
              },
            ],
          }

  const recipients = await User.find(audienceFilter).select('_id').lean()
  if (recipients.length === 0) {
    return { recipientCount: 0, createdCount: 0 }
  }

  const items = recipients.map((userDoc) => ({
    recipient: userDoc._id,
    title,
    message,
    type: 'system_announcement',
    relatedDonation: null,
    relatedRequest: null,
    ...(announcementKey
      ? { eventKey: `announcement:${announcementKey}:${userDoc._id}` }
      : {}),
  }))

  const outcome = await notifyBatchSafe(items)
  return {
    recipientCount: recipients.length,
    createdCount: outcome.createdCount,
  }
}

module.exports = {
  registerRealtimeNotifier,
  notifyBatchSafe,
  notifySafe,
  listMyNotifications,
  getUnreadNotificationCount,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  archiveNotification,
  publishSystemAnnouncement,
}
