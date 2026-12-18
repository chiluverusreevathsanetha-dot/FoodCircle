import { useState } from 'react'
import { AlertTriangle, CheckCircle2, ShieldAlert } from 'lucide-react'
import { Button, Modal, Textarea } from '../common'

const ACTION_CONFIG = {
  approve: {
    title: 'Approve Organization',
    confirmLabel: 'Confirm Approval',
    buttonVariant: 'primary',
    boxTone: 'border-brand-primary/30 bg-brand-sage/60 text-brand-forest',
    icon: CheckCircle2,
    iconColor: 'text-brand-primary',
    headline: (name) => `Approve ${name}?`,
    summary:
      'Approval activates receiver access only if email verification is already complete. Unverified receivers remain pending until they verify their email.',
    noteLabel: 'Approval Note (Optional)',
    requiresReason: false,
  },
  reject: {
    title: 'Reject Organization Application',
    confirmLabel: 'Confirm Rejection',
    buttonVariant: 'danger',
    boxTone: 'border-red-200 bg-red-50 text-red-900',
    icon: ShieldAlert,
    iconColor: 'text-red-600',
    headline: (name) => `Reject application for ${name}?`,
    summary:
      'The receiver will be notified and prevented from requesting food until they resubmit valid organization details.',
    noteLabel: 'Rejection Reason (Required)',
    requiresReason: true,
  },
  suspend: {
    title: 'Suspend Organization Account',
    confirmLabel: 'Confirm Suspension',
    buttonVariant: 'danger',
    boxTone: 'border-red-200 bg-red-50 text-red-900',
    icon: AlertTriangle,
    iconColor: 'text-red-600',
    headline: (name) => `Suspend ${name}?`,
    summary:
      'Suspending immediately invalidates active sessions and prevents requests until reactivated.',
    noteLabel: 'Suspension Reason (Required)',
    requiresReason: true,
  },
  reactivate: {
    title: 'Reactivate Organization Account',
    confirmLabel: 'Confirm Reactivation',
    buttonVariant: 'primary',
    boxTone: 'border-brand-primary/30 bg-brand-sage/60 text-brand-forest',
    icon: CheckCircle2,
    iconColor: 'text-brand-primary',
    headline: (name) => `Reactivate ${name}?`,
    summary:
      'Reactivates the account if email verification and organization approval are both satisfied.',
    noteLabel: 'Reactivation Note (Optional)',
    requiresReason: false,
  },
}

/**
 * Confirmation dialog for approving, rejecting, suspending, or reactivating a receiver organization.
 */
export default function OrganizationActionModal({
  organization,
  actionType,
  isOpen,
  isSubmitting = false,
  serverError = '',
  onClose,
  onConfirm,
}) {
  const [note, setNote] = useState('')
  const [validationError, setValidationError] = useState('')

  if (!organization || !actionType || !ACTION_CONFIG[actionType]) return null

  const config = ACTION_CONFIG[actionType]
  const Icon = config.icon
  const displayName = organization.organizationName || organization.fullName

  const handleClose = () => {
    if (isSubmitting) return
    setNote('')
    setValidationError('')
    onClose?.()
  }

  const handleConfirm = async () => {
    const cleanNote = note.trim()
    if (config.requiresReason && !cleanNote) {
      setValidationError(`Please provide a reason before proceeding (${actionType}).`)
      return
    }
    setValidationError('')
    await onConfirm?.(organization, actionType, cleanNote)
    setNote('')
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title={config.title}
      description="This action writes directly to MongoDB and records an admin audit entry."
      size="sm"
      footer={
        <>
          <Button variant="outline" disabled={isSubmitting} onClick={handleClose}>
            Cancel
          </Button>
          <Button
            variant={config.buttonVariant}
            isLoading={isSubmitting}
            onClick={handleConfirm}
          >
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
            <p className="font-bold">{config.headline(displayName)}</p>
            <p className="mt-0.5 opacity-90">{config.summary}</p>
          </div>
        </div>

        <Textarea
          label={config.noteLabel}
          required={config.requiresReason}
          rows={3}
          placeholder="Add details for the organization and audit log..."
          value={note}
          onChange={(event) => {
            setNote(event.target.value)
            if (validationError) setValidationError('')
          }}
          error={validationError}
        />

        {serverError && (
          <p className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700" role="alert">
            {serverError}
          </p>
        )}
      </div>
    </Modal>
  )
}
