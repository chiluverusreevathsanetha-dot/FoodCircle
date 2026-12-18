import { Megaphone, ShieldCheck, Users } from 'lucide-react'
import { ANNOUNCEMENT_TARGET_OPTIONS } from '../../services'
import { Badge, Button, Modal } from '../common'

function getAudienceLabel(audience) {
  return (
    ANNOUNCEMENT_TARGET_OPTIONS.find((opt) => opt.value === audience)?.label ||
    audience
  )
}

/**
 * Confirmation dialog before publishing a real targeted platform announcement via POST /notifications/announcements.
 */
export default function AdminAnnouncementModal({
  announcement,
  isOpen,
  isSubmitting = false,
  serverError = '',
  onClose,
  onConfirmPublish,
}) {
  if (!announcement) return null

  return (
    <Modal
      isOpen={isOpen}
      onClose={isSubmitting ? () => {} : onClose}
      title="Confirm Platform Announcement"
      description="This sends an in-app notification to eligible active FoodCircle users in the selected audience."
      size="md"
      footer={
        <>
          <Button variant="outline" disabled={isSubmitting} onClick={onClose}>
            Edit Draft
          </Button>
          <Button
            variant="primary"
            isLoading={isSubmitting}
            leftIcon={<Megaphone className="h-4 w-4" />}
            onClick={() => onConfirmPublish?.(announcement)}
          >
            Publish Announcement
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <div className="flex items-start gap-2.5 rounded-xl border border-brand-primary/25 bg-brand-sage/45 px-3.5 py-2.5 text-xs text-brand-forest">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-brand-primary" aria-hidden="true" />
          <span>
            <strong>Targeted Delivery:</strong> Announcements are delivered inside FoodCircle to
            eligible verified accounts matching your chosen audience.
          </span>
        </div>

        <div className="space-y-3 rounded-2xl border border-brand-border bg-brand-cream/65 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Badge variant="primary" size="sm">
              System Announcement
            </Badge>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-2.5 py-0.5 text-xs font-semibold text-brand-forest ring-1 ring-brand-border">
              <Users className="h-3.5 w-3.5 text-brand-primary" aria-hidden="true" />
              {getAudienceLabel(announcement.targetAudience)}
            </span>
          </div>

          <h3 className="text-base font-bold text-brand-text">
            {announcement.title}
          </h3>
          <p className="whitespace-pre-line text-sm leading-relaxed text-brand-muted">
            {announcement.message}
          </p>
        </div>

        {serverError && (
          <p
            role="alert"
            className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700"
          >
            {serverError}
          </p>
        )}
      </div>
    </Modal>
  )
}
