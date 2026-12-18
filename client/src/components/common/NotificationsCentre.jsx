import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  Bell,
  BellOff,
  Check,
  CheckCheck,
  ChevronLeft,
  ChevronRight,
  Clock,
  Info,
  Megaphone,
  Package,
  RefreshCw,
  Trash2,
  Truck,
  XCircle,
} from 'lucide-react'
import Badge from './Badge.jsx'
import Button from './Button.jsx'
import Card from './Card.jsx'
import EmptyState from './EmptyState.jsx'
import LoadingSpinner from './LoadingSpinner.jsx'
import Modal from './Modal.jsx'
import PageHeading from './PageHeading.jsx'
import Select from './Select.jsx'
import {
  deleteMyNotification,
  fetchMyNotifications,
  getNotificationTargetPath,
  getNotificationTypeMeta,
  isRealtimeNotificationSupported,
  markAllMyNotificationsRead,
  markMyNotificationRead,
  NOTIFICATION_TYPE_FILTER_OPTIONS,
  subscribeToNotificationEvents,
} from '../../services'
import { formatDateTimeLabel } from '../../utils'

const TONE_CLASSES = {
  primary: 'bg-brand-sage text-brand-forest',
  success: 'bg-green-100 text-brand-forest',
  warning: 'bg-brand-yellow text-brand-forest',
  danger: 'bg-red-50 text-red-600',
  neutral: 'bg-brand-cream text-brand-muted ring-1 ring-brand-border',
}

function getTypeIcon(type) {
  if (type === 'pickup_completed') return Check
  if (type === 'pickup_reminder') return Truck
  if (type === 'request_approved') return Check
  if (type === 'request_rejected' || type === 'request_cancelled') return XCircle
  if (type === 'donation_expiring' || type === 'donation_expired') {
    return AlertTriangle
  }
  if (type === 'system_announcement') return Megaphone
  if (type === 'new_request') return Package
  return Bell
}

const READ_STATUS_TABS = [
  { id: 'all', label: 'All' },
  { id: 'unread', label: 'Unread' },
  { id: 'read', label: 'Read' },
]

const PAGE_LIMIT = 12

/**
 * Shared live notifications centre backed by /api/v1/notifications/* endpoints.
 */
