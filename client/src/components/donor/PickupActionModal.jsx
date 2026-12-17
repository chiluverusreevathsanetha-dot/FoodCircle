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
    title: 'Mark Pickup In Progress',
    description: 'Update status via PATCH /api/v1/pickups/:id/status.',
    buttonLabel: 'Mark In Progress',
    variant: 'primary',
  },
  picked_up: {
    title: 'Mark Food Picked Up',
    description: 'Record that the food has left for delivery/collection.',
    buttonLabel: 'Confirm Picked Up',
    variant: 'primary',
  },
  handover: {
    title: 'Confirm Donor Handover',
    description:
      'Records donor confirmation. Pickup completes only after both donor and receiver confirm independently.',
    buttonLabel: 'Submit Donor Confirmation',
    variant: 'primary',
  },
  failed: {
    title: 'Report Failed Pickup',
    description: 'Mark this pickup attempt as failed with an explanation.',
    buttonLabel: 'Mark Failed',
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
 * Confirmation modal for donor pickup lifecycle transitions and donor handover confirmation.
 */
export default function PickupActionModal({
  pickup,
  actionType,
  isOpen,
  isSubmitting = false,
  serverError = '',
  handoverResult = null,
  onClose,
  onConfirm,
}) {
  const [physicalHandoverChecked, setPhysicalHandoverChecked] = useState(false)
  const [actualPickupLocal, setActualPickupLocal] = useState(() =>
    toDateTimeLocalValue(new Date()),
  )
  const [note, setNote] = useState('')
  const [validationError, setValidationError] = useState('')

  if (!pickup || !actionType) return null

  const donation = pickup.donation || {}
  const request = pickup.request || {}
  const receiver = pickup.receiver || {}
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
  const alreadyDonorConfirmed = Boolean(confirmation.donorConfirmed)
  const actionBlocked =
    isTerminal ||
    (isHandover && alreadyDonorConfirmed) ||
    (isCancel && pickup.status === 'picked_up')

  const handleSubmit = (event) => {
    event.preventDefault()
    if (isSubmitting || actionBlocked) return

    if (isHandover && !physicalHandoverChecked) {
      setValidationError(
        'Please confirm that your team physically handed over the allocated food.',
      )
      return
    }

    if ((isFailed || isCancel) && !note.trim()) {
      setValidationError(
        isFailed
          ? 'Please enter a brief explanation for why the pickup failed.'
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
            : 'Donor Confirmation Saved'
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
              Back
            </Button>
            <Button
              type="submit"
              form="pickup-action-form"
              variant={config.variant}
              disabled={actionBlocked}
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
                : 'Awaiting Receiver Confirmation'}
            </Badge>
          </div>
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-brand-sage text-brand-forest">
            <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
          </div>
          <div className="space-y-1.5">
            <h3 className="text-lg font-bold text-brand-forest">
              {handoverResult.completed
                ? 'Handover Marked Complete'
                : 'Donor Confirmation Recorded'}
            </h3>
            <p className="text-sm leading-6 text-brand-muted">
              {handoverResult.message}
            </p>
          </div>
        </div>
      ) : (
        <form
          id="pickup-action-form"
          onSubmit={handleSubmit}
          noValidate
          className="space-y-4"
        >
          <div
            className={`flex items-start gap-3 rounded-2xl border p-3.5 text-xs sm:text-sm ${
              isCancel || isFailed
                ? 'border-red-200 bg-red-50 text-red-800'
                : 'border-brand-primary/25 bg-brand-sage/60 text-brand-forest'
            }`}
          >
            {isCancel || isFailed ? (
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
                · Receiver:{' '}
                <strong>
                  {receiver.organizationName || receiver.fullName || 'Receiver'}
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

          {isHandover && !actionBlocked && (
            <label className="flex items-start gap-3 rounded-2xl border border-brand-border bg-brand-cream/70 p-3.5 text-xs text-brand-text sm:text-sm cursor-pointer">
              <input
                type="checkbox"
                checked={physicalHandoverChecked}
                onChange={(event) => {
                  setPhysicalHandoverChecked(event.target.checked)
                  if (validationError) setValidationError('')
                }}
                className="mt-0.5 h-4 w-4 rounded border-brand-border text-brand-primary focus:ring-brand-secondary accent-[#15803D]"
              />
              <span className="inline-flex items-start gap-1.5">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-brand-primary" aria-hidden="true" />
                <span>
                  I confirm that the allocated food ({request.approvedQuantity ?? 0}{' '}
                  {unitLabel}) was physically handed over to{' '}
                  <strong>
                    {receiver.organizationName || receiver.fullName || 'the receiver'}
                  </strong>
                  . Handover finalizes only when both parties confirm.
                </span>
              </span>
            </label>
          )}

          <Textarea
            label={
              isCancel || isFailed
                ? 'Reason / Notes (Required)'
                : isHandover
                  ? 'Handover Note (Optional)'
                  : 'Pickup Note (Optional)'
            }
            required={isCancel || isFailed}
            rows={3}
            placeholder={
              isFailed
                ? 'Describe why the pickup could not be completed...'
                : isCancel
                  ? 'Explain why this scheduled pickup is being cancelled...'
                  : 'Optional note for the receiver organization...'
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
