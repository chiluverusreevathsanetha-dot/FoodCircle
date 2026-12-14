import { Calendar, Clock, MapPin, Package, ShieldCheck, Truck } from 'lucide-react'
import { Badge, Button, Modal } from '../common'
import { STATUS_BADGE_VARIANT } from '../../data/donorDonationsData.js'

function formatCreatedDate(iso) {
  if (!iso) return 'Unknown'
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return iso
  return date.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

/**
 * Modal displaying full details for a single donor food donation.
 */
export default function DonationDetailsModal({
  donation,
  isOpen,
  onClose,
  onEdit,
  onManageRequests,
}) {
  if (!donation) return null

  const isEditable =
    donation.status === 'Available' ||
    donation.status === 'Partially Reserved' ||
    donation.status === 'Fully Reserved'

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={donation.foodName}
      description="Demo donation record preview (no live backend connected)."
      size="lg"
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>
          {isEditable && (
            <Button
              variant="secondary"
              onClick={() => {
                onClose()
                onEdit(donation)
              }}
            >
              Edit Donation
            </Button>
          )}
          <Button
            variant="primary"
            onClick={() => {
              onClose()
              onManageRequests(donation)
            }}
          >
            Manage Requests
          </Button>
        </>
      }
    >
      <div className="space-y-5">
        <div className="overflow-hidden rounded-2xl border border-brand-border">
          <img
            src={donation.image}
            alt={donation.alt || donation.foodName}
            className="aspect-16/9 w-full object-cover"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Badge variant={STATUS_BADGE_VARIANT[donation.status] || 'neutral'} dot>
            {donation.status}
          </Badge>
          <Badge variant="neutral">{donation.category}</Badge>
          <Badge variant="primary">FREE FOOD DONATION</Badge>
          {donation.dietaryType && (
            <Badge variant="info">{donation.dietaryType}</Badge>
          )}
        </div>

        <p className="text-sm leading-6 text-brand-muted">
          {donation.description}
        </p>

        <div className="grid gap-3 rounded-2xl border border-brand-border bg-brand-cream/65 p-4 text-xs sm:grid-cols-2 sm:text-sm">
          <div className="flex items-center gap-2">
            <Package className="h-4 w-4 shrink-0 text-brand-primary" aria-hidden="true" />
            <span>
              <strong>Availability:</strong> {donation.availableQuantity} /{' '}
              {donation.totalQuantity} {donation.quantityUnit}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <MapPin className="h-4 w-4 shrink-0 text-brand-primary" aria-hidden="true" />
            <span>
              <strong>Location:</strong> {donation.pickupLocation}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 shrink-0 text-brand-primary" aria-hidden="true" />
            <span>
              <strong>Pickup Window:</strong> {donation.pickupTime}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 shrink-0 text-brand-primary" aria-hidden="true" />
            <span>
              <strong>Created:</strong> {formatCreatedDate(donation.createdAt)}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 shrink-0 text-brand-primary" aria-hidden="true" />
            <span>
              <strong>Storage:</strong> {donation.storageConditions}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Truck className="h-4 w-4 shrink-0 text-brand-primary" aria-hidden="true" />
            <span>
              <strong>Transport:</strong> {donation.transportationPreference}
            </span>
          </div>
        </div>
      </div>
    </Modal>
  )
}
