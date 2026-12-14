import { useState } from 'react'
import { AlertCircle, CheckCircle2, XCircle } from 'lucide-react'
import { Button, Input, Modal, Textarea } from '../common'

/**
 * Confirmation modal for accepting (with partial/full quantity allocation) or rejecting a request.
 */
export default function RequestDecisionModal({
  request,
  mode,
  remainingQuantity = 0,
  isOpen,
  onClose,
  onConfirmAccept,
  onConfirmReject,
}) {
  const maxAllocatable = request
    ? Math.max(0, Math.min(request.requestedQuantity, remainingQuantity))
    : 0

  const [allocatedQty, setAllocatedQty] = useState(() =>
    maxAllocatable > 0 ? String(maxAllocatable) : '',
  )
  const [note, setNote] = useState('')
  const [error, setError] = useState('')

  if (!request || !mode) return null

  const isAccept = mode === 'accept'
  const insufficientRemaining = remainingQuantity <= 0
  const needsPartial =
    remainingQuantity > 0 && remainingQuantity < request.requestedQuantity

  const handleConfirm = (event) => {
    event.preventDefault()
    if (request.status !== 'Pending') return

    if (!isAccept) {
      onConfirmReject(request, note.trim())
      return
    }

    if (insufficientRemaining) {
      setError('Insufficient remaining quantity available on this donation.')
      return
    }

    const parsed = Number(allocatedQty)
    if (!allocatedQty || Number.isNaN(parsed) || !Number.isInteger(parsed) || parsed < 1) {
      setError('Please enter a valid whole number quantity of at least 1.')
      return
    }
    if (parsed > remainingQuantity) {
      setError(
        `Cannot allocate more than the remaining available quantity (${remainingQuantity} ${request.quantityUnit}).`,
      )
      return
    }
    if (parsed > request.requestedQuantity) {
      setError(
        `Cannot allocate more than the requested quantity (${request.requestedQuantity} ${request.quantityUnit}).`,
      )
      return
    }

    onConfirmAccept(request, parsed, note.trim())
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isAccept ? 'Confirm Food Allocation' : 'Reject Food Request?'}
      description="Demo confirmation only — no real reservation or backend update is created."
      size="md"
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button
            type="submit"
            form="request-decision-form"
            variant={isAccept ? 'primary' : 'danger'}
            disabled={isAccept && insufficientRemaining}
          >
            {isAccept ? 'Confirm Acceptance' : 'Confirm Rejection'}
          </Button>
        </>
      }
    >
      <form
        id="request-decision-form"
        onSubmit={handleConfirm}
        noValidate
        className="space-y-4"
      >
        <div
          className={`flex items-start gap-3 rounded-2xl border p-3.5 text-xs sm:text-sm ${
            isAccept
              ? 'border-brand-primary/25 bg-brand-sage/60 text-brand-forest'
              : 'border-red-200 bg-red-50 text-red-800'
          }`}
        >
          {isAccept ? (
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-brand-primary" aria-hidden="true" />
          ) : (
            <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" aria-hidden="true" />
          )}
          <div className="space-y-1">
            <p>
              {isAccept ? (
                <>
                  Allocating from <strong>{request.donationName}</strong> to{' '}
                  <strong>{request.organizationName}</strong>.
                </>
              ) : (
                <>
                  Rejecting request from{' '}
                  <strong>{request.organizationName}</strong> for{' '}
                  <strong>{request.donationName}</strong>.
                </>
              )}
            </p>
            {isAccept && (
              <p className="text-xs opacity-90">
                Requested: <strong>{request.requestedQuantity} {request.quantityUnit}</strong> · Remaining available:{' '}
                <strong>{remainingQuantity} {request.quantityUnit}</strong>
              </p>
            )}
          </div>
        </div>

        {isAccept && insufficientRemaining && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-2xl border border-red-200 bg-red-50 p-3.5 text-xs font-medium text-red-800"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" aria-hidden="true" />
            <span>
              This donation has 0 {request.quantityUnit} remaining. Allocation cannot be confirmed.
            </span>
          </div>
        )}

        {isAccept && needsPartial && (
          <div className="rounded-2xl border border-brand-forest/15 bg-brand-yellow/65 px-3.5 py-2.5 text-xs font-medium text-brand-forest">
            Remaining quantity ({remainingQuantity} {request.quantityUnit}) is less than the requested {request.requestedQuantity} {request.quantityUnit}. You can confirm a partial allocation up to {remainingQuantity} {request.quantityUnit}.
          </div>
        )}

        {isAccept && !insufficientRemaining && (
          <Input
            label={`Quantity to Allocate (${request.quantityUnit})`}
            type="number"
            min="1"
            max={maxAllocatable}
            step="1"
            required
            value={allocatedQty}
            onChange={(event) => {
              setAllocatedQty(event.target.value)
              if (error) setError('')
            }}
            error={error}
            hint={`Enter any amount from 1 up to ${maxAllocatable} ${request.quantityUnit} for full or partial allocation.`}
          />
        )}

        <Textarea
          label={isAccept ? 'Pickup Note (Optional)' : 'Reason / Note (Optional)'}
          rows={3}
          placeholder={
            isAccept
              ? 'e.g. Please arrive at the side entrance by 7:00 PM...'
              : 'e.g. Remaining quantity already allocated to another nearby shelter...'
          }
          value={note}
          onChange={(event) => setNote(event.target.value)}
        />
      </form>
    </Modal>
  )
}
