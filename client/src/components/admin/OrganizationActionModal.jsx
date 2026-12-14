import { useState } from 'react'
import { AlertTriangle, CheckCircle2, ShieldAlert } from 'lucide-react'
import { Button, Modal, Textarea } from '../common'

const ACTION_CONFIG = {
  approve: {
    title: 'Approve Organization (Demo)',
    confirmLabel: 'Confirm Approval',
    buttonVariant: 'primary',
    boxTone: 'border-brand-primary/30 bg-brand-sage/60 text-brand-forest',
    icon: CheckCircle2,
    iconColor: 'text-brand-primary',
    headline: (name) => `Approve ${name}?`,
    summary:
      'In this frontend preview, the organization status will be marked Approved independently of email verification.',
    noteLabel: 'Approval Note (Optional)',
  },
  reject: {
    title: 'Reject Application (Demo)',
    confirmLabel: 'Confirm Rejection',
    buttonVariant: 'danger',
    boxTone: 'border-red-200 bg-red-50 text-red-900',
    icon: ShieldAlert,
    iconColor: 'text-red-600',
    headline: (name) => `Reject application for ${name}?`,
    summary:
      'In this frontend preview, the organization status will be updated to Rejected.',
    noteLabel: 'Reason for Rejection (Optional)',
  },
  suspend: {
    title: 'Suspend Organization (Demo)',
    confirmLabel: 'Confirm Suspension',
    buttonVariant: 'danger',
    boxTone: 'border-red-200 bg-red-50 text-red-900',
    icon: AlertTriangle,
    iconColor: 'text-red-600',
    headline: (name) => `Suspend ${name}?`,
    summary:
      'In this frontend preview, the organization status will change to Suspended.',
    noteLabel: 'Reason for Suspension (Optional)',
  },
  reactivate: {
    title: 'Reactivate Organization (Demo)',
    confirmLabel: 'Confirm Reactivation',
    buttonVariant: 'primary',
    boxTone: 'border-brand-primary/30 bg-brand-sage/60 text-brand-forest',
    icon: CheckCircle2,
    iconColor: 'text-brand-primary',
    headline: (name) => `Reactivate ${name}?`,
    summary:
      'In this frontend preview, the organization status will return to Approved.',
    noteLabel: 'Reactivation Note (Optional)',
  },
}

/**
 * Confirmation dialog for approving, rejecting, suspending, or reactivating a sample organization.
 */
export default function OrganizationActionModal({
  organization,
  actionType,
  isOpen,
  onClose,
  onConfirm,
}) {
  const [note, setNote] = useState('')

  if (!organization || !actionType || !ACTION_CONFIG[actionType]) return null

  const config = ACTION_CONFIG[actionType]
  const Icon = config.icon

  const handleConfirm = () => {
    onConfirm?.(organization, actionType, note.trim())
    setNote('')
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={config.title}
      description="Demo confirmation dialog — no real backend organization records are modified."
      size="sm"
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button variant={config.buttonVariant} onClick={handleConfirm}>
            {config.confirmLabel}
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <div
          className={`flex items-start gap-3 rounded-2xl border p-3.5 text-xs sm:text-sm ${config.boxTone}`}
        >
          <Icon className={`mt-0.5 h-5 w-5 shrink-0 ${config.iconColor}`} aria-hidden="true" />
          <div>
            <p className="font-bold">{config.headline(organization.organizationName)}</p>
            <p className="mt-0.5 opacity-90">{config.summary}</p>
          </div>
        </div>

        <Textarea
          label={config.noteLabel}
          rows={2}
          placeholder="Optional note for demo admin audit preview..."
          value={note}
          onChange={(event) => setNote(event.target.value)}
        />
      </div>
    </Modal>
  )
}
