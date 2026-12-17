import { useState } from 'react'
import { AlertCircle, AlertTriangle } from 'lucide-react'
import { Button, Modal, Textarea } from '../common'

/**
 * Confirmation modal before cancelling a donor donation via PATCH /api/v1/donations/:id/cancel.
 */
export default function CancelDonationModal({
  donation,
  isOpen,
  isSubmitting = false,
  submitError = '',
  onClose,
  onConfirm,
}) {
  const [reason, setReason] = useState('')

  if (!donation) return null

  const isLocked =
    donation.status === 'completed' ||
    donation.status === 'expired' ||
    donation.status === 'cancelled'

  const handleClose = () => {
    if (isSubmitting) return
    setReason('')
    onClose()
  }

  const handleConfirm = () => {
    if (isLocked || isSubmitting) return
    onConfirm(donation, reason.trim())
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title="Cancel Food Donation?"
      description="This action cancels the listing on the server and closes any open requests or scheduled pickups."
      size="sm"
      footer={
        <>
          <Button variant="outline" onClick={handleClose} disabled={isSubmitting}>
            Keep Donation
          </Button>
          <Button
            variant="danger"
            onClick={handleConfirm}
            loading={isSubmitting}
            disabled={isLocked}
          >
            Confirm Cancellation
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        {submitError && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-2xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-800"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" aria-hidden="true" />
            <span>{submitError}</span>
          </div>
        )}

        <div className="flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-3.5 text-xs sm:text-sm text-red-800">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" aria-hidden="true" />
          <p>
            Are you sure you want to cancel{' '}
            <strong>{donation.foodName}</strong>? Its remaining quantity will be
            cleared and its status will change to <strong>Cancelled</strong>.
          </p>
        </div>

        <Textarea
          label="Cancellation Reason (Optional)"
          rows={3}
          placeholder="e.g. Food already distributed locally or schedule changed..."
          value={reason}
          onChange={(event) => setReason(event.target.value)}
        />
      </div>
    </Modal>
  )
}
