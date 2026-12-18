import { useState } from 'react'
import { CheckCircle2, Megaphone } from 'lucide-react'
import { AdminAnnouncementModal } from '../../components/admin'
import {
  Badge,
  Button,
  Card,
  Input,
  NotificationsCentre,
  Select,
  Textarea,
} from '../../components/common'
import {
  ANNOUNCEMENT_TARGET_OPTIONS,
  broadcastNotificationSync,
  publishPlatformAnnouncement,
} from '../../services'

/**
 * FoodCircle Admin Notifications Management page combining:
 * 1) Live authenticated NotificationsCentre (/api/v1/notifications/*)
 * 2) Admin targeted platform announcement publisher (POST /api/v1/notifications/announcements)
 */
export default function AdminNotificationsPage() {
  const [title, setTitle] = useState('')
  const [targetAudience, setTargetAudience] = useState('all')
  const [message, setMessage] = useState('')
  const [formErrors, setFormErrors] = useState({})

  const [previewDraft, setPreviewDraft] = useState(null)
  const [publishing, setPublishing] = useState(false)
  const [publishError, setPublishError] = useState('')
  const [publishBanner, setPublishBanner] = useState(null)

  const handleSubmit = (event) => {
    event.preventDefault()
    const cleanTitle = title.trim()
    const cleanMessage = message.trim()
    const nextErrors = {}

    if (cleanTitle.length < 2 || cleanTitle.length > 160) {
      nextErrors.title = 'Announcement title must be between 2 and 160 characters.'
    }
    if (cleanMessage.length < 2 || cleanMessage.length > 1000) {
      nextErrors.message = 'Message must be between 2 and 1000 characters.'
    }

    setFormErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    setPublishError('')
    setPreviewDraft({
      title: cleanTitle,
      targetAudience,
      message: cleanMessage,
    })
  }

  const handleConfirmPublish = async (draft) => {
    setPublishing(true)
    setPublishError('')
    try {
      const res = await publishPlatformAnnouncement({
        title: draft.title,
        message: draft.message,
        targetAudience: draft.targetAudience,
        announcementKey: `admin-${Date.now()}`,
      })

      setPreviewDraft(null)
      setTitle('')
      setMessage('')
      setTargetAudience('all')
      setFormErrors({})
      broadcastNotificationSync()

      setPublishBanner({
        title: 'Platform announcement sent',
        message: `Delivered to ${res?.createdCount ?? 0} eligible active user(s) out of ${
          res?.recipientCount ?? 0
        } matched recipient(s).`,
      })
    } catch (error) {
      setPublishError(
        error?.message || 'Unable to publish announcement right now.',
      )
    } finally {
      setPublishing(false)
    }
  }

  return (
    <div className="space-y-8 pb-10">
      <NotificationsCentre
        role="admin"
        eyebrow="Admin Workspace"
        title="Notifications Management"
        subtitle="Track administrative alerts and publish targeted FoodCircle announcements."
        backTo="/admin/dashboard"
      />

      {publishBanner && (
        <div
          role="status"
          className="flex items-start justify-between gap-3 rounded-2xl border border-brand-primary/35 bg-brand-sage/70 px-4 py-3.5 text-sm text-brand-forest"
        >
          <div className="flex items-start gap-2.5">
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
            <div>
              <p className="font-bold">{publishBanner.title}</p>
              <p className="mt-0.5 text-xs opacity-90 sm:text-sm">
                {publishBanner.message}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setPublishBanner(null)}
            className="text-xs font-semibold underline hover:no-underline cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      <Card
        title="Publish Platform Announcement"
        subtitle="Broadcast a safety, schedule, or community notice to active FoodCircle donors and approved receiver organizations."
        headerAction={
          <Badge variant="primary" size="sm" icon={<Megaphone className="h-3.5 w-3.5" />}>
            Live Broadcast API
          </Badge>
        }
      >
        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <Input
                label="Announcement Title"
                required
                placeholder="e.g. Weekend Food Safety Reminder"
                value={title}
                onChange={(event) => {
                  setTitle(event.target.value)
                  if (formErrors.title) {
                    setFormErrors((prev) => ({ ...prev, title: '' }))
                  }
                }}
                error={formErrors.title}
              />
            </div>

            <Select
              label="Target Audience"
              required
              value={targetAudience}
              onChange={(event) => setTargetAudience(event.target.value)}
              options={ANNOUNCEMENT_TARGET_OPTIONS}
            />
          </div>

          <Textarea
            label="Announcement Message"
            required
            rows={3}
            placeholder="Write a clear message (2–1000 characters) for your selected FoodCircle audience..."
            value={message}
            onChange={(event) => {
              setMessage(event.target.value)
              if (formErrors.message) {
                setFormErrors((prev) => ({ ...prev, message: '' }))
              }
            }}
            error={formErrors.message}
          />

          <div className="flex flex-wrap justify-end gap-2">
            <Button
              type="submit"
              variant="primary"
              leftIcon={<Megaphone className="h-4 w-4" />}
            >
              Preview &amp; Publish Announcement
            </Button>
          </div>
        </form>
      </Card>

      <AdminAnnouncementModal
        announcement={previewDraft}
        isOpen={Boolean(previewDraft)}
        isSubmitting={publishing}
        serverError={publishError}
        onClose={() => {
          setPreviewDraft(null)
          setPublishError('')
        }}
        onConfirmPublish={handleConfirmPublish}
      />
    </div>
  )
}
