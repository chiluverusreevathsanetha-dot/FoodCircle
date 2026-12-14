import { ArrowRight, Bell, Calendar, Trash2, Users } from 'lucide-react'
import { Badge, Button, Modal } from '../common'

const PRIORITY_BADGE = {
  High: 'danger',
  Medium: 'warning',
  Low: 'neutral',
}

/**
 * Displays complete administrative alert details without exposing private user data.
 */
export default function AdminNotificationDetailsModal({
  notification,
  isOpen,
  onClose,
  onToggleRead,
  onRequestDelete,
  onNavigateTarget,
}) {
  if (!notification) return null

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Notification Details (Demo Preview)"
      description="Administrative alert inspection — private user credentials and contact info are omitted."
      size="md"
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>
          <Button
            variant="ghost"
            className="text-red-600 hover:bg-red-50"
            leftIcon={<Trash2 className="h-4 w-4" />}
            onClick={() => {
              onClose()
              onRequestDelete?.(notification)
            }}
          >
            Delete
          </Button>
          <Button
            variant="secondary"
            onClick={() => {
              onToggleRead?.(notification)
              onClose()
            }}
          >
            {notification.read ? 'Mark as Unread' : 'Mark as Read'}
          </Button>
          {notification.targetPath &&
            notification.targetPath !== '/admin/notifications' && (
              <Button
                variant="primary"
                rightIcon={<ArrowRight className="h-4 w-4" />}
                onClick={() => {
                  onClose()
                  onNavigateTarget?.(notification.targetPath)
                }}
              >
                Open Related Page
              </Button>
            )}
        </>
      }
    >
      <div className="space-y-4">
        <div className="rounded-2xl border border-brand-border bg-brand-cream/65 p-4">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="primary" size="sm">
              {notification.category}
            </Badge>
            <Badge
              variant={PRIORITY_BADGE[notification.priority] || 'neutral'}
              size="sm"
            >
              {notification.priority} Priority
            </Badge>
            <Badge
              variant={notification.read ? 'neutral' : 'success'}
              size="sm"
              dot
            >
              {notification.read ? 'Read' : 'Unread'}
            </Badge>
          </div>

          <h3 className="mt-3 flex items-start gap-2 text-base font-bold text-brand-text">
            <Bell className="mt-0.5 h-4 w-4 shrink-0 text-brand-primary" aria-hidden="true" />
            <span>{notification.title}</span>
          </h3>

          <p className="mt-2 flex items-center gap-1.5 text-xs text-brand-muted">
            <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{notification.dateTime}</span>
          </p>
        </div>

        <div className="space-y-2 rounded-2xl border border-brand-border bg-white p-4 text-xs sm:text-sm">
          <p className="font-bold text-brand-forest">Summary</p>
          <p className="leading-relaxed text-brand-text">
            {notification.description}
          </p>
          {notification.details && (
            <p className="border-t border-brand-border pt-2.5 text-xs leading-relaxed text-brand-muted">
              {notification.details}
            </p>
          )}
          {notification.targetAudience && (
            <p className="flex items-center gap-1.5 pt-1 text-xs font-semibold text-brand-forest">
              <Users className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Target Audience: {notification.targetAudience}</span>
            </p>
          )}
        </div>
      </div>
    </Modal>
  )
}
