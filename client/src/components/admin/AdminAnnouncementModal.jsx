import { Megaphone, ShieldAlert, Users } from 'lucide-react'
import { Badge, Button, Modal } from '../common'

/**
 * Demo-only preview and confirmation dialog before publishing a platform announcement.
 */
export default function AdminAnnouncementModal({
  announcement,
  isOpen,
  onClose,
  onConfirmPublish,
}) {
  if (!announcement) return null

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Preview & Confirm Announcement (Demo)"
      description="Review how your announcement will appear before adding it to the demo feed."
      size="md"
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            Edit Draft
          </Button>
          <Button
            variant="primary"
            leftIcon={<Megaphone className="h-4 w-4" />}
            onClick={() => onConfirmPublish?.(announcement)}
          >
            Confirm Publish (Demo)
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <div className="flex items-start gap-2.5 rounded-xl border border-brand-yellow bg-brand-yellow/45 px-3.5 py-2.5 text-xs text-brand-forest">
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
          <span>
            <strong>Demo-Only Notice:</strong> Confirming adds this announcement to the local
            admin notifications list for UI preview. No emails or push notifications are actually
            sent.
          </span>
        </div>

        <div className="space-y-3 rounded-2xl border border-brand-border bg-brand-cream/65 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Badge variant="primary" size="sm">
              Platform Announcements
            </Badge>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-2.5 py-0.5 text-xs font-semibold text-brand-forest ring-1 ring-brand-border">
              <Users className="h-3.5 w-3.5 text-brand-primary" aria-hidden="true" />
              {announcement.audience}
            </span>
          </div>

          <h3 className="text-base font-bold text-brand-text">
            {announcement.title}
          </h3>
          <p className="whitespace-pre-line text-sm leading-relaxed text-brand-muted">
            {announcement.message}
          </p>
        </div>
      </div>
    </Modal>
  )
}
