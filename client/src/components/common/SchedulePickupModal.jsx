import { useState } from 'react'
import { Calendar, Clock, Lock, MapPin, Package, Truck } from 'lucide-react'
import Badge from './Badge.jsx'
import Button from './Button.jsx'
import Input from './Input.jsx'
import Modal from './Modal.jsx'
import Select from './Select.jsx'
import Textarea from './Textarea.jsx'
import {
  formatPickupWindow,
  formatTransportLabel,
  formatUnitLabel,
  PICKUP_TRANSPORT_METHOD_OPTIONS,
} from '../../services'
import { formatDateTimeLabel } from '../../utils'

function toDateTimeLocalValue(date) {
  if (!(date instanceof Date) || Number.isNaN(date.getTime())) return ''
  const pad = (n) => String(n).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`
}

function getDefaultScheduledLocal(request, donation, nowMs) {
  if (!donation) return ''
  const startMs = Date.parse(donation.pickupStartTime || '')
  const endMs = Date.parse(donation.pickupEndTime || '')
  const deadlineMs = Date.parse(donation.safetyDeadline || '')
  const preferredMs = Date.parse(request?.preferredPickupTime || '')

  const floorMs = Number.isFinite(startMs)
    ? Math.max(startMs, nowMs + 10 * 60 * 1000)
    : nowMs + 15 * 60 * 1000

  let ceilingMs = Number.isFinite(endMs) ? endMs : floorMs
  if (Number.isFinite(deadlineMs) && deadlineMs < ceilingMs) {
    ceilingMs = deadlineMs
  }

  let chosenMs = Math.min(floorMs, ceilingMs)
  if (
    Number.isFinite(preferredMs) &&
    preferredMs > nowMs + 5 * 60 * 1000 &&
    preferredMs >= floorMs &&
    preferredMs <= ceilingMs
  ) {
    chosenMs = preferredMs
  }

  return toDateTimeLocalValue(new Date(chosenMs))
}

/**
 * Shared modal allowing the donor or approved receiver to schedule a PickupEvent
 * via POST /api/v1/pickups while enforcing pickup window, safety deadline, and
 * authoritative donor transportation preference.
 */
export default function SchedulePickupModal({
  request,
  role = 'receiver',
  isOpen,
  isSubmitting = false,
  serverError = '',
  onClose,
  onSubmit,
}) {
  const [evaluatedAt] = useState(() => Date.now())
  const donation = request?.donation || {}
  const donorPref = donation.transportationPreference || 'receiver_collection'

  const isLockedTransport =
    donorPref === 'donor_delivery' ||
    donorPref === 'receiver_collection' ||
    role === 'receiver'

  const initialTransport =
    donorPref === 'donor_delivery' ? 'donor_delivery' : 'receiver_collection'

  const [scheduledTimeLocal, setScheduledTimeLocal] = useState(() =>
    getDefaultScheduledLocal(request, donation, evaluatedAt),
  )
  const [estimatedArrivalLocal, setEstimatedArrivalLocal] = useState('')
  const [transportationMethod, setTransportationMethod] =
    useState(initialTransport)
  const [transportNotes, setTransportNotes] = useState('')
  const [notes, setNotes] = useState('')
  const [validationError, setValidationError] = useState('')

  if (!request) return null

  const unitLabel = formatUnitLabel(donation.unit)
  const startMs = Date.parse(donation.pickupStartTime || '')
  const endMs = Date.parse(donation.pickupEndTime || '')
  const deadlineMs = Date.parse(donation.safetyDeadline || '')

  const handleConfirm = (event) => {
    event.preventDefault()
    if (isSubmitting) return

    if (!scheduledTimeLocal) {
      setValidationError('Please choose a scheduled pickup date and time.')
      return
    }

    const scheduledDate = new Date(scheduledTimeLocal)
    if (Number.isNaN(scheduledDate.getTime())) {
      setValidationError('Scheduled pickup time must be a valid date and time.')
      return
    }

    const nowMs = Date.now()
    const scheduledMs = scheduledDate.getTime()

    if (scheduledMs <= nowMs) {
      setValidationError('Scheduled pickup time must be in the future.')
      return
    }
    if (
      (Number.isFinite(startMs) && scheduledMs < startMs) ||
      (Number.isFinite(endMs) && scheduledMs > endMs)
    ) {
      setValidationError(
        'Scheduled pickup time must fall within the donor pickup window.',
      )
      return
    }
    if (Number.isFinite(deadlineMs) && scheduledMs > deadlineMs) {
      setValidationError(
        'Scheduled pickup time cannot exceed the food safety deadline.',
      )
      return
    }

    let arrivalIso = ''
    if (estimatedArrivalLocal) {
      const arrivalDate = new Date(estimatedArrivalLocal)
      if (Number.isNaN(arrivalDate.getTime())) {
        setValidationError('Estimated arrival time must be valid.')
        return
      }
      if (arrivalDate.getTime() <= nowMs) {
        setValidationError('Estimated arrival time must be in the future.')
        return
      }
      if (
        Number.isFinite(deadlineMs) &&
        arrivalDate.getTime() > deadlineMs
      ) {
        setValidationError(
          'Estimated arrival time cannot exceed the food safety deadline.',
        )
        return
      }
      arrivalIso = arrivalDate.toISOString()
    }

    if (transportNotes.trim().length > 1000 || notes.trim().length > 1000) {
      setValidationError('Notes cannot exceed 1000 characters.')
      return
    }

    setValidationError('')
    onSubmit({
      requestId: request.id,
      scheduledPickupTime: scheduledDate.toISOString(),
      ...(arrivalIso ? { estimatedArrivalTime: arrivalIso } : {}),
      transportationMethod: isLockedTransport
        ? initialTransport
        : transportationMethod,
      ...(transportNotes.trim()
        ? { transportNotes: transportNotes.trim() }
        : {}),
      ...(notes.trim() ? { notes: notes.trim() } : {}),
    })
  }

  const displayError = validationError || serverError

  return (
    <Modal
      isOpen={isOpen}
      onClose={isSubmitting ? () => {} : onClose}
      title="Schedule Food Pickup"
      description="Confirm collection timing and coordination details for this approved allocation."
      size="md"
      footer={
        <>
          <Button variant="outline" disabled={isSubmitting} onClick={onClose}>
            Cancel
          </Button>
          <Button
            type="submit"
            form="schedule-pickup-form"
            variant="primary"
            isLoading={isSubmitting}
          >
            Confirm Pickup Schedule
          </Button>
        </>
      }
    >
      <form
        id="schedule-pickup-form"
        onSubmit={handleConfirm}
        noValidate
        className="space-y-4"
      >
        <div className="space-y-2 rounded-2xl border border-brand-border bg-brand-cream/70 p-3.5 text-xs sm:text-sm">
          <div className="flex items-start gap-2.5">
            <Package className="mt-0.5 h-4 w-4 shrink-0 text-brand-primary" aria-hidden="true" />
            <div className="space-y-0.5">
              <p className="font-bold text-brand-text">
                {donation.foodName || 'Food Donation'}
              </p>
              <p className="text-xs text-brand-muted">
                Allocated Quantity:{' '}
                <strong className="text-brand-forest">
                  {request.approvedQuantity} {unitLabel}
                </strong>
              </p>
            </div>
          </div>

          {donation.pickupAddress && (
            <p className="flex items-start gap-2 text-xs text-brand-muted">
              <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand-primary" aria-hidden="true" />
              <span>
                <strong className="text-brand-text">Confirmed Address:</strong>{' '}
                {donation.pickupAddress}
              </span>
            </p>
          )}

          <p className="flex items-center gap-2 text-xs text-brand-muted">
            <Clock className="h-3.5 w-3.5 shrink-0 text-brand-primary" aria-hidden="true" />
            <span>
              Pickup Window:{' '}
              {formatPickupWindow(
                donation.pickupStartTime,
                donation.pickupEndTime,
              )}
            </span>
          </p>
          <p className="flex items-center gap-2 text-xs text-brand-muted">
            <Calendar className="h-3.5 w-3.5 shrink-0 text-brand-primary" aria-hidden="true" />
            <span>
              Safety Deadline: {formatDateTimeLabel(donation.safetyDeadline)}
            </span>
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            label="Scheduled Pickup Time"
            type="datetime-local"
            required
            value={scheduledTimeLocal}
            onChange={(event) => {
              setScheduledTimeLocal(event.target.value)
              if (validationError) setValidationError('')
            }}
          />
          <Input
            label="Estimated Arrival (Optional)"
            type="datetime-local"
            value={estimatedArrivalLocal}
            onChange={(event) => {
              setEstimatedArrivalLocal(event.target.value)
              if (validationError) setValidationError('')
            }}
          />
        </div>

        {isLockedTransport ? (
          <div className="space-y-1.5 rounded-2xl border border-brand-primary/25 bg-brand-sage/45 p-3.5 text-xs">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 font-bold text-brand-forest">
                <Truck className="h-4 w-4" aria-hidden="true" />
                Transportation Method
              </span>
              <Badge variant="info" size="sm" icon={<Lock className="h-3 w-3" />}>
                Donor Preference · Locked
              </Badge>
            </div>
            <p className="text-sm font-semibold text-brand-forest">
              {formatTransportLabel(initialTransport)}
            </p>
            <p className="text-brand-muted">
              {role === 'receiver' && donorPref === 'decide_later'
                ? 'Collection is arranged by the receiving organization unless the donor selects delivery.'
                : 'Transportation follows the donor’s configured preference and cannot be overridden.'}
            </p>
          </div>
        ) : (
          <Select
            label="Transportation Method"
            value={transportationMethod}
            onChange={(event) => setTransportationMethod(event.target.value)}
            options={PICKUP_TRANSPORT_METHOD_OPTIONS}
            hint="Donor preference was set to Decide Later; confirm delivery or receiver collection now."
          />
        )}

        <Textarea
          label="Transportation Notes (Optional)"
          rows={2}
          placeholder="e.g. Call reception upon arrival at North Gate..."
          value={transportNotes}
          onChange={(event) => setTransportNotes(event.target.value)}
        />

        <Textarea
          label="General Handover Notes (Optional)"
          rows={2}
          placeholder="e.g. Insulated containers required for hot food..."
          value={notes}
          onChange={(event) => setNotes(event.target.value)}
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
