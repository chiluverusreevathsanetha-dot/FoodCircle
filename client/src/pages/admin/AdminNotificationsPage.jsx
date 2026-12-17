import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  AlertTriangle,
  Bell,
  BellRing,
  Building2,
  CheckCheck,
  CheckCircle2,
  Clock,
  Eye,
  Flag,
  MailOpen,
  Megaphone,
  Package,
  RotateCcw,
  Server,
  ShieldAlert,
  Trash2,
  UserPlus,
} from 'lucide-react'
import {
  AdminAnnouncementModal,
  AdminNotificationDetailsModal,
  AdminSummaryCard,
} from '../../components/admin'
import {
  Badge,
  Button,
  Card,
  EmptyState,
  Input,
  Modal,
  PageHeading,
  Select,
  Textarea,
} from '../../components/common'
import {
  ADMIN_CATEGORY_FILTER_OPTIONS,
  ADMIN_NOTIFICATION_STATUS_FILTERS,
  ANNOUNCEMENT_AUDIENCE_OPTIONS,
  DEMO_ADMIN_NOTIFICATIONS,
} from '../../data/adminNotificationsData.js'

const CATEGORY_ICON_MAP = {
  'New User Registrations': UserPlus,
  'Organization Applications': Building2,
  'Reported Donations': Package,
  'Reported Requests': Flag,
  'Delayed Pickups': Clock,
  'Disputed Handovers': AlertTriangle,
  'System Alerts': Server,
  'Platform Announcements': Megaphone,
}

const PRIORITY_BADGE_MAP = {
  High: 'danger',
  Medium: 'warning',
  Low: 'neutral',
}

/**
 * FoodCircle Admin Notifications Management page with alert filters, actions, and demo announcement composer.
 */