export default function NotificationsCentre({
  role = 'donor',
  eyebrow = 'Activity',
  title = 'Notifications',
  subtitle = 'Stay updated on your food rescue activity.',
  backTo = '/donor/dashboard',
}) {
  const navigate = useNavigate()

  const [notifications, setNotifications] = useState([])
  const [unreadCount, setUnreadCount] = useState(0)
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    limit: PAGE_LIMIT,
    totalPages: 1,
    hasNextPage: false,
    hasPrevPage: false,
  })

  const [readFilter, setReadFilter] = useState('all') // 'all' | 'unread' | 'read'
  const [typeFilter, setTypeFilter] = useState('')
  const [page, setPage] = useState(1)

  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [actionNotice, setActionNotice] = useState('')
  const [busyId, setBusyId] = useState(null)
  const [markingAll, setMarkingAll] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)

  const loadNotifications = useCallback(async () => {
    setIsLoading(true)
    setLoadError('')
    try {
      const response = await fetchMyNotifications({
        page,
        limit: PAGE_LIMIT,
        ...(readFilter === 'unread'
          ? { isRead: false }
          : readFilter === 'read'
            ? { isRead: true }
            : {}),
        ...(typeFilter ? { type: typeFilter } : {}),
      })
      setNotifications(
        Array.isArray(response?.notifications) ? response.notifications : [],
      )
      setUnreadCount(
        typeof response?.unreadCount === 'number' ? response.unreadCount : 0,
      )
      setPagination(
        response?.pagination || {
          total: 0,
          page,
          limit: PAGE_LIMIT,
          totalPages: 1,
          hasNextPage: false,
          hasPrevPage: false,
        },
      )
    } catch (error) {
      setLoadError(
        error?.message || 'Unable to load your notifications right now.',
      )
    } finally {
      setIsLoading(false)
    }
  }, [page, readFilter, typeFilter])

  useEffect(() => {
    let active = true
    Promise.resolve().then(() => {
      if (active) loadNotifications()
    })
    return () => {
      active = false
    }
  }, [loadNotifications])

  useEffect(() => {
    const unsubscribe = subscribeToNotificationEvents((incoming) => {
      if (!incoming?.id) return
      setNotifications((prev) =>
        prev.some((n) => n.id === incoming.id) ? prev : [incoming, ...prev],
      )
      if (!incoming.isRead) {
        setUnreadCount((count) => count + 1)
      }
    })
    return unsubscribe
  }, [])

  const handleMarkRead = async (notificationId) => {
    if (busyId) return
    setBusyId(notificationId)
    try {
      await markMyNotificationRead(notificationId)
      loadNotifications()
    } catch (error) {
      setActionNotice(
        error?.message || 'Could not mark notification as read.',
      )
    } finally {
      setBusyId(null)
    }
  }

  const handleMarkAllRead = async () => {
    if (unreadCount === 0 || markingAll) return
    setMarkingAll(true)
    try {
      const res = await markAllMyNotificationsRead()
      setActionNotice(
        `Marked ${res?.updatedCount ?? unreadCount} notification(s) as read.`,
      )
      loadNotifications()
    } catch (error) {
      setActionNotice(
        error?.message || 'Unable to mark all notifications as read.',
      )
    } finally {
      setMarkingAll(false)
    }
  }

  const handleNotificationNavigate = async (item) => {
    if (!item.isRead) {
      try {
        await markMyNotificationRead(item.id)
      } catch {
        // Still allow navigation even if background mark-read fails
      }
    }
    const targetPath = getNotificationTargetPath(item, role)
    if (targetPath) {
      navigate(targetPath)
    } else {
      loadNotifications()
    }
  }

  const handleConfirmDelete = async () => {
    if (!deleteTarget || deleting) return
    setDeleting(true)
    try {
      await deleteMyNotification(deleteTarget.id)
      const deletedTitle = deleteTarget.title
      setDeleteTarget(null)
      setActionNotice(`Archived notification "${deletedTitle}".`)
      loadNotifications()
    } catch (error) {
      setActionNotice(
        error?.message || 'Unable to remove this notification right now.',
      )
      setDeleteTarget(null)
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div className="space-y-6 pb-10">
      <PageHeading
        eyebrow={eyebrow}
        title={title}
        subtitle={subtitle}
        onBack={() => navigate(backTo)}
        backLabel="Back to Overview"
        actions={
          <div className="flex flex-wrap items-center gap-2.5">
            <Button
              variant="outline"
              size="md"
              leftIcon={<RefreshCw className="h-4 w-4" />}
              onClick={loadNotifications}
            >
              Refresh
            </Button>
            <Button
              variant="secondary"
              size="md"
              disabled={unreadCount === 0}
              isLoading={markingAll}
              leftIcon={<CheckCheck className="h-4 w-4" />}
              onClick={handleMarkAllRead}
            >
              Mark All Read
            </Button>
          </div>
        }
      />

      {/* Realtime Readiness Notice + Live Unread Counter */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-brand-border bg-brand-cream/70 px-4 py-2.5 text-xs text-brand-muted">
        <span className="inline-flex items-center gap-1.5">
          <Info className="h-3.5 w-3.5 shrink-0 text-brand-primary" aria-hidden="true" />
          <span>
            {isRealtimeNotificationSupported
              ? 'Live notification push updates active.'
              : 'Persisted backend notifications loaded via API. Real-time push streaming awaits Socket.IO server setup; use Refresh anytime.'}
          </span>
        </span>
        <span className="font-semibold text-brand-forest">
          {unreadCount} unread
        </span>
      </div>

      {actionNotice && (
        <div
          role="status"
          className="flex items-center justify-between gap-3 rounded-2xl border border-brand-primary/25 bg-brand-sage/65 px-4 py-3 text-xs font-medium text-brand-forest sm:text-sm"
        >
          <span>{actionNotice}</span>
          <button
            type="button"
            onClick={() => setActionNotice('')}
            className="shrink-0 text-xs font-bold underline hover:no-underline cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Read Status Tabs + Type Filter */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div
          role="tablist"
          aria-label="Filter notifications by read status"
          className="flex flex-wrap items-center gap-2"
        >
          {READ_STATUS_TABS.map((tab) => {
            const selected = readFilter === tab.id
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => {
                  setReadFilter(tab.id)
                  setPage(1)
                }}
                className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-secondary sm:text-sm ${
                  selected
                    ? 'border-brand-primary bg-brand-primary text-white shadow-xs'
                    : 'border-brand-border bg-white text-brand-text hover:bg-brand-cream'
                }`}
              >
                <span>{tab.label}</span>
                {tab.id === 'unread' && (
                  <span
                    className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                      selected
                        ? 'bg-white/20 text-white'
                        : 'bg-brand-cream text-brand-muted'
                    }`}
                  >
                    {unreadCount}
                  </span>
                )}
              </button>
            )
          })}
        </div>

        <div className="w-full sm:w-64">
          <Select
            aria-label="Filter notifications by type"
            value={typeFilter}
            onChange={(event) => {
              setTypeFilter(event.target.value)
              setPage(1)
            }}
            options={NOTIFICATION_TYPE_FILTER_OPTIONS}
          />
        </div>
      </div>

      {/* Main Content */}
      {isLoading ? (
        <Card className="bg-white py-14">
          <LoadingSpinner size="lg" label="Loading notifications..." />
        </Card>
      ) : loadError ? (
        <EmptyState
          icon={<AlertCircle className="h-7 w-7 text-red-600" aria-hidden="true" />}
          title="Unable to load notifications"
          description={loadError}
          action={
            <Button variant="primary" size="sm" onClick={loadNotifications}>
              Retry
            </Button>
          }
        />
      ) : notifications.length === 0 ? (
        <EmptyState
          icon={<BellOff className="h-7 w-7 text-brand-primary" aria-hidden="true" />}
          title={
            readFilter === 'all' && !typeFilter
              ? 'No notifications yet'
              : 'No notifications match your filters'
          }
          description={
            readFilter === 'all' && !typeFilter
              ? 'Updates for food requests, allocations, and completed handovers will appear here.'
              : 'Try clearing your filters to view all recent notifications.'
          }
          action={
            readFilter !== 'all' || typeFilter ? (
              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  setReadFilter('all')
                  setTypeFilter('')
                  setPage(1)
                }}
              >
                View All Notifications
              </Button>
            ) : null
          }
        />
      ) : (
        <>
          <div className="space-y-3">
            {notifications.map((item) => {
              const typeMeta = getNotificationTypeMeta(item.type)
              const Icon = getTypeIcon(item.type)
              const iconTone = TONE_CLASSES[typeMeta.tone] || TONE_CLASSES.primary
              const targetPath = getNotificationTargetPath(item, role)

              return (
                <Card
                  key={item.id}
                  padding="none"
                  hoverable
                  className={`transition-colors ${
                    !item.isRead
                      ? 'border-brand-primary/35 bg-brand-sage/25'
                      : 'bg-white'
                  }`}
                >
                  <div className="flex flex-col gap-4 p-4 sm:flex-row sm:items-start sm:justify-between sm:p-5">
                    <button
                      type="button"
                      onClick={() => handleNotificationNavigate(item)}
                      className="group flex flex-1 items-start gap-3.5 rounded-2xl text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-secondary cursor-pointer"
                    >
                      <span
                        className={`mt-0.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${iconTone}`}
                      >
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </span>

                      <div className="min-w-0 flex-1 space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2">
                          {!item.isRead && (
                            <span
                              className="inline-flex h-2 w-2 rounded-full bg-brand-primary"
                              aria-label="Unread notification"
                            />
                          )}
                          <h3 className="text-sm font-bold text-brand-text group-hover:text-brand-forest sm:text-base">
                            {item.title}
                          </h3>
                          <Badge variant="neutral" size="sm">
                            {typeMeta.label}
                          </Badge>
                          {!item.isRead && (
                            <Badge variant="primary" size="sm">
                              Unread
                            </Badge>
                          )}
                        </div>

                        <p className="text-xs leading-5 text-brand-muted sm:text-sm">
                          {item.message}
                        </p>

                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 pt-0.5 text-xs text-brand-muted">
                          <span className="inline-flex items-center gap-1.5">
                            <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>{formatDateTimeLabel(item.createdAt)}</span>
                          </span>
                          {targetPath && (
                            <span className="inline-flex items-center gap-1 font-semibold text-brand-primary opacity-85 group-hover:opacity-100">
                              <span>Open Related Page</span>
                              <ArrowRight className="h-3 w-3" aria-hidden="true" />
                            </span>
                          )}
                        </div>
                      </div>
                    </button>

                    <div className="flex shrink-0 items-center gap-2 self-end sm:self-start">
                      {!item.isRead && (
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          isLoading={busyId === item.id}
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
                        className="px-2.5 text-red-600 hover:bg-red-50"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </Button>
                    </div>
                  </div>
                </Card>
              )
            })}
          </div>

          {pagination.totalPages > 1 && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-brand-border bg-white px-4 py-3 text-xs text-brand-muted sm:text-sm">
              <span>
                Page {pagination.page} of {pagination.totalPages} (
                {pagination.total} notifications)
              </span>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={!pagination.hasPrevPage}
                  leftIcon={<ChevronLeft className="h-4 w-4" />}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  Previous
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={!pagination.hasNextPage}
                  rightIcon={<ChevronRight className="h-4 w-4" />}
                  onClick={() => setPage((p) => p + 1)}
                >
                  Next
                </Button>
              </div>
            </div>
          )}
        </>
      )}

      {/* Archive / Delete Confirmation Modal */}
      <Modal
        isOpen={Boolean(deleteTarget)}
        onClose={deleting ? () => {} : () => setDeleteTarget(null)}
        title="Delete Notification?"
        description="Archives this notification from your active notifications feed."
        size="sm"
        footer={
          <>
            <Button
              variant="outline"
              disabled={deleting}
              onClick={() => setDeleteTarget(null)}
            >
              Cancel
            </Button>
            <Button
              variant="danger"
              isLoading={deleting}
              onClick={handleConfirmDelete}
            >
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
