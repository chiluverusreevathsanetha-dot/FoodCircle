import { useState } from 'react'
import { CheckCircle2, Package, Truck } from 'lucide-react'
import { Badge, Button, Input, Modal, Textarea } from '../common'

/**
 * Receiver modal to submit a demo food request for a chosen free donation listing.
 */
export default function RequestFoodModal({
  donation,
  isOpen,
  onClose,
  onSubmitted,
}) {
  const [requestedQty, setRequestedQty] = useState(() =>
    donation ? String(Math.min(10, donation.availableQuantity)) : '',
  )
  const [beneficiaries, setBeneficiaries] = useState('20')
  const [pickupTime, setPickupTime] = useState(
    () => donation?.pickupAvailability || '',
  )
  const [notes, setNotes] = useState('')
  const [error, setError] = useState('')
  const [submittedDemo, setSubmittedDemo] = useState(false)

  if (!donation) return null

  const handleSubmit = (event) => {
    event.preventDefault()

    const isUnsafeOrUnavailable =
      !donation.isSafeAndActive ||
      donation.availableQuantity <= 0 ||
      donation.availabilityStatus === 'Expired' ||
      donation.availabilityStatus === 'Cancelled' ||
      donation.availabilityStatus === 'Unavailable' ||
      (donation.safetyDeadlineIso
        ? new Date(donation.safetyDeadlineIso).getTime() <= Date.now()
        : false)

    if (isUnsafeOrUnavailable) {
      setError('This food donation is expired or no longer available for requests.')
      return
    }

    const qty = Number(requestedQty)
    const people = Number(beneficiaries)

    if (!requestedQty || Number.isNaN(qty) || qty <= 0) {
      setError('Enter a valid requested quantity greater than 0.')
      return
    }
    if (qty > donation.availableQuantity) {
      setError(
        `Requested quantity cannot exceed available ${donation.availableQuantity} ${donation.quantityUnit}.`,
      )
      return
    }
    if (!beneficiaries || Number.isNaN(people) || people <= 0) {
      setError('Enter the number of beneficiaries being served.')
      return
    }
    if (!pickupTime.trim()) {
      setError('Please enter your preferred pickup timing.')
      return
    }

    setError('')
    setSubmittedDemo(true)
    onSubmitted?.({
      donationId: donation.id,
      donationName: donation.foodName,
      requestedQuantity: qty,
      quantityUnit: donation.quantityUnit,
    })
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={submittedDemo ? 'Request Submitted (Demo)' : 'Request Free Food Donation'}
      description="Frontend demo preview — no real reservation or backend notification is sent yet."
      size="md"
      footer={
        submittedDemo ? (
          <Button variant="primary" onClick={onClose}>
            Done
          </Button>
        ) : (
          <>
            <Button variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" form="receiver-request-form" variant="primary">
              Submit Request
            </Button>
          </>
        )
      }
    >
      {submittedDemo ? (
        <div className="space-y-4 py-2 text-center animate-fade-up">
          <div className="flex justify-center">
            <Badge variant="warning" size="sm">
              Demo Request Confirmation
            </Badge>
          </div>
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-brand-sage text-brand-forest">
            <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
          </div>
          <div className="space-y-1.5">
            <h3 className="text-lg font-bold text-brand-forest">
              Demo Request Recorded
            </h3>
            <p className="text-sm leading-6 text-brand-muted">
              Your request for{' '}
              <strong>
                {requestedQty} {donation.quantityUnit}
              </strong>{' '}
              of <strong>{donation.foodName}</strong> was validated in this frontend demo. Connect the backend matching service to submit real requests.
            </p>
          </div>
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
              <div>
                <p className="font-bold text-brand-text">{donation.foodName}</p>
                <p className="text-xs text-brand-muted">
                  Available:{' '}
                  <strong className="text-brand-forest">
                    {donation.availableQuantity} {donation.quantityUnit}
                  </strong>{' '}
                  · {donation.approximateLocation}
                </p>
              </div>
            </div>
            <p className="flex items-center gap-2 border-t border-brand-border/70 pt-2 text-xs text-brand-muted">
              <Truck className="h-3.5 w-3.5 shrink-0 text-brand-primary" aria-hidden="true" />
              <span>
                Donor arrangement:{' '}
                <strong className="text-brand-text">
                  {donation.transportationPreference}
                </strong>
              </span>
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label={`Requested Quantity (${donation.quantityUnit})`}
              type="number"
              min="1"
              max={donation.availableQuantity}
              step="any"
              required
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
              required
              value={beneficiaries}
              onChange={(event) => {
                setBeneficiaries(event.target.value)
                if (error) setError('')
              }}
            />
          </div>

          <Input
            label="Preferred Pickup Time"
            required
            value={pickupTime}
            onChange={(event) => {
              setPickupTime(event.target.value)
              if (error) setError('')
            }}
          />

          <Textarea
            label="Message to Donor (Optional)"
            rows={3}
            placeholder="Share container readiness, dietary notes, or arrival details..."
            value={notes}
            onChange={(event) => setNotes(event.target.value)}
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
