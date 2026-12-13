import { useState } from 'react'
import { AlertTriangle, CheckCircle2, Package, ShieldCheck } from 'lucide-react'
import { Badge, Button, Modal, Textarea } from '../common'

const ACTION_TITLES = {
  'confirm-schedule': 'Confirm Pickup Schedule',
  'mark-ready': 'Mark Ready for Pickup',
  handover: 'Confirm Physical Handover',
  cancel: 'Cancel Pickup?',
}

/**
 * Confirmation modal for donor pickup lifecycle actions, including physical handover verification.
 */
export default function PickupActionModal({
  pickup,
  actionType,
  isOpen,
  onClose,
  onConfirm,
}) {
  const [physicalHandoverChecked, setPhysicalHandoverChecked] = useState(false)
  const [note, setNote] = useState('')
  const [error, setError] = useState('')
  const [handoverDemoDone, setHandoverDemoDone] = useState(false)

  if (!pickup || !actionType) return null

  const isHandover = actionType === 'handover'
  const isCancel = actionType === 'cancel'
  const isCancelled = pickup.status === 'Cancelled'
  const isCompleted = pickup.status === 'Completed'

  // Guard: never allow cancelled or completed pickups to be marked completed
  const handoverBlocked = isHandover && (isCancelled || isCompleted)

  const handleSubmit = (event) => {
    event.preventDefault()

    if (handoverBlocked) {
      setError('Cancelled or already completed pickups cannot be marked completed.')
      return
    }

    if (isHandover && !physicalHandoverChecked) {
      setError('Please confirm that the food was physically handed over.')
      return
    }

    onConfirm(pickup, actionType, note.trim())

    if (isHandover) {
      setHandoverDemoDone(true)
    } else {
      onClose()
    }
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={
        handoverDemoDone
          ? 'Handover Confirmed (Demo)'
          : ACTION_TITLES[actionType] || 'Confirm Pickup Action'
      }
      description="Frontend demo action — no real handover or backend reservation update occurred."
      size="md"
      footer={
        handoverDemoDone ? (
          <Button variant="primary" onClick={onClose}>
            Done
          </Button>
        ) : (
          <>
            <Button variant="outline" onClick={onClose}>
              Back
            </Button>
            <Button
              type="submit"
              form="pickup-action-form"
              variant={isCancel ? 'danger' : 'primary'}
              disabled={handoverBlocked}
            >
              {isHandover
                ? 'Confirm Handover'
                : isCancel
                  ? 'Confirm Cancellation'
                  : 'Confirm'}
            </Button>
          </>
        )
      }
    >
      {handoverDemoDone ? (
        <div className="space-y-4 text-center py-2 animate-fade-up">
          <div className="flex justify-center">
            <Badge variant="warning" size="sm">
              Demo Success State
            </Badge>
          </div>
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-brand-sage text-brand-forest">
            <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
          </div>
          <div className="space-y-1.5">
            <h3 className="text-lg font-bold text-brand-forest">
              Demo Handover Recorded
            </h3>
            <p className="text-sm leading-6 text-brand-muted">
              <strong>{pickup.donationName}</strong> ({pickup.allocatedQuantity}{' '}
              {pickup.quantityUnit}) was marked <strong>Completed</strong> in this frontend demo for{' '}
              <strong>{pickup.receiverName}</strong>. No real handover has occurred on a live backend.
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
              isCancel
                ? 'border-red-200 bg-red-50 text-red-800'
                : 'border-brand-primary/25 bg-brand-sage/60 text-brand-forest'
            }`}
          >
            {isCancel ? (
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" aria-hidden="true" />
            ) : (
              <Package className="mt-0.5 h-5 w-5 shrink-0 text-brand-primary" aria-hidden="true" />
            )}
            <div className="space-y-1">
              <p className="font-semibold">{pickup.donationName}</p>
              <p className="text-xs opacity-90">
                Allocated Quantity:{' '}
                <strong>
                  {pickup.allocatedQuantity} {pickup.quantityUnit}
                </strong>{' '}
                · Receiver: <strong>{pickup.receiverName}</strong>
              </p>
            </div>
          </div>

          {isHandover && !handoverBlocked && (
            <label className="flex items-start gap-3 rounded-2xl border border-brand-border bg-brand-cream/70 p-3.5 text-xs sm:text-sm text-brand-text cursor-pointer">
              <input
                type="checkbox"
                checked={physicalHandoverChecked}
                onChange={(event) => {
                  setPhysicalHandoverChecked(event.target.checked)
                  if (error) setError('')
                }}
                className="mt-0.5 h-4 w-4 rounded border-brand-border text-brand-primary focus:ring-brand-secondary accent-[#15803D]"
              />
              <span className="inline-flex items-start gap-1.5">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-brand-primary" aria-hidden="true" />
                <span>
                  I confirm that the allocated food ({pickup.allocatedQuantity}{' '}
                  {pickup.quantityUnit}) was physically handed over to{' '}
                  <strong>{pickup.receiverName}</strong>.
                </span>
              </span>
            </label>
          )}

          <Textarea
            label={isCancel ? 'Cancellation Reason (Optional)' : 'Pickup Note (Optional)'}
            rows={3}
            placeholder={
              isHandover
                ? 'Optional handover remarks...'
                : isCancel
                  ? 'Optional reason for cancelling pickup...'
                  : 'Optional note for the receiver coordinator...'
            }
            value={note}
            onChange={(event) => setNote(event.target.value)}
          />

          {error && (
            <p className="text-xs font-medium text-red-600" role="alert">
              {error}
            </p>
          )}
        </form>
      )}
    </Modal>
  )
}
