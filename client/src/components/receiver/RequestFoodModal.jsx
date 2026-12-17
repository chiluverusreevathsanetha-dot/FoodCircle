import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Package,
  Truck,
} from 'lucide-react'
import { Badge, Button, Input, Modal, Textarea } from '../common'
import {
  createFoodRequest,
  fetchDonationById,
  formatPickupWindow,
  formatTransportLabel,
  formatUnitLabel,
} from '../../services'
import { formatDateTimeLabel } from '../../utils'

function toDateTimeLocalValue(date) {
  if (!(date instanceof Date) || Number.isNaN(date.getTime())) return ''
  const pad = (n) => String(n).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`
}

function getDefaultPreferredPickupLocal(donation, nowMs = Date.now()) {
  if (!donation) return ''
  const startMs = Date.parse(donation.pickupStartTime || '')
  const endMs = Date.parse(donation.pickupEndTime || '')
  const deadlineMs = Date.parse(donation.safetyDeadline || '')

  const floorMs = Number.isFinite(startMs)
    ? Math.max(startMs, nowMs + 10 * 60 * 1000)
    : nowMs + 15 * 60 * 1000

  let ceilingMs = Number.isFinite(endMs) ? endMs : floorMs
  if (Number.isFinite(deadlineMs) && deadlineMs < ceilingMs) {
    ceilingMs = deadlineMs
  }

  const targetMs = Math.min(floorMs, ceilingMs)
  return toDateTimeLocalValue(new Date(targetMs))
}

/**
 * Receiver modal to submit a real pending food request via POST /api/v1/requests.
 * Submitting a request does not reserve food inventory; reservation happens upon donor approval.
 */
export default function RequestFoodModal({
  donation,
  allergenWarning = '',
  isOpen,
  onClose,
  onSubmitted,
}) {
  const navigate = useNavigate()

  const [liveDonation, setLiveDonation] = useState(donation)
  const [evaluatedAt, setEvaluatedAt] = useState(() => Date.now())
  const [isRefreshingAvailability, setIsRefreshingAvailability] = useState(false)

  const [requestedQty, setRequestedQty] = useState(() =>
    donation?.remainingQuantity > 0
      ? String(Math.min(10, donation.remainingQuantity))
      : '',
  )
  const [beneficiaries, setBeneficiaries] = useState('20')
  const [pickupTimeLocal, setPickupTimeLocal] = useState(() =>
    getDefaultPreferredPickupLocal(donation),
  )
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submittedResult, setSubmittedResult] = useState(null)

  useEffect(() => {
    if (!isOpen || !donation?.id) return undefined
    let cancelled = false

    Promise.resolve().then(() => {
      if (cancelled) return
      setIsRefreshingAvailability(true)
      fetchDonationById(donation.id)
        .then((res) => {
          if (cancelled || !res?.donation) return
          setEvaluatedAt(Date.now())
          setLiveDonation(res.donation)
          setRequestedQty((prev) => {
            const currentNum = Number(prev)
            if (
              !prev ||
              Number.isNaN(currentNum) ||
              currentNum > res.donation.remainingQuantity
            ) {
              return res.donation.remainingQuantity > 0
                ? String(Math.min(10, res.donation.remainingQuantity))
                : ''
            }
            return prev
          })
        })
        .catch(() => {
          // Keep initial donation snapshot if background refresh fails
        })
        .finally(() => {
          if (!cancelled) setIsRefreshingAvailability(false)
        })
    })

    return () => {
      cancelled = true
    }
  }, [isOpen, donation?.id])

  const targetDonation = liveDonation || donation
  if (!targetDonation) return null

  const nowMs = evaluatedAt
  const deadlineMs = Date.parse(targetDonation.safetyDeadline || '')
  const pickupStartMs = Date.parse(targetDonation.pickupStartTime || '')
  const pickupEndMs = Date.parse(targetDonation.pickupEndTime || '')

  const isUnavailable =
    !['available', 'partially_reserved'].includes(targetDonation.status) ||
    typeof targetDonation.remainingQuantity !== 'number' ||
    targetDonation.remainingQuantity <= 0 ||
    !Number.isFinite(deadlineMs) ||
    deadlineMs <= nowMs ||
    !Number.isFinite(pickupEndMs) ||
    pickupEndMs <= nowMs

  const unitLabel = formatUnitLabel(targetDonation.unit)

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (isSubmitting) return

    if (isUnavailable) {
      setError(
        'This donation is expired, out of remaining portions, or no longer open for requests.',
      )
      return
    }

    const qty = Number(requestedQty)
    const people = Number(beneficiaries)

    if (!requestedQty || Number.isNaN(qty) || qty <= 0) {
      setError('Enter a valid requested quantity greater than 0.')
      return
    }
    if (qty > targetDonation.remainingQuantity + 1e-9) {
      setError(
        `Requested quantity (${qty}) exceeds the remaining ${targetDonation.remainingQuantity} ${unitLabel}.`,
      )
      return
    }
    if (!beneficiaries || !Number.isInteger(people) || people < 1) {
      setError('Enter a valid whole number of beneficiaries (at least 1).')
      return
    }
    if (!pickupTimeLocal) {
      setError('Please choose a preferred pickup date and time.')
      return
    }

    const pickedDate = new Date(pickupTimeLocal)
    if (Number.isNaN(pickedDate.getTime())) {
      setError('Please enter a valid preferred pickup date and time.')
      return
    }

    const pickedMs = pickedDate.getTime()
    if (pickedMs <= Date.now()) {
      setError('Preferred pickup time must be in the future.')
      return
    }
    if (
      (Number.isFinite(pickupStartMs) && pickedMs < pickupStartMs) ||
      (Number.isFinite(pickupEndMs) && pickedMs > pickupEndMs)
    ) {
      setError('Preferred pickup time must fall within the donor pickup window.')
      return
    }
    if (Number.isFinite(deadlineMs) && pickedMs > deadlineMs) {
      setError('Preferred pickup time cannot be later than the food safety deadline.')
      return
    }
    if (message.trim().length > 1000) {
      setError('Message to donor cannot exceed 1000 characters.')
      return
    }

    setError('')
    setIsSubmitting(true)
    try {
      const response = await createFoodRequest({
        donationId: targetDonation.id,
        requestedQuantity: qty,
        beneficiaryCount: people,
        preferredPickupTime: pickedDate.toISOString(),
        message: message.trim(),
      })

      setSubmittedResult(response)
      onSubmitted?.(response)
    } catch (apiError) {
      setError(
        apiError?.message ||
          'Unable to submit food request right now. Please try again.',
      )
      // Refresh availability if server rejected due to changed inventory/deadline
      if (apiError?.status === 400 || apiError?.status === 409) {
        fetchDonationById(targetDonation.id)
          .then((res) => {
            if (res?.donation) setLiveDonation(res.donation)
          })
          .catch(() => {})
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={
        submittedResult
          ? 'Food Request Submitted'
          : 'Request Free Food Donation'
      }
      description={
        submittedResult
          ? 'Sent to the donor as pending review.'
          : 'Submitting sends a pending request to the donor. Portions are only reserved after donor approval.'
      }
      size="md"
      footer={
        submittedResult ? (
          <>
            <Button variant="outline" onClick={onClose}>
              Close
            </Button>
            <Button
              variant="primary"
              onClick={() => {
                onClose()
                navigate('/receiver/requests')
              }}
            >
              View My Requests
            </Button>
          </>
        ) : (
          <>
            <Button variant="outline" onClick={onClose} disabled={isSubmitting}>
              Cancel
            </Button>
            <Button
              type="submit"
              form="receiver-request-form"
              variant="primary"
              disabled={isUnavailable || isRefreshingAvailability}
              isLoading={isSubmitting}
            >
              Submit Request
            </Button>
          </>
        )
      }
    >
      {submittedResult ? (
        <div className="space-y-4 py-2 text-center animate-fade-up">
          <div className="flex justify-center">
            <Badge variant="warning" size="sm">
              Pending Donor Approval
            </Badge>
          </div>
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-brand-sage text-brand-forest">
            <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
          </div>
          <div className="space-y-1.5">
            <h3 className="text-lg font-bold text-brand-forest">
              Request Sent Successfully
            </h3>
            <p className="text-sm leading-6 text-brand-muted">
              Your pending request for{' '}
              <strong>
                {submittedResult.request?.requestedQuantity} {unitLabel}
              </strong>{' '}
              of <strong>{targetDonation.foodName}</strong> has been submitted.
              No quantity is reserved until the donor reviews and approves it.
            </p>
          </div>
          {submittedResult.allergenWarning && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-2xl border border-amber-200 bg-brand-yellow/50 px-3.5 py-2.5 text-left text-xs text-brand-forest"
            >
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
              <span>{submittedResult.allergenWarning}</span>
            </div>
          )}
        </div>
      ) : (
        <form
          id="receiver-request-form"
          onSubmit={handleSubmit}
          noValidate
          className="space-y-4"
        >
          <div className="space-y-2 rounded-2xl border border-brand-border bg-brand-cream/70 p-3.5 text-xs sm:text-sm">
            <div className="flex items-start gap-3">
              <Package className="mt-0.5 h-5 w-5 shrink-0 text-brand-primary" aria-hidden="true" />
              <div className="space-y-0.5">
                <p className="font-bold text-brand-text">
                  {targetDonation.foodName}
                </p>
                <p className="text-xs text-brand-muted">
                  Remaining Available:{' '}
                  <strong className="text-brand-forest">
                    {targetDonation.remainingQuantity} {unitLabel}
                  </strong>{' '}
                  · {targetDonation.approximateLocation}
                </p>
                <p className="text-xs text-brand-muted">
                  Pickup Window:{' '}
                  {formatPickupWindow(
                    targetDonation.pickupStartTime,
                    targetDonation.pickupEndTime,
                  )}{' '}
                  · Safety Deadline:{' '}
                  {formatDateTimeLabel(targetDonation.safetyDeadline)}
                </p>
              </div>
            </div>
            <p className="flex items-center gap-2 border-t border-brand-border/70 pt-2 text-xs text-brand-muted">
              <Truck className="h-3.5 w-3.5 shrink-0 text-brand-primary" aria-hidden="true" />
              <span>
                Donor transport arrangement (read-only):{' '}
                <strong className="text-brand-text">
                  {formatTransportLabel(targetDonation.transportationPreference)}
                </strong>
              </span>
            </p>
          </div>

          {allergenWarning && (
            <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-brand-yellow/45 px-3 py-2 text-xs text-brand-forest">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
              <span>{allergenWarning}</span>
            </div>
          )}

          {isUnavailable && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2.5 text-xs font-medium text-red-800"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" aria-hidden="true" />
              <span>
                This donation is currently unavailable, expired, or has no remaining quantity left to request.
              </span>
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label={`Requested Quantity (${unitLabel})`}
              type="number"
              min="0.1"
              max={targetDonation.remainingQuantity}
              step="any"
              required
              disabled={isUnavailable}
              value={requestedQty}
              onChange={(event) => {
                setRequestedQty(event.target.value)
                if (error) setError('')
              }}
            />
            <Input
              label="Number of Beneficiaries"
              type="number"
              min="1"
              step="1"
              required
              disabled={isUnavailable}
              value={beneficiaries}
              onChange={(event) => {
                setBeneficiaries(event.target.value)
                if (error) setError('')
              }}
            />
          </div>

          <Input
            label="Preferred Pickup Date & Time"
            type="datetime-local"
            required
            disabled={isUnavailable}
            value={pickupTimeLocal}
            onChange={(event) => {
              setPickupTimeLocal(event.target.value)
              if (error) setError('')
            }}
            hint="Must fall in the future and inside the donor's pickup window."
          />

          <Textarea
            label="Message to Donor (Optional)"
            rows={3}
            disabled={isUnavailable}
            placeholder="Share container readiness, dietary notes, or arrival details..."
            value={message}
            onChange={(event) => {
              setMessage(event.target.value)
              if (error) setError('')
            }}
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
