import { useState } from 'react'
import {
  AlertCircle,
  Bookmark,
  BookmarkCheck,
  Building2,
  Calendar,
  Clock,
  MapPin,
  Package,
  ShieldAlert,
  ShieldCheck,
  Truck,
  Utensils,
} from 'lucide-react'
import { Badge, Button, Modal } from '../common'
import {
  isDonationUnavailableOrExpired,
  isSafetyDeadlineExpired,
} from '../../utils'

/**
 * Modal displaying full safe food donation details without exposing exact addresses or private phone numbers.
 */
export default function ReceiverDonationDetailsModal({
  donation,
  isSaved = false,
  isOpen,
  onClose,
  onToggleSave,
  onRequestFood,
}) {
  const [evaluatedAt] = useState(() => Date.now())

  if (!donation) return null

  const deadlineExpired = isSafetyDeadlineExpired(donation, evaluatedAt)
  const isUnavailable = isDonationUnavailableOrExpired(donation, evaluatedAt)
  const effectiveStatus =
    deadlineExpired && donation.availabilityStatus !== 'Cancelled'
      ? 'Expired'
      : donation.availabilityStatus

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={donation.foodName}
      description="Demo donation details — approximate location and distance shown for discovery preview."
      size="lg"
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>
          <Button
            variant="secondary"
            leftIcon={
              isSaved ? (
                <BookmarkCheck className="h-4 w-4" />
              ) : (
                <Bookmark className="h-4 w-4" />
              )
            }
            onClick={() => onToggleSave(donation.id)}
          >
            {isSaved ? 'Saved' : 'Save Donation'}
          </Button>
          <Button
            variant="primary"
            disabled={isUnavailable}
            onClick={() => {
              if (isUnavailable) return
              onClose()
              onRequestFood(donation)
            }}
          >
            Request Food
          </Button>
        </>
      }
    >
      <div className="space-y-5">
        {isUnavailable && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-800 sm:text-sm"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" aria-hidden="true" />
            <span>
              This donation is currently <strong>{effectiveStatus}</strong> and can no longer be requested.
            </span>
          </div>
        )}
        <div className="overflow-hidden rounded-2xl border border-brand-border">
          <img
            src={donation.image}
            alt={donation.alt || donation.foodName}
            className="aspect-16/9 w-full object-cover"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="primary">FREE FOOD DONATION</Badge>
          <Badge variant="neutral">{donation.category}</Badge>
          <Badge variant="success">{donation.dietaryType}</Badge>
          <Badge variant={isUnavailable ? 'danger' : 'warning'}>
            {effectiveStatus}
          </Badge>
        </div>

        <p className="text-sm leading-6 text-brand-muted">
          {donation.description}
        </p>

        <div className="grid gap-3 rounded-2xl border border-brand-border bg-brand-cream/65 p-4 text-xs sm:grid-cols-2 sm:text-sm">
          <div className="flex items-center gap-2">
            <Package className="h-4 w-4 shrink-0 text-brand-primary" aria-hidden="true" />
            <span>
              <strong>Available Quantity:</strong> {donation.availableQuantity}{' '}
              {donation.quantityUnit}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <MapPin className="h-4 w-4 shrink-0 text-brand-primary" aria-hidden="true" />
            <span>
              <strong>Approx. Location:</strong> {donation.approximateLocation} (
              {donation.distanceKm} km demo)
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 shrink-0 text-brand-primary" aria-hidden="true" />
            <span>
              <strong>Pickup Schedule:</strong> {donation.pickupAvailability}
            </span>
          </div>
          <div className="flex items-start gap-2 sm:col-span-2 rounded-xl border border-brand-primary/20 bg-brand-sage/45 px-3 py-2.5">
            <Truck className="mt-0.5 h-4 w-4 shrink-0 text-brand-primary" aria-hidden="true" />
            <span>
              <strong>Transportation Arrangement (Set by Donor):</strong>{' '}
              {donation.transportationPreference}
              <span className="block text-xs text-brand-muted mt-0.5">
                {donation.transportationPreference === 'Donor will deliver'
                  ? 'The donor has offered to deliver this food to the matched receiver.'
                  : donation.transportationPreference === 'Receiver will collect'
                    ? 'Receivers are expected to arrange pickup from the donor’s approximate area.'
                    : 'Transportation will be coordinated between donor and receiver after acceptance.'}
              </span>
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 shrink-0 text-brand-primary" aria-hidden="true" />
            <span>
              <strong>Prepared:</strong> {donation.preparationDate}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 shrink-0 text-brand-primary" aria-hidden="true" />
            <span>
              <strong>Safety Deadline:</strong> {donation.safetyDeadline}
            </span>
          </div>
          <div className="flex items-center gap-2 sm:col-span-2">
            <Building2 className="h-4 w-4 shrink-0 text-brand-primary" aria-hidden="true" />
            <span>
              <strong>Donor:</strong> {donation.donorName} ({donation.donorType})
            </span>
          </div>
        </div>

        <div className="rounded-2xl border border-brand-border bg-white p-4 space-y-2.5 text-sm">
          <p className="flex items-start gap-2 text-brand-text">
            <Utensils className="mt-0.5 h-4 w-4 shrink-0 text-brand-primary" aria-hidden="true" />
            <span>
              <strong>Ingredients:</strong> {donation.ingredients}
            </span>
          </p>
          <p className="flex items-start gap-2 text-brand-text">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-brand-primary" aria-hidden="true" />
            <span>
              <strong>Allergens:</strong> {donation.allergens}
            </span>
          </p>
          <p className="flex items-start gap-2 text-brand-text">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-brand-primary" aria-hidden="true" />
            <span>
              <strong>Storage Conditions:</strong> {donation.storageConditions}
            </span>
          </p>
        </div>
      </div>
    </Modal>
  )
}
