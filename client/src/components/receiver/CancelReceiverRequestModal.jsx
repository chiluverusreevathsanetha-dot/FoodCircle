import { AlertTriangle } from 'lucide-react'
import { Button, Modal } from '../common'
import { formatUnitLabel } from '../../services'

/**
 * Confirmation modal before cancelling a permitted receiver food request via PATCH /api/v1/requests/:id/cancel.
 */
export default function CancelReceiverRequestModal({
  request,
  isOpen,
  isSubmitting = false,
  error = '',
  onClose,
  onConfirm,
}) {
  if (!request) return null

  const donation = request.donation || {}
  const unitLabel = formatUnitLabel(donation.unit)
  const isPermitted =
    ['pending', 'approved'].includes(request.status) &&
    !['in_progress', 'picked_up', 'handed_over'].includes(request.pickupStatus)

  return (
    <Modal
      isOpen={isOpen}
      onClose={isSubmitting ? () => {} : onClose}
      title="Cancel Food Request?"
      description="Confirm cancellation of your organization’s request."
      size="sm"
      footer={
        <>
          <Button variant="outline" disabled={isSubmitting} onClick={onClose}>
            Keep Request
          </Button>
          <Button
            variant="danger"
            disabled={!isPermitted}
            isLoading={isSubmitting}
            onClick={() => isPermitted && onConfirm(request)}
          >
            Confirm Cancellation
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <div className="flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-3.5 text-xs text-red-800 sm:text-sm">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" aria-hidden="true" />
          <div className="space-y-1">
            <p>
              Are you sure you want to cancel your request for{' '}
              <strong>{donation.foodName || 'this donation'}</strong> (
              {request.requestedQuantity} {unitLabel})?
            </p>
            {request.status === 'approved' && request.approvedQuantity > 0 && (
              <p className="text-xs opacity-90">
                Your approved allocation of{' '}
                <strong>
                  {request.approvedQuantity} {unitLabel}
                </strong>{' '}
                will be released back to the donor if the donation is still active and within its safety deadline.
              </p>
            )}
          </div>
        </div>

        {error && (
          <p className="text-xs font-medium text-red-600" role="alert">
            {error}
          </p>
        )}
      </div>
    </Modal>
  )
}
