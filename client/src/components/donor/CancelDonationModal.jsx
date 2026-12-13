import { useState } from 'react'
import { AlertTriangle } from 'lucide-react'
import { Button, Modal, Textarea } from '../common'

/**
 * Confirmation modal before cancelling a sample donation in frontend demo state.
 */
export default function CancelDonationModal({
  donation,
  isOpen,
  onClose,
  onConfirm,
}) {
  const [reason, setReason] = useState('')

  if (!donation) return null

  const handleConfirm = () => {
    if (donation.status === 'Completed' || donation.status === 'Cancelled') {
      return
    }
    onConfirm(donation, reason.trim())
    setReason('')
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={() => {
        setReason('')
        onClose()
      }}
      title="Cancel Food Donation?"
      description="Demo confirmation — updates sample status in current session only."
      size="sm"
      footer={
        <>
          <Button
            variant="outline"
            onClick={() => {
              setReason('')
              onClose()
            }}
          >
            Keep Donation
          </Button>
          <Button variant="danger" onClick={handleConfirm}>
            Confirm Cancellation
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <div className="flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-3.5 text-xs sm:text-sm text-red-800">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" aria-hidden="true" />
          <p>
            Are you sure you want to cancel{' '}
            <strong>{donation.foodName}</strong>? Its available quantity will be
            set to 0 and its status will change to <strong>Cancelled</strong>.
          </p>
        </div>

        <Textarea
          label="Cancellation Note (Optional)"
          rows={3}
          placeholder="e.g. Food already distributed locally or schedule changed..."
          value={reason}
          onChange={(event) => setReason(event.target.value)}
        />
      </div>
    </Modal>
  )
}
