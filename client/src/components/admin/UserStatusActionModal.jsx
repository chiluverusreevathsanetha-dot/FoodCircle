import { useState } from 'react'
import { AlertTriangle, CheckCircle2 } from 'lucide-react'
import { Button, Modal, Textarea } from '../common'

/**
 * Confirmation modal before suspending or reactivating a sample user account.
 */
export default function UserStatusActionModal({
  user,
  isOpen,
  onClose,
  onConfirm,
}) {
  const [reason, setReason] = useState('')

  if (!user) return null

  const isSuspending = user.accountStatus === 'Active'

  const handleConfirm = () => {
    onConfirm?.(user, reason.trim())
    setReason('')
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isSuspending ? 'Suspend Account (Demo)' : 'Reactivate Account (Demo)'}
      description="Demo confirmation dialog — no real user account status is changed."
      size="sm"
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button
            variant={isSuspending ? 'danger' : 'primary'}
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
                ? 'In this demo preview, the user status badge will update to Suspended.'
                : 'In this demo preview, the user status badge will return to Active.'}
            </p>
          </div>
        </div>

        <Textarea
          label={
            isSuspending
              ? 'Administrative Note / Reason (Optional)'
              : 'Reactivation Note (Optional)'
          }
          rows={2}
          placeholder="Optional note for demo moderation log..."
          value={reason}
          onChange={(event) => setReason(event.target.value)}
        />
      </div>
    </Modal>
  )
}