export default function AdminNotificationsPage() {
  const navigate = useNavigate()

  const [notifications, setNotifications] = useState(DEMO_ADMIN_NOTIFICATIONS)
  const [statusFilter, setStatusFilter] = useState('all')
  const [categoryFilter, setCategoryFilter] = useState('All')

  const [announcementTitle, setAnnouncementTitle] = useState('')
  const [announcementAudience, setAnnouncementAudience] = useState('All Users')
  const [announcementMessage, setAnnouncementMessage] = useState('')
  const [announcementErrors, setAnnouncementErrors] = useState({})
  const [previewAnnouncement, setPreviewAnnouncement] = useState(null)

  const [viewingNotification, setViewingNotification] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [feedbackBanner, setFeedbackBanner] = useState(null)

  const summaryCounts = useMemo(() => {
    const total = notifications.length
    const unread = notifications.filter((n) => !n.read).length
    const systemAlerts = notifications.filter(
      (n) => n.category === 'System Alerts',
    ).length
    const importantAlerts = notifications.filter(
      (n) => n.priority === 'High',
    ).length
    return { total, unread, systemAlerts, importantAlerts }
  }, [notifications])

  const statusTabCounts = useMemo(() => {
    return {
      all: notifications.length,
      unread: notifications.filter((n) => !n.read).length,
      read: notifications.filter((n) => n.read).length,
      high: notifications.filter((n) => n.priority === 'High').length,
    }
  }, [notifications])

  const filteredNotifications = useMemo(() => {
    return notifications.filter((item) => {
      if (statusFilter === 'unread' && item.read) return false
      if (statusFilter === 'read' && !item.read) return false
      if (statusFilter === 'high' && item.priority !== 'High') return false
      if (categoryFilter !== 'All' && item.category !== categoryFilter) {
        return false
      }
      return true
    })
  }, [notifications, statusFilter, categoryFilter])

  const hasActiveFilters = statusFilter !== 'all' || categoryFilter !== 'All'

  const handleToggleRead = (target) => {
    const nextRead = !target.read
    setNotifications((prev) =>
      prev.map((item) =>
        item.id === target.id ? { ...item, read: nextRead } : item,
      ),
    )
    setFeedbackBanner({
      title: nextRead
        ? 'Marked notification as read (Demo)'
        : 'Marked notification as unread (Demo)',
      message: `"${target.title}" updated in local demo state.`,
    })
  }

  const handleMarkAllRead = () => {
    setNotifications((prev) => prev.map((item) => ({ ...item, read: true })))
    setFeedbackBanner({
      title: 'All notifications marked as read (Demo)',
      message: 'Unread count cleared in local session state.',
    })
  }

  const handleConfirmDelete = () => {
    if (!deleteTarget) return
    const removedTitle = deleteTarget.title
    setNotifications((prev) =>
      prev.filter((item) => item.id !== deleteTarget.id),
    )
    setDeleteTarget(null)
    setFeedbackBanner({
      title: 'Notification deleted (Demo)',
      message: `Removed "${removedTitle}" from the local sample list.`,
    })
  }

  const handleRestoreDemo = () => {
    setNotifications(DEMO_ADMIN_NOTIFICATIONS)
    setStatusFilter('all')
    setCategoryFilter('All')
    setFeedbackBanner({
      title: 'Sample notifications restored (Demo)',
      message: 'Reloaded the default set of sample administrative alerts.',
    })
  }

  const handleAnnouncementSubmit = (event) => {
    event.preventDefault()
    const nextErrors = {}

    if (!announcementTitle.trim()) {
      nextErrors.title = 'Announcement title is required.'
    }
    if (!announcementMessage.trim()) {
      nextErrors.message = 'Please enter an announcement message.'
    }

    setAnnouncementErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    setPreviewAnnouncement({
      title: announcementTitle.trim(),
      audience: announcementAudience,
      message: announcementMessage.trim(),
    })
  }

  const handleConfirmPublishAnnouncement = (draft) => {
    const timeLabel = `Today · ${new Date().toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    })} (Demo)`

    const newEntry = {
      id: `adm-ann-${Date.now()}`,
      title: draft.title,
      description: draft.message,
      category: 'Platform Announcements',
      priority: 'Medium',
      dateTime: timeLabel,
      read: false,
      targetAudience: draft.audience,
      targetPath: '/admin/notifications',
      details: `Demo announcement published for ${draft.audience}. No emails or push notifications were sent.`,
    }

    setNotifications((prev) => [newEntry, ...prev])
    setPreviewAnnouncement(null)
    setAnnouncementTitle('')
    setAnnouncementMessage('')
    setAnnouncementAudience('All Users')
    setAnnouncementErrors({})
    setFeedbackBanner({
      title: 'Platform announcement added to demo feed (Demo only)',
      message: `Preview created for target audience "${draft.audience}". Real email and push delivery are not connected.`,
    })
  }

  return (
    <div className="space-y-6 pb-10">
      <PageHeading
        eyebrow="Admin Workspace"
        title="Notifications Management"
        subtitle="Monitor important platform alerts and keep track of administrative announcements."
        onBack={() => navigate('/admin/dashboard')}
        backLabel="Back to Admin Overview"
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="warning" size="sm">
              Demo Alerts Only
            </Badge>
            <Button
              variant="secondary"
              size="sm"
              disabled={summaryCounts.unread === 0}
              leftIcon={<CheckCheck className="h-4 w-4" />}
              onClick={handleMarkAllRead}
            >
              Mark All as Read
            </Button>
          </div>
        }
      />

      {/* Demo & Privacy Notice */}
      <div className="flex items-start gap-3 rounded-2xl border border-brand-yellow bg-brand-yellow/45 px-4 py-3 text-xs text-brand-forest sm:text-sm">
        <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
        <p>
          <strong>Demo Alert Queue:</strong> All notifications, actions, and announcement previews
          operate on local frontend state only—no real emails, SMS, or push alerts are sent, and
          private user information is never exposed.
        </p>
      </div>

      {/* Action Feedback Banner */}
      {feedbackBanner && (
        <div
          role="status"
          className="flex items-start justify-between gap-3 rounded-2xl border border-brand-primary/35 bg-brand-sage/70 px-4 py-3.5 text-sm text-brand-forest"
        >
          <div className="flex items-start gap-2.5">
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
            <div>
              <p className="font-bold">{feedbackBanner.title}</p>
              <p className="mt-0.5 text-xs opacity-90 sm:text-sm">
                {feedbackBanner.message}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setFeedbackBanner(null)}
            className="text-xs font-semibold underline hover:no-underline cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <AdminSummaryCard
          icon={Bell}
          label="Total Notifications"
          value={`${summaryCounts.total} (Demo)`}
          note="Sample queue"
          tint="bg-brand-cream border-brand-border"
        />
        <AdminSummaryCard
          icon={BellRing}
          label="Unread Notifications"
          value={`${summaryCounts.unread} (Demo)`}
          note="Sample queue"
          tint="bg-brand-sage/55 border-brand-primary/20"
        />
        <AdminSummaryCard
          icon={Server}
          label="System Alerts"
          value={`${summaryCounts.systemAlerts} (Demo)`}
          note="Sample queue"
          tint="bg-white border-brand-border"
        />
        <AdminSummaryCard
          icon={AlertTriangle}
          label="Important Alerts"
          value={`${summaryCounts.importantAlerts} (Demo)`}
          note="High priority"
          tint="bg-brand-yellow/45 border-brand-yellow"
        />
      </div>

      {/* Platform Announcement Composer */}
      <Card
        title="Compose Platform Announcement (Demo Preview)"
        subtitle="Draft a community notice for donors or receiver organizations without sending real emails or push messages."
        headerAction={
          <Badge variant="primary" size="sm" icon={<Megaphone className="h-3.5 w-3.5" />}>
            Announcement Tool
          </Badge>
        }
      >
        <form onSubmit={handleAnnouncementSubmit} noValidate className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <Input
                label="Announcement Title"
                required
                placeholder="e.g. Updated Weekend Food Safety Reminder"
                value={announcementTitle}
                onChange={(event) => {
                  setAnnouncementTitle(event.target.value)
                  if (announcementErrors.title) {
                    setAnnouncementErrors((prev) => ({ ...prev, title: '' }))
                  }
                }}
                error={announcementErrors.title}
              />
            </div>

            <Select
              label="Target Audience"
              required
              value={announcementAudience}
              onChange={(event) => setAnnouncementAudience(event.target.value)}
              options={ANNOUNCEMENT_AUDIENCE_OPTIONS}
            />
          </div>

          <Textarea
            label="Message"
            required
            rows={3}
            placeholder="Write a clear, helpful platform announcement for the selected audience..."
            value={announcementMessage}
            onChange={(event) => {
              setAnnouncementMessage(event.target.value)
              if (announcementErrors.message) {
                setAnnouncementErrors((prev) => ({ ...prev, message: '' }))
              }
            }}
            error={announcementErrors.message}
          />

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <span className="text-xs text-brand-muted">
              Clicking Publish opens a demo preview &amp; confirmation dialog first.
            </span>
            <Button
              type="submit"
              variant="primary"
              size="md"
              leftIcon={<Megaphone className="h-4 w-4" />}
            >
              Publish
            </Button>
          </div>
        </form>
      </Card>

      {/* Filters & Notification Queue */}
      <Card
        title="Platform Alert Feed (Sample Data)"
        subtitle={`Showing ${filteredNotifications.length} matching alert${
          filteredNotifications.length === 1 ? '' : 's'
        }`}
        headerAction={
          hasActiveFilters && (
            <Button
              variant="ghost"
              size="sm"
              leftIcon={<RotateCcw className="h-3.5 w-3.5" />}
              onClick={() => {
                setStatusFilter('all')
                setCategoryFilter('All')
              }}
            >
              Reset Filters
            </Button>
          )
        }
      >
        <div className="space-y-5">
          {/* Status Pills + Category Select */}
          <div className="flex flex-col gap-4 border-b border-brand-border pb-4 lg:flex-row lg:items-end lg:justify-between">
            <div className="flex flex-wrap gap-2">
              {ADMIN_NOTIFICATION_STATUS_FILTERS.map((tab) => {
                const active = statusFilter === tab.key
                return (
                  <button
                    key={tab.key}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setStatusFilter(tab.key)}
                    className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer sm:text-sm ${
                      active
                        ? 'border-brand-primary bg-brand-primary text-white shadow-xs'
                        : 'border-brand-border bg-brand-cream/55 text-brand-text hover:bg-brand-sage/45'
                    }`}
                  >
                    <span>{tab.label}</span>
                    <span
                      className={`rounded-full px-1.5 py-0.5 text-[11px] font-bold ${
                        active
                          ? 'bg-white/20 text-white'
                          : 'bg-white text-brand-forest'
                      }`}
                    >
                      {statusTabCounts[tab.key] ?? 0}
                    </span>
                  </button>
                )
              })}
            </div>

            <div className="w-full lg:w-64">
              <Select
                label="Notification Category"
                value={categoryFilter}
                onChange={(event) => setCategoryFilter(event.target.value)}
                options={ADMIN_CATEGORY_FILTER_OPTIONS}
              />
            </div>
          </div>

          {/* Notification Rows */}
          {filteredNotifications.length === 0 ? (
            <EmptyState
              icon={<Bell className="h-7 w-7 text-brand-primary" aria-hidden="true" />}
              title={
                notifications.length === 0
                  ? 'No notifications remaining'
                  : 'No notifications match your selected filters'
              }
              description={
                notifications.length === 0
                  ? 'You deleted all sample notifications in this preview session. Restore the demo alerts anytime.'
                  : 'Try switching status tabs or clearing the category filter.'
              }
              action={
                notifications.length === 0 ? (
                  <Button variant="secondary" size="sm" onClick={handleRestoreDemo}>
                    Restore Demo Notifications
                  </Button>
                ) : (
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => {
                      setStatusFilter('all')
                      setCategoryFilter('All')
                    }}
                  >
                    Show All Notifications
                  </Button>
                )
              }
            />
          ) : (
            <div className="space-y-3">
              {filteredNotifications.map((item) => {
                const Icon = CATEGORY_ICON_MAP[item.category] || Bell
                return (
                  <div
                    key={item.id}
                    className={`flex flex-col gap-4 rounded-2xl border p-4 transition-colors sm:flex-row sm:items-start sm:justify-between ${
                      item.read
                        ? 'border-brand-border bg-white'
                        : 'border-brand-primary/35 bg-brand-sage/25'
                    }`}
                  >
                    <div className="flex min-w-0 items-start gap-3.5">
                      <span
                        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${
                          item.read
                            ? 'bg-brand-cream text-brand-muted'
                            : 'bg-brand-primary text-white shadow-xs'
                        }`}
                      >
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </span>

                      <div className="min-w-0 space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <Badge variant="neutral" size="sm">
                            {item.category}
                          </Badge>
                          <Badge
                            variant={PRIORITY_BADGE_MAP[item.priority] || 'neutral'}
                            size="sm"
                          >
                            {item.priority} Priority
                          </Badge>
                          <Badge
                            variant={item.read ? 'neutral' : 'success'}
                            size="sm"
                            dot={!item.read}
                          >
                            {item.read ? 'Read' : 'Unread'}
                          </Badge>
                        </div>

                        <h3 className="text-sm font-bold text-brand-text sm:text-base">
                          {item.title}
                        </h3>

                        <p className="text-xs leading-relaxed text-brand-muted sm:text-sm">
                          {item.description}
                        </p>

                        <p className="text-[11px] font-medium text-brand-muted">
                          {item.dateTime}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5 shrink-0 sm:flex-col sm:items-end">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <Button
                          variant="outline"
                          size="sm"
                          leftIcon={<Eye className="h-3.5 w-3.5" />}
                          onClick={() => setViewingNotification(item)}
                        >
                          View Details
                        </Button>
                        <Button
                          variant="secondary"
                          size="sm"
                          leftIcon={<MailOpen className="h-3.5 w-3.5" />}
                          onClick={() => handleToggleRead(item)}
                        >
                          {item.read ? 'Mark Unread' : 'Mark Read'}
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          aria-label={`Delete notification: ${item.title}`}
                          title="Delete Notification"
                          className="text-red-600 hover:bg-red-50"
                          onClick={() => setDeleteTarget(item)}
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </Button>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </Card>

      {/* Notification Details Modal */}
      <AdminNotificationDetailsModal
        notification={viewingNotification}
        isOpen={Boolean(viewingNotification)}
        onClose={() => setViewingNotification(null)}
        onToggleRead={handleToggleRead}
        onRequestDelete={(n) => setDeleteTarget(n)}
        onNavigateTarget={(path) => navigate(path)}
      />

      {/* Announcement Preview & Confirmation Modal */}
      <AdminAnnouncementModal
        announcement={previewAnnouncement}
        isOpen={Boolean(previewAnnouncement)}
        onClose={() => setPreviewAnnouncement(null)}
        onConfirmPublish={handleConfirmPublishAnnouncement}
      />

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Delete Notification (Demo)"
        description="Confirm removing this sample notification from your admin queue."
        size="sm"
        footer={
          <>
            <Button variant="outline" onClick={() => setDeleteTarget(null)}>
              Cancel
            </Button>
            <Button
              variant="danger"
              leftIcon={<Trash2 className="h-4 w-4" />}
              onClick={handleConfirmDelete}
            >
              Confirm Delete
            </Button>
          </>
        }
      >
        {deleteTarget && (
          <p className="text-sm text-brand-muted">
            Are you sure you want to delete{' '}
            <strong className="text-brand-text">&ldquo;{deleteTarget.title}&rdquo;</strong>?
            This only removes the entry from local frontend demo state.
          </p>
        )}
      </Modal>
    </div>
  )
}
