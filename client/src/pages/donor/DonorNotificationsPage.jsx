import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ArrowRight,
  BellOff,
  Check,
  CheckCheck,
  Clock,
  Package,
  Trash2,
} from 'lucide-react'
import {
  Badge,
  Button,
  Card,
  EmptyState,
  Modal,
  PageHeading,
} from '../../components/common'
import {
  DEMO_DONOR_NOTIFICATIONS,
  NOTIFICATION_FILTERS,
} from '../../data/donorNotificationsData.js'
import {
  deleteDonorNotification,
  markAllNotificationsRead,
  markNotificationRead,
  subscribeToNotificationEvents,
} from '../../services'

const TONE_CLASSES = {
  primary: 'bg-brand-sage text-brand-forest',
  success: 'bg-green-100 text-brand-forest',
  warning: 'bg-brand-yellow text-brand-forest',
  danger: 'bg-red-50 text-red-600',
  neutral: 'bg-brand-cream text-brand-muted ring-1 ring-brand-border',
}

/**
 * FoodCircle Donor Notifications centre inside the Donor Dashboard Layout.
 */
export default function DonorNotificationsPage() {
  const navigate = useNavigate()

  const [notifications, setNotifications] = useState(DEMO_DONOR_NOTIFICATIONS)
  const [activeFilter, setActiveFilter] = useState('All')
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [demoNotice, setDemoNotice] = useState('')

  useEffect(() => {
    const unsubscribe = subscribeToNotificationEvents((incoming) => {
      if (incoming) {
        setNotifications((prev) => [incoming, ...prev])
      }
    })
    return unsubscribe
  }, [])

  const unreadCount = useMemo(
    () => notifications.filter((item) => !item.read).length,
    [notifications],
  )

  const filterCounts = useMemo(() => {
    const counts = { All: notifications.length, Unread: unreadCount }
    NOTIFICATION_FILTERS.forEach((filter) => {
      if (filter.id !== 'All' && filter.id !== 'Unread') {
        counts[filter.id] = notifications.filter(
          (item) => item.category === filter.id,
        ).length
      }
    })
    return counts
  }, [notifications, unreadCount])

  const filteredNotifications = useMemo(() => {
    if (activeFilter === 'All') return notifications
    if (activeFilter === 'Unread') {
      return notifications.filter((item) => !item.read)
    }
    return notifications.filter((item) => item.category === activeFilter)
  }, [notifications, activeFilter])

  const handleMarkRead = async (notificationId) => {
    if (import.meta.env.VITE_ENABLE_NOTIFICATION_API === 'true') {
      try {
        await markNotificationRead(notificationId)
      } catch {
        // Fallback silently or surface notice when backend API is enabled
      }
    }

    setNotifications((prev) =>
      prev.map((item) =>
        item.id === notificationId ? { ...item, read: true } : item,
      ),
    )
  }

  const handleMarkAllRead = async () => {
    if (unreadCount === 0) return

    if (import.meta.env.VITE_ENABLE_NOTIFICATION_API === 'true') {
      try {
        await markAllNotificationsRead()
      } catch {
        // Backend integration hook
      }
    }

    setNotifications((prev) => prev.map((item) => ({ ...item, read: true })))
    setDemoNotice('All demo notifications marked as read in this session.')
  }

  const handleNotificationNavigate = (item) => {
    if (!item.read) {
      handleMarkRead(item.id)
    }
    if (item.targetPath) {
      navigate(item.targetPath)
    }
  }

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return

    if (import.meta.env.VITE_ENABLE_NOTIFICATION_API === 'true') {
      try {
        await deleteDonorNotification(deleteTarget.id)
      } catch {
        // Backend integration hook
      }
    }

    const deletedTitle = deleteTarget.title
    setNotifications((prev) =>
      prev.filter((item) => item.id !== deleteTarget.id),
    )
    setDeleteTarget(null)
    setDemoNotice(
      `Removed "${deletedTitle}" from demo notifications in current session.`,
    )
  }

  return (
    <div className="space-y-6 pb-10">
      <PageHeading
        eyebrow="Donor Activity"
        title="Notifications"
        subtitle="Stay updated on your donations, requests and food handovers."
        onBack={() => navigate('/donor/dashboard')}
        backLabel="Back to Overview"
        actions={
          <div className="flex flex-wrap items-center gap-2.5">
            <Badge variant="warning" size="sm">
              Demo Notifications
            </Badge>
            <Button
              variant="secondary"
              size="md"
              disabled={unreadCount === 0}
              leftIcon={<CheckCheck className="h-4 w-4" />}
              onClick={handleMarkAllRead}
            >
              Mark All Read
            </Button>
          </div>
        }
      />

      {/* Honest Demo & Socket Readiness Note */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-brand-border bg-brand-cream/70 px-4 py-2.5 text-xs text-brand-muted">
        <span>
          Showing sample notifications only — real-time backend &amp; Socket.IO updates are not connected yet.
        </span>
        <span className="font-semibold text-brand-forest">
          {unreadCount} unread
        </span>
      </div>

      {demoNotice && (
        <div
          role="status"
          className="flex items-center justify-between gap-3 rounded-2xl border border-brand-primary/25 bg-brand-sage/65 px-4 py-3 text-xs font-medium text-brand-forest sm:text-sm"
        >
          <span>{demoNotice}</span>
          <button
            type="button"
            onClick={() => setDemoNotice('')}
            className="text-xs font-bold underline hover:no-underline cursor-pointer shrink-0"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Filter Pills */}
      <div
        role="tablist"
        aria-label="Notification filters"
        className="flex flex-wrap items-center gap-2"
      >
        {NOTIFICATION_FILTERS.map((filter) => {
          const selected = activeFilter === filter.id
          return (
            <button
              key={filter.id}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => setActiveFilter(filter.id)}
              className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-secondary sm:text-sm ${
                selected
                  ? 'border-brand-primary bg-brand-primary text-white shadow-xs'
                  : 'border-brand-border bg-white text-brand-text hover:bg-brand-cream'
              }`}
            >
              <span>{filter.label}</span>
              <span
                className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                  selected
                    ? 'bg-white/20 text-white'
                    : 'bg-brand-cream text-brand-muted'
                }`}
              >
                {filterCounts[filter.id] ?? 0}
              </span>
            </button>
          )
        })}
      </div>

      {/* Notifications List */}
      {filteredNotifications.length === 0 ? (
        <EmptyState
          icon={<BellOff className="h-7 w-7 text-brand-primary" aria-hidden="true" />}
          title={
            notifications.length === 0
              ? 'No notifications yet'
              : `No ${activeFilter.toLowerCase()} notifications`
          }
          description={
            notifications.length === 0
              ? 'You have cleared all demo notifications in this session.'
              : 'Try selecting another filter tab to view your other updates.'
          }
          action={
            notifications.length === 0 ? (
              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  setNotifications(DEMO_DONOR_NOTIFICATIONS)
                  setActiveFilter('All')
                  setDemoNotice('')
                }}
              >
                Restore Demo Notifications
              </Button>
            ) : (
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setActiveFilter('All')}
              >
                View All Notifications
              </Button>
            )
          }
        />
      ) : (
        <div className="space-y-3">
          {filteredNotifications.map((item) => {
            const Icon = item.icon
            const iconTone = TONE_CLASSES[item.tone] || TONE_CLASSES.primary

            return (
              <Card
                key={item.id}
                padding="none"
                hoverable
                className={`transition-colors ${
                  !item.read
                    ? 'border-brand-primary/35 bg-brand-sage/25'
                    : 'bg-white'
                }`}
              >
                <div className="flex flex-col gap-4 p-4 sm:flex-row sm:items-start sm:justify-between sm:p-5">
                  {/* Main clickable notification content */}
                  <button
                    type="button"
                    onClick={() => handleNotificationNavigate(item)}
                    className="group flex flex-1 items-start gap-3.5 text-left rounded-2xl focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-secondary cursor-pointer"
                  >
                    <span
                      className={`mt-0.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${iconTone}`}
                    >
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>

                    <div className="min-w-0 flex-1 space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        {!item.read && (
                          <span
                            className="inline-flex h-2 w-2 rounded-full bg-brand-primary"
                            aria-label="Unread notification"
                          />
                        )}
                        <h3 className="text-sm font-bold text-brand-text group-hover:text-brand-forest sm:text-base">
                          {item.title}
                        </h3>
                        <Badge variant="neutral" size="sm">
                          {item.category}
                        </Badge>
                        {!item.read && (
                          <Badge variant="primary" size="sm">
                            Unread
                          </Badge>
                        )}
                      </div>

                      <p className="text-xs leading-5 text-brand-muted sm:text-sm">
                        {item.description}
                      </p>

                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 pt-0.5 text-xs text-brand-muted">
                        {item.donationName && (
                          <span className="inline-flex items-center gap-1.5 font-medium text-brand-forest">
                            <Package className="h-3.5 w-3.5 text-brand-primary" aria-hidden="true" />
                            <span>{item.donationName}</span>
                          </span>
                        )}
                        <span className="inline-flex items-center gap-1.5">
                          <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{item.timestamp}</span>
                        </span>
                        <span className="inline-flex items-center gap-1 font-semibold text-brand-primary opacity-85 group-hover:opacity-100">
                          <span>Open</span>
                          <ArrowRight className="h-3 w-3" aria-hidden="true" />
                        </span>
                      </div>
                    </div>
                  </button>

                  {/* Individual Read & Delete Controls */}
                  <div className="flex items-center gap-2 self-end sm:self-start shrink-0">
                    {!item.read && (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        leftIcon={<Check className="h-3.5 w-3.5" />}
                        onClick={() => handleMarkRead(item.id)}
                      >
                        Mark read
                      </Button>
                    )}

                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      aria-label={`Delete notification: ${item.title}`}
                      onClick={() => setDeleteTarget(item)}
                      className="text-red-600 hover:bg-red-50 px-2.5"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </Button>
                  </div>
                </div>
              </Card>
            )
          })}
        </div>
      )}

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Delete Notification?"
        description="Removes this sample notification from the current session only."
        size="sm"
        footer={
          <>
            <Button variant="outline" onClick={() => setDeleteTarget(null)}>
              Cancel
            </Button>
            <Button variant="danger" onClick={handleConfirmDelete}>
              Delete Notification
            </Button>
          </>
        }
      >
        <p className="text-sm text-brand-muted">
          Are you sure you want to remove{' '}
          <strong className="text-brand-text">{deleteTarget?.title}</strong>?
        </p>
      </Modal>
    </div>
  )
}
