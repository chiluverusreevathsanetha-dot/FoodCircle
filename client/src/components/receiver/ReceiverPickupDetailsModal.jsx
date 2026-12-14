import {
  AlertTriangle,
  Building2,
  Calendar,
  FileText,
  MapPin,
  Package,
  Truck,
} from 'lucide-react'
import { Badge, Button, Modal } from '../common'
import { RECEIVER_PICKUP_STATUS_VARIANT } from '../../data/receiverPickupsData.js'

/**
 * Modal displaying receiver pickup details and read-only donor transportation arrangement.
 */
export default function ReceiverPickupDetailsModal({
  pickup,
  isOpen,
  onClose,
  onAction,
}) {
  if (!pickup) return null

  const isCompleted = pickup.status === 'Completed'
  const isCancelled = pickup.status === 'Cancelled'
  const canConfirmCollection =
    !isCompleted &&
    !isCancelled &&
    (pickup.status === 'Confirmed' ||
      pickup.status === 'Ready for Pickup' ||
      pickup.status === 'In Progress')

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={pickup.donationName}
      description="Demo pickup details — donor's transportation arrangement is read-only."
      size="lg"
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>
          {!isCompleted && !isCancelled && (
            <Button
              variant="outline"
              onClick={() => {
                onClose()
                onAction(pickup, 'report-issue')
              }}
              className="border-red-200 text-red-700 hover:bg-red-50"
            >
              Report a Pickup Issue
            </Button>
          )}
          {pickup.status === 'Scheduled' && (
            <Button
              variant="secondary"
              onClick={() => {
                onClose()
                onAction(pickup, 'confirm-schedule')
              }}
            >
              Confirm Pickup Schedule
            </Button>
          )}
          {pickup.status === 'Ready for Pickup' && (
            <Button
              variant="secondary"
              onClick={() => {
                onClose()
                onAction(pickup, 'acknowledge-ready')
              }}
            >
              Acknowledge Ready for Pickup
            </Button>
          )}
          {canConfirmCollection && (
            <Button
              variant="primary"
              onClick={() => {
                onClose()
                onAction(pickup, 'confirm-collection')
              }}
            >
              Confirm Collection
            </Button>
          )}
        </>
      }
    >
      <div className="space-y-5">
        <div className="overflow-hidden rounded-2xl border border-brand-border">
          <img
            src={pickup.image}
            alt={pickup.alt || pickup.donationName}
            className="aspect-16/9 w-full object-cover"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Badge
            variant={RECEIVER_PICKUP_STATUS_VARIANT[pickup.status] || 'neutral'}
            dot
          >
            {pickup.status}
          </Badge>
          <Badge variant="neutral">{pickup.category}</Badge>
          <Badge variant="primary">Accepted &amp; Allocated</Badge>
        </div>

        <p className="text-sm leading-6 text-brand-muted">
          {pickup.description}
        </p>

        <div className="grid gap-3 rounded-2xl border border-brand-border bg-brand-cream/65 p-4 text-xs sm:grid-cols-2 sm:text-sm">
          <div className="flex items-center gap-2">
            <Building2 className="h-4 w-4 shrink-0 text-brand-primary" aria-hidden="true" />
            <span>
              <strong>Donor:</strong> {pickup.donorName} ({pickup.donorType})
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Package className="h-4 w-4 shrink-0 text-brand-primary" aria-hidden="true" />
            <span>
              <strong>Allocated Quantity:</strong> {pickup.allocatedQuantity}{' '}
              {pickup.quantityUnit}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <MapPin className="h-4 w-4 shrink-0 text-brand-primary" aria-hidden="true" />
            <span>
              <strong>Approx. Location:</strong> {pickup.pickupLocation}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 shrink-0 text-brand-primary" aria-hidden="true" />
            <span>
              <strong>Pickup Schedule:</strong> {pickup.pickupSchedule}
            </span>
          </div>
          <div className="flex items-start gap-2 sm:col-span-2 rounded-xl border border-brand-primary/20 bg-brand-sage/45 px-3 py-2.5">
            <Truck className="mt-0.5 h-4 w-4 shrink-0 text-brand-primary" aria-hidden="true" />
            <span>
              <strong>Transportation Arrangement (Selected by Donor):</strong>{' '}
              {pickup.transportationArrangement}
              <span className="mt-0.5 block text-xs text-brand-muted">
                Read-only — transportation arrangement is set by the donor.
              </span>
            </span>
          </div>
        </div>

        <div className="rounded-2xl border border-brand-border bg-white p-4 text-sm">
          <p className="flex items-start gap-2 text-brand-text">
            <FileText className="mt-0.5 h-4 w-4 shrink-0 text-brand-primary" aria-hidden="true" />
            <span>
              <strong>Handover Instructions:</strong>{' '}
              {pickup.handoverInstructions}
            </span>
          </p>
        </div>

        {isCancelled && (
          <div
            role="alert"
            className="flex items-center gap-2 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-800"
          >
            <AlertTriangle className="h-4 w-4 shrink-0 text-red-600" aria-hidden="true" />
            <span>
              This pickup was cancelled and cannot be marked as completed.
            </span>
          </div>
        )}
      </div>
    </Modal>
  )
}
