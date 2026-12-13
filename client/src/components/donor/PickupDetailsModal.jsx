import {
  Building2,
  Calendar,
  FileText,
  Mail,
  MapPin,
  Package,
  Phone,
  Truck,
  User,
} from 'lucide-react'
import { Badge, Button, Modal } from '../common'
import { PICKUP_STATUS_VARIANT } from '../../data/donorPickupsData.js'

/**
 * Modal showing full pickup coordination details and clearly marked demo contact placeholders.
 */
export default function PickupDetailsModal({
  pickup,
  isOpen,
  onClose,
  onAction,
}) {
  if (!pickup) return null

  const isCompleted = pickup.status === 'Completed'
  const isCancelled = pickup.status === 'Cancelled'

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={pickup.donationName}
      description="Accepted request pickup details (demo data — no live backend connected)."
      size="lg"
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>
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
          {pickup.status === 'Confirmed' && (
            <Button
              variant="secondary"
              onClick={() => {
                onClose()
                onAction(pickup, 'mark-ready')
              }}
            >
              Mark Ready for Pickup
            </Button>
          )}
          {!isCompleted &&
            !isCancelled &&
            (pickup.status === 'Ready for Pickup' ||
              pickup.status === 'In Progress') && (
              <Button
                variant="primary"
                onClick={() => {
                  onClose()
                  onAction(pickup, 'handover')
                }}
              >
                Confirm Handover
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
          <Badge variant={PICKUP_STATUS_VARIANT[pickup.status] || 'neutral'} dot>
            {pickup.status}
          </Badge>
          <Badge variant="neutral">{pickup.category}</Badge>
          <Badge variant="primary">Accepted Request</Badge>
        </div>

        <div className="grid gap-3 rounded-2xl border border-brand-border bg-brand-cream/65 p-4 text-xs sm:grid-cols-2 sm:text-sm">
          <div className="flex items-center gap-2">
            <Building2 className="h-4 w-4 shrink-0 text-brand-primary" aria-hidden="true" />
            <span>
              <strong>Receiver:</strong> {pickup.receiverName} ({pickup.receiverType})
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Package className="h-4 w-4 shrink-0 text-brand-primary" aria-hidden="true" />
            <span>
              <strong>Allocated:</strong> {pickup.allocatedQuantity}{' '}
              {pickup.quantityUnit}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <MapPin className="h-4 w-4 shrink-0 text-brand-primary" aria-hidden="true" />
            <span>
              <strong>Location:</strong> {pickup.pickupLocation}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 shrink-0 text-brand-primary" aria-hidden="true" />
            <span>
              <strong>Schedule:</strong> {pickup.pickupSchedule}
            </span>
          </div>
          <div className="flex items-center gap-2 sm:col-span-2">
            <Truck className="h-4 w-4 shrink-0 text-brand-primary" aria-hidden="true" />
            <span>
              <strong>Transportation:</strong>{' '}
              {pickup.transportationResponsibility}
            </span>
          </div>
        </div>

        <div className="rounded-2xl border border-brand-border bg-white p-4 space-y-2 text-sm">
          <p className="flex items-start gap-2 text-brand-text">
            <FileText className="mt-0.5 h-4 w-4 shrink-0 text-brand-primary" aria-hidden="true" />
            <span>
              <strong>Handover Instructions:</strong>{' '}
              {pickup.handoverInstructions}
            </span>
          </p>
        </div>

        <div className="rounded-2xl border border-brand-forest/15 bg-brand-yellow/45 p-4 space-y-2 text-xs sm:text-sm">
          <div className="flex items-center justify-between gap-2">
            <span className="font-bold text-brand-forest">
              Contact Details (Demo Placeholders)
            </span>
            <Badge variant="warning" size="sm">
              Placeholder Only
            </Badge>
          </div>
          <p className="flex items-center gap-2 text-brand-text">
            <User className="h-4 w-4 shrink-0 text-brand-primary" aria-hidden="true" />
            <span>{pickup.contactPlaceholder?.coordinator}</span>
          </p>
          <p className="flex items-center gap-2 text-brand-text">
            <Phone className="h-4 w-4 shrink-0 text-brand-primary" aria-hidden="true" />
            <span>{pickup.contactPlaceholder?.phone}</span>
          </p>
          <p className="flex items-center gap-2 text-brand-text">
            <Mail className="h-4 w-4 shrink-0 text-brand-primary" aria-hidden="true" />
            <span>{pickup.contactPlaceholder?.email}</span>
          </p>
        </div>
      </div>
    </Modal>
  )
}
