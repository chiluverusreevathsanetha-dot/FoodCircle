import { useState } from 'react'
import { AlertCircle, CheckCircle2, XCircle } from 'lucide-react'
import { Button, Input, Modal, Textarea } from '../common'
import { formatUnitLabel } from '../../services'
import { formatDateTimeLabel } from '../../utils'

/**
 * Confirmation modal for approving (full or split partial quantity) or rejecting a pending food request.
 * Relies strictly on authoritative backend state via PATCH /api/v1/requests/:id/decision.
 */
export default function RequestDecisionModal({
  request,
  mode,
  liveDonation = null,
  isOpen,
  isSubmitting = false,
  serverError = '',
  onClose,
  onConfirmAccept,
  onConfirmReject,
}) {
  const [evaluatedAt] = useState(() => Date.now())
  const donation = liveDonation || request?.donation || {}
  const remainingQuantity =
    typeof donation.remainingQuantity === 'number'
      ? donation.remainingQuantity
      : 0
  const maxAllocatable = request
    ? Math.max(0, Math.min(request.requestedQuantity, remainingQuantity))
    : 0

  const [customQty, setCustomQty] = useState(null)
  const allocatedQty =
    customQty !== null
      ? customQty
      : maxAllocatable > 0
        ? String(maxAllocatable)
        : ''
  const [note, setNote] = useState('')
  const [validationError, setValidationError] = useState('')

  if (!request || !mode) return null

  const receiver = request.receiver || {}
  const orgName = receiver.organizationName || 'Receiving Organization'
  const unitLabel = formatUnitLabel(donation.unit)

  const isAccept = mode === 'accept'
  const deadlineMs = Date.parse(donation.safetyDeadline || '')
  const deadlinePassed =
    !Number.isFinite(deadlineMs) || deadlineMs <= evaluatedAt
  const pickupEndMs = Date.parse(donation.pickupEndTime || '')
  const pickupEnded =
    !Number.isFinite(pickupEndMs) || pickupEndMs <= evaluatedAt
  const closedStatus = !['available', 'partially_reserved'].includes(
    donation.status,
  )
  const insufficientRemaining = remainingQuantity <= 0
  const cannotApprove =
    insufficientRemaining || closedStatus || deadlinePassed || pickupEnded

  const needsPartial =
    remainingQuantity > 0 && remainingQuantity < request.requestedQuantity

  const handleConfirm = (event) => {
    event.preventDefault()
    if (request.status !== 'pending' || isSubmitting) return

    if (!isAccept) {
      onConfirmReject(request, note.trim())
      return
    }

    if (cannotApprove) {
      setValidationError(
        'This donation is expired, closed, or has insufficient remaining quantity to approve.',
      )
      return
    }

    const parsed = Number(allocatedQty)
    if (!allocatedQty || Number.isNaN(parsed) || parsed <= 0) {
      setValidationError(
        'Please enter a valid positive quantity greater than 0.',
      )
      return
    }
    if (parsed > remainingQuantity + 1e-9) {
      setValidationError(
        `Cannot allocate more than the remaining available quantity (${remainingQuantity} ${unitLabel}).`,
      )
      return
    }
    if (parsed > request.requestedQuantity + 1e-9) {
      setValidationError(
        `Cannot allocate more than the requested quantity (${request.requestedQuantity} ${unitLabel}).`,
      )
      return
    }

    setValidationError('')
    onConfirmAccept(request, parsed, note.trim())
  }

  const displayError = validationError || serverError

  return (
    <Modal
      isOpen={isOpen}
      onClose={isSubmitting ? () => {} : onClose}
      title={isAccept ? 'Confirm Food Allocation' : 'Reject Food Request?'}
      description={
        isAccept
          ? 'Approve full or split quantity. Inventory reservation happens atomically on the server.'
          : 'Declining notifies the receiver organization cleanly without modifying donation inventory.'
      }
      size="md"
      footer={
        <>
          <Button variant="outline" disabled={isSubmitting} onClick={onClose}>
            Cancel
          </Button>
          <Button
            type="submit"
            form="request-decision-form"
            variant={isAccept ? 'primary' : 'danger'}
            disabled={isAccept && cannotApprove}
            isLoading={isSubmitting}
          >
            {isAccept ? 'Confirm Approval' : 'Confirm Rejection'}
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
                  Allocating from <strong>{donation.foodName}</strong> to{' '}
                  <strong>{orgName}</strong>.
                </>
              ) : (
                <>
                  Rejecting request from <strong>{orgName}</strong> for{' '}
                  <strong>{donation.foodName}</strong>.
                </>
              )}
            </p>
            {isAccept && (
              <p className="text-xs opacity-90">
                Requested:{' '}
                <strong>
                  {request.requestedQuantity} {unitLabel}
                </strong>{' '}
                · Live Remaining:{' '}
                <strong>
                  {remainingQuantity} {unitLabel}
                </strong>{' '}
                · Safety Deadline:{' '}
                {formatDateTimeLabel(donation.safetyDeadline)}
              </p>
            )}
          </div>
        </div>

        {isAccept && cannotApprove && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-2xl border border-red-200 bg-red-50 p-3.5 text-xs font-medium text-red-800"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" aria-hidden="true" />
            <span>
              {deadlinePassed
                ? 'This donation has passed its food safety deadline and cannot be approved.'
                : pickupEnded
                  ? 'The pickup window for this donation has ended.'
                  : closedStatus
                    ? `Donation status is "${donation.status}" and is closed to approvals.`
                    : `This donation has 0 ${unitLabel} remaining.`}
            </span>
          </div>
        )}

        {isAccept && !cannotApprove && needsPartial && (
          <div className="rounded-2xl border border-brand-forest/15 bg-brand-yellow/65 px-3.5 py-2.5 text-xs font-medium text-brand-forest">
            Remaining quantity ({remainingQuantity} {unitLabel}) is less than the requested {request.requestedQuantity} {unitLabel}. Confirming will create a split/partial allocation up to {remainingQuantity} {unitLabel}.
          </div>
        )}

        {isAccept && !cannotApprove && (
          <Input
            label={`Quantity to Allocate (${unitLabel})`}
            type="number"
            min="0.1"
            max={maxAllocatable}
            step="any"
            required
            value={allocatedQty}
            onChange={(event) => {
              setCustomQty(event.target.value)
              if (validationError) setValidationError('')
            }}
            hint={`Enter any amount up to ${maxAllocatable} ${unitLabel}. Leaving portions remaining allows splitting with another receiver.`}
          />
        )}

        <Textarea
          label={isAccept ? 'Pickup Note (Optional)' : 'Reason / Note (Optional)'}
          rows={3}
          placeholder={
            isAccept
              ? 'e.g. Please arrive at the loading bay at your preferred time...'
              : 'e.g. Remaining portions allocated to urgent shelter requests...'
          }
          value={note}
          onChange={(event) => setNote(event.target.value)}
        />

        {displayError && (
          <p className="text-xs font-medium text-red-600" role="alert">
            {displayError}
          </p>
        )}
      </form>
    </Modal>
  )
}
