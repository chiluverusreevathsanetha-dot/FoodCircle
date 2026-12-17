const {
  validateNotificationId,
  validateNotificationListQuery,
  validateAnnouncementPayload,
} = require('../validators/notificationValidator')
const {
  listMyNotifications,
  getUnreadNotificationCount,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  archiveNotification,
  publishSystemAnnouncement,
} = require('../services/notificationService')

/**
 * GET /api/v1/notifications/my
 * Lists paginated active notifications belonging to the authenticated user.
 */
async function getMyNotifications(req, res, next) {
  try {
    const queryOptions = validateNotificationListQuery(req.query)
    const result = await listMyNotifications(req.user._id, queryOptions)

    return res.status(200).json({
      success: true,
      ...result,
    })
  } catch (error) {
    return next(error)
  }
}

/**
 * GET /api/v1/notifications/unread-count
 * Returns unread notification count for the authenticated user.
 */
async function getMyUnreadCount(req, res, next) {
  try {
    const result = await getUnreadNotificationCount(req.user._id)

    return res.status(200).json({
      success: true,
      ...result,
    })
  } catch (error) {
    return next(error)
  }
}

/**
 * PATCH /api/v1/notifications/:id/read
 * Marks a single notification owned by the authenticated user as read.
 */
async function markOneAsRead(req, res, next) {
  try {
    validateNotificationId(req.params.id)
    const notification = await markNotificationAsRead(req.params.id, req.user._id)

    return res.status(200).json({
      success: true,
      message: 'Notification marked as read.',
      notification,
    })
  } catch (error) {
    return next(error)
  }
}

/**
 * PATCH /api/v1/notifications/read-all
 * Marks all active notifications belonging to the authenticated user as read.
 */
async function markAllAsRead(req, res, next) {
  try {
    const result = await markAllNotificationsAsRead(req.user._id)

    return res.status(200).json({
      success: true,
      message: 'All unread notifications marked as read.',
      ...result,
    })
  } catch (error) {
    return next(error)
  }
}

/**
 * DELETE /api/v1/notifications/:id
 * Soft-deletes (archives) a single notification owned by the authenticated user.
 */
async function deleteMyNotification(req, res, next) {
  try {
    validateNotificationId(req.params.id)
    const notification = await archiveNotification(req.params.id, req.user._id)

    return res.status(200).json({
      success: true,
      message: 'Notification archived successfully.',
      notification,
    })
  } catch (error) {
    return next(error)
  }
}

/**
 * POST /api/v1/notifications/announcements
 * Allows an admin to publish a targeted platform announcement.
 */
async function createAnnouncement(req, res, next) {
  try {
    const payload = validateAnnouncementPayload(req.body)
    const result = await publishSystemAnnouncement(payload)

    return res.status(201).json({
      success: true,
      message: 'Platform announcement sent to targeted active users.',
      ...result,
    })
  } catch (error) {
    return next(error)
  }
}

module.exports = {
  getMyNotifications,
  getMyUnreadCount,
  markOneAsRead,
  markAllAsRead,
  deleteMyNotification,
  createAnnouncement,
}
