import { useState } from 'react'
import { AlertTriangle, CheckCircle2, Package, ShieldCheck } from 'lucide-react'
import { Badge, Button, Input, Modal, Textarea } from '../common'
import { formatUnitLabel } from '../../services'

function toDateTimeLocalValue(date) {
  if (!(date instanceof Date) || Number.isNaN(date.getTime())) return ''
  const pad = (n) => String(n).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`
}

const ACTION_CONFIG = {
  in_progress: {
    title: 'Mark Collection In Progress',
    description: 'Notify the donor that pickup/transit is underway.',
    buttonLabel: 'Mark In Progress',
    variant: 'primary',
  },
  picked_up: {
    title: 'Mark Food Picked Up',
    description: 'Record physical collection from the donor location.',
    buttonLabel: 'Confirm Picked Up',
    variant: 'primary',
  },
  handover: {
    title: 'Confirm Food Collection Handover',
    description:
      'Records receiver confirmation. Handover completes once both receiver and donor confirm independently.',
    buttonLabel: 'Confirm Collection',
    variant: 'primary',
  },
  failed: {
    title: 'Report Failed Pickup',
    description: 'Explain the issue that prevented successful food collection.',
    buttonLabel: 'Report Failed Pickup',
    variant: 'danger',
  },
  cancel: {
    title: 'Cancel Pickup Schedule?',
    description: 'Cancels the active pickup event.',
    buttonLabel: 'Confirm Cancellation',
    variant: 'danger',
  },
}

/**
 * Confirmation modal for receiver pickup status updates and receiver handover confirmation.
 */
export default function ReceiverPickupActionModal({
  pickup,
  actionType,
  isOpen,
  isSubmitting = false,
  serverError = '',
  handoverResult = null,
  onClose,
  onConfirm,
  onSwitchToFailed,
}) {
  const [physicalReceiptChecked, setPhysicalReceiptChecked] = useState(false)
  const [actualPickupLocal, setActualPickupLocal] = useState(() =>
    toDateTimeLocalValue(new Date()),
  )
  const [note, setNote] = useState('')
  const [validationError, setValidationError] = useState('')

  if (!pickup || !actionType) return null

  const donation = pickup.donation || {}
  const request = pickup.request || {}
  const donor = pickup.donor || {}
  const confirmation = pickup.handoverConfirmation || {}
  const unitLabel = formatUnitLabel(donation.unit)
  const config = ACTION_CONFIG[actionType] || ACTION_CONFIG.in_progress

  const isHandover = actionType === 'handover'
  const isPickedUp = actionType === 'picked_up'
  const isFailed = actionType === 'failed'
  const isCancel = actionType === 'cancel'

  const isTerminal = ['handed_over', 'cancelled', 'failed'].includes(
    pickup.status,
  )
  const alreadyReceiverConfirmed = Boolean(confirmation.receiverConfirmed)
  const blocked =
    isTerminal ||
    (isHandover && alreadyReceiverConfirmed) ||
    (isCancel && pickup.status === 'picked_up')

  const handleSubmit = (event) => {
    event.preventDefault()
    if (isSubmitting || blocked) return

    if (isHandover && !physicalReceiptChecked) {
      setValidationError(
        'Please confirm that your organization physically received the food.',
      )
      return
    }

    if ((isFailed || isCancel) && !note.trim()) {
      setValidationError(
        isFailed
          ? 'Please briefly describe the pickup issue.'
          : 'Please provide a brief cancellation reason.',
      )
      return
    }

    let actualPickupIso = ''
    if (isPickedUp && actualPickupLocal) {
      const actualDate = new Date(actualPickupLocal)
      if (Number.isNaN(actualDate.getTime())) {
        setValidationError('Enter a valid actual pickup date and time.')
        return
      }
      const scheduledMs = Date.parse(pickup.scheduledPickupTime || '')
      if (
        Number.isFinite(scheduledMs) &&
        actualDate.getTime() < scheduledMs &&
        !note.trim() &&
        !pickup.notes &&
        !pickup.transportNotes
      ) {
        setValidationError(
          'Actual pickup is earlier than the scheduled time — please explain in Notes.',
        )
        return
      }
      actualPickupIso = actualDate.toISOString()
    }

    setValidationError('')
    onConfirm(pickup, actionType, {
      notes: note.trim(),
      ...(actualPickupIso ? { actualPickupTime: actualPickupIso } : {}),
    })
  }

  const displayError = validationError || serverError

  return (
    <Modal
      isOpen={isOpen}
      onClose={isSubmitting ? () => {} : onClose}
      title={
        handoverResult
          ? handoverResult.completed
            ? 'Two-Party Handover Completed'
            : 'Receiver Confirmation Saved'
          : config.title
      }
      description={handoverResult ? 'Synced with server.' : config.description}
      size="md"
      footer={
        handoverResult ? (
          <Button variant="primary" onClick={onClose}>
            Done
          </Button>
        ) : (
          <>
            <Button variant="outline" disabled={isSubmitting} onClick={onClose}>
              Cancel
            </Button>
            {isHandover && onSwitchToFailed && (
              <Button
                type="button"
                variant="outline"
                disabled={isSubmitting}
                onClick={() => {
                  setValidationError('')
                  onSwitchToFailed()
                }}
                className="border-red-200 text-red-700 hover:bg-red-50"
              >
                Report Issue Instead
              </Button>
            )}
            <Button
              type="submit"
              form="receiver-pickup-action-form"
              variant={config.variant}
              disabled={blocked}
              isLoading={isSubmitting}
            >
              {config.buttonLabel}
            </Button>
          </>
        )
      }
    >
      {handoverResult ? (
        <div className="space-y-4 py-2 text-center animate-fade-up">
          <div className="flex justify-center">
            <Badge
              variant={handoverResult.completed ? 'success' : 'warning'}
              size="sm"
            >
              {handoverResult.completed
                ? 'Both Parties Confirmed'
                : 'Awaiting Donor Confirmation'}
            </Badge>
          </div>
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-brand-sage text-brand-forest">
            <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
          </div>
          <div className="space-y-1.5">
            <h3 className="text-lg font-bold text-brand-forest">
              {handoverResult.completed
                ? 'Handover Marked Complete'
                : 'Receiver Confirmation Recorded'}
            </h3>
            <p className="text-sm leading-6 text-brand-muted">
              {handoverResult.message}
            </p>
          </div>
        </div>
      ) : (
        <form
          id="receiver-pickup-action-form"
          onSubmit={handleSubmit}
          noValidate
          className="space-y-4"
        >
          <div
            className={`flex items-start gap-3 rounded-2xl border p-3.5 text-xs sm:text-sm ${
              isFailed || isCancel
                ? 'border-red-200 bg-red-50 text-red-800'
                : 'border-brand-primary/25 bg-brand-sage/60 text-brand-forest'
            }`}
          >
            {isFailed || isCancel ? (
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" aria-hidden="true" />
            ) : (
              <Package className="mt-0.5 h-5 w-5 shrink-0 text-brand-primary" aria-hidden="true" />
            )}
            <div className="space-y-1">
              <p className="font-semibold">
                {donation.foodName || 'Food Donation'}
              </p>
              <p className="text-xs opacity-90">
                Allocated:{' '}
                <strong>
                  {request.approvedQuantity ?? 0} {unitLabel}
                </strong>{' '}
                · Donor:{' '}
                <strong>
                  {donor.organizationName || donor.fullName || 'Community Donor'}
                </strong>
              </p>
            </div>
          </div>

          {isPickedUp && (
            <Input
              label="Actual Pickup Time"
              type="datetime-local"
              value={actualPickupLocal}
              onChange={(event) => {
                setActualPickupLocal(event.target.value)
                if (validationError) setValidationError('')
              }}
              hint="If earlier than scheduled time, please explain briefly below."
            />
          )}

          {isHandover && !blocked && (
            <label className="flex items-start gap-3 rounded-2xl border border-brand-border bg-brand-cream/70 p-3.5 text-xs text-brand-text sm:text-sm cursor-pointer">
              <input
                type="checkbox"
                checked={physicalReceiptChecked}
                onChange={(event) => {
                  setPhysicalReceiptChecked(event.target.checked)
                  if (validationError) setValidationError('')
                }}
                className="mt-0.5 h-4 w-4 rounded border-brand-border text-brand-primary focus:ring-brand-secondary accent-[#15803D]"
              />
              <span className="inline-flex items-start gap-1.5">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-brand-primary" aria-hidden="true" />
                <span>
                  I confirm our organization physically received{' '}
                  <strong>
                    {request.approvedQuantity ?? 0} {unitLabel}
                  </strong>{' '}
                  of <strong>{donation.foodName || 'this donation'}</strong>. Handover completes once both receiver and donor confirm.
                </span>
              </span>
            </label>
          )}

          <Textarea
            label={
              isFailed || isCancel
                ? 'Reason / Issue Details (Required)'
                : isHandover
                  ? 'Handover Note (Optional)'
                  : 'Collection Note (Optional)'
            }
            required={isFailed || isCancel}
            rows={3}
            placeholder={
              isFailed
                ? 'Describe what happened during pickup or collection...'
                : isCancel
                  ? 'Explain why your organization needs to cancel this pickup...'
                  : 'Optional note for pickup coordination...'
            }
            value={note}
            onChange={(event) => {
              setNote(event.target.value)
              if (validationError) setValidationError('')
            }}
          />

          {displayError && (
            <p className="text-xs font-medium text-red-600" role="alert">
              {displayError}
            </p>
          )}
        </form>
      )}
    </Modal>
  )
}
