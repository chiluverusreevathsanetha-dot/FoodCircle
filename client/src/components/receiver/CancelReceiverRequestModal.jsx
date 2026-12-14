import { useState } from 'react'
import { AlertTriangle } from 'lucide-react'
import { Button, Modal, Textarea } from '../common'
import { CANCELLABLE_REQUEST_STATUSES } from '../../data/receiverRequestsData.js'

/**
 * Confirmation modal before cancelling a permitted receiver food request (demo state only).
 */
export default function CancelReceiverRequestModal({
  request,
  isOpen,
  onClose,
  onConfirm,
}) {
  const [reason, setReason] = useState('')

  if (!request) return null

  const isPermitted =
    CANCELLABLE_REQUEST_STATUSES.has(request.status) &&
    request.status !== 'Completed'

  const handleConfirm = () => {
    if (!isPermitted) return
    onConfirm(request, reason.trim())
    setReason('')
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={() => {
        setReason('')
        onClose()
      }}
      title="Cancel Food Request?"
      description="Frontend demo action — updates sample request status in this session only."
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
            Keep Request
          </Button>
          <Button
            variant="danger"
            disabled={!isPermitted}
            onClick={handleConfirm}
          >
            Confirm Cancellation
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <div className="flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-3.5 text-xs sm:text-sm text-red-800">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" aria-hidden="true" />
          <p>
            Are you sure you want to cancel your request for{' '}
            <strong>{request.donationName}</strong> ({request.requestedQuantity}{' '}
            {request.quantityUnit})?
          </p>
        </div>

        <Textarea
          label="Cancellation Reason (Optional)"
          rows={3}
          placeholder="e.g. Received sufficient food from another nearby donor..."
          value={reason}
          onChange={(event) => setReason(event.target.value)}
        />
      </div>
    </Modal>
  )
}
