const express = require('express')
const {
  getMyNotifications,
  getMyUnreadCount,
  markOneAsRead,
  markAllAsRead,
  deleteMyNotification,
  createAnnouncement,
} = require('../controllers/notificationController')
const { protect, authorizeRoles } = require('../middleware/authMiddleware')

const router = express.Router()

router.use(protect)

router.get('/my', getMyNotifications)
router.get('/unread-count', getMyUnreadCount)
router.patch('/read-all', markAllAsRead)
router.post('/announcements', authorizeRoles('admin'), createAnnouncement)

router.patch('/:id/read', markOneAsRead)
router.delete('/:id', deleteMyNotification)

module.exports = router
