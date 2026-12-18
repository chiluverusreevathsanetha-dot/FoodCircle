import { useState } from 'react'
import { AlertTriangle, CheckCircle2 } from 'lucide-react'
import { Button, Modal, Textarea } from '../common'

/**
 * Confirmation modal before suspending or reactivating a user account via backend API.
 */
export default function UserStatusActionModal({
  user,
  isOpen,
  isSubmitting = false,
  serverError = '',
  onClose,
  onConfirm,
}) {
  const [reason, setReason] = useState('')
  const [validationError, setValidationError] = useState('')

  if (!user) return null

  const isSuspending = user.accountStatus !== 'suspended'

  const handleClose = () => {
    if (isSubmitting) return
    setReason('')
    setValidationError('')
    onClose?.()
  }

  const handleConfirm = async () => {
    const cleanReason = reason.trim()
    if (isSuspending && !cleanReason) {
      setValidationError('A clear reason is required when suspending a user account.')
      return
    }
    setValidationError('')
    await onConfirm?.(user, cleanReason)
    setReason('')
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title={isSuspending ? 'Suspend User Account' : 'Reactivate User Account'}
      description={
        isSuspending
          ? 'Suspending revokes active sessions immediately and records an admin audit entry.'
          : 'Reactivating restores access only when email verification and receiver approval requirements are met.'
      }
      size="sm"
      footer={
        <>
          <Button variant="outline" disabled={isSubmitting} onClick={handleClose}>
            Cancel
          </Button>
          <Button
            variant={isSuspending ? 'danger' : 'primary'}
            isLoading={isSubmitting}
            onClick={handleConfirm}
          >
            {isSuspending ? 'Confirm Suspend' : 'Confirm Reactivate'}
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <div
          className={`flex items-start gap-3 rounded-2xl border p-3.5 text-xs sm:text-sm ${
            isSuspending
              ? 'border-red-200 bg-red-50 text-red-900'
              : 'border-brand-primary/30 bg-brand-sage/60 text-brand-forest'
          }`}
        >
          {isSuspending ? (
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" aria-hidden="true" />
          ) : (
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-brand-primary" aria-hidden="true" />
          )}
          <div>
            <p className="font-bold">
              {isSuspending
                ? `Suspend ${user.fullName}?`
                : `Reactivate ${user.fullName}?`}
            </p>
            <p className="mt-0.5 opacity-90">
              {isSuspending
                ? 'This user will no longer be able to access protected endpoints until reactivated.'
                : 'User status will change back to Active if eligible.'}
            </p>
          </div>
        </div>

        <Textarea
          label={
            isSuspending
              ? 'Suspension Reason (Required)'
              : 'Reactivation Note (Optional)'
          }
          required={isSuspending}
          rows={3}
          placeholder={
            isSuspending
              ? 'Describe the policy or safety reason for suspension...'
              : 'Optional note for audit trail...'
          }
          value={reason}
          onChange={(event) => {
            setReason(event.target.value)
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
