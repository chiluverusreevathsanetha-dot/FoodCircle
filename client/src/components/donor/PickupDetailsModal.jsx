import {
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  FileText,
  MapPin,
  Package,
  Truck,
} from 'lucide-react'
import { Badge, Button, Modal } from '../common'
import {
  formatCategoryLabel,
  formatPickupWindow,
  formatTransportLabel,
  formatUnitLabel,
  getDonationThumbnail,
  getPickupStatusMeta,
} from '../../services'
import { formatDateTimeLabel } from '../../utils'

/**
 * Modal showing live donor PickupEvent details, authorized participant organization info,
 * two-party handover confirmation status, and valid lifecycle actions.
 */
export default function PickupDetailsModal({
  pickup,
  isOpen,
  onClose,
  onAction,
}) {
  if (!pickup) return null

  const donation = pickup.donation || {}
  const request = pickup.request || {}
  const receiver = pickup.receiver || {}
  const confirmation = pickup.handoverConfirmation || {}
  const unitLabel = formatUnitLabel(donation.unit)
  const statusMeta = getPickupStatusMeta(pickup.status)

  const isTerminal = ['handed_over', 'cancelled', 'failed'].includes(
    pickup.status,
  )
  const canMarkInProgress = pickup.status === 'scheduled'
  const canMarkPickedUp = ['scheduled', 'in_progress'].includes(pickup.status)
  const canDonorConfirmHandover =
    !isTerminal && !confirmation.donorConfirmed
  const canCancel = ['scheduled', 'in_progress'].includes(pickup.status)

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={donation.foodName || 'Pickup Schedule Details'}
      description="Live pickup schedule, two-party handover progress, and authorized receiver organization info."
      size="lg"
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>
          {canCancel && (
            <Button
              variant="danger"
              onClick={() => {
                onClose()
                onAction(pickup, 'cancel')
              }}
            >
              Cancel Pickup
            </Button>
          )}
          {canMarkInProgress && (
            <Button
              variant="secondary"
              onClick={() => {
                onClose()
                onAction(pickup, 'in_progress')
              }}
            >
              Mark In Progress
            </Button>
          )}
          {canMarkPickedUp && (
            <Button
              variant="secondary"
              onClick={() => {
                onClose()
                onAction(pickup, 'picked_up')
              }}
            >
              Mark Picked Up
            </Button>
          )}
          {canDonorConfirmHandover && (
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
            src={getDonationThumbnail(donation)}
            alt={donation.foodName || 'Food donation'}
            className="aspect-16/9 w-full object-cover"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Badge variant={statusMeta.badgeVariant} dot>
            {statusMeta.label}
          </Badge>
          {donation.category && (
            <Badge variant="neutral">
              {formatCategoryLabel(donation.category)}
            </Badge>
          )}
          <Badge variant="primary">
            Allocated: {request.approvedQuantity ?? donation.quantity} {unitLabel}
          </Badge>
        </div>

        {/* Two-Party Confirmation Status */}
        <div className="space-y-2 rounded-2xl border border-brand-primary/25 bg-brand-sage/45 p-4 text-xs sm:text-sm">
          <p className="font-bold text-brand-forest">
            Two-Party Handover Confirmation
          </p>
          <div className="grid gap-2 sm:grid-cols-2">
            <div className="flex items-center justify-between rounded-xl bg-white px-3 py-2 ring-1 ring-brand-border">
              <span className="font-medium text-brand-text">Donor Confirmation</span>
              <Badge
                variant={confirmation.donorConfirmed ? 'success' : 'warning'}
                size="sm"
              >
                {confirmation.donorConfirmed ? 'Confirmed' : 'Pending'}
              </Badge>
            </div>
            <div className="flex items-center justify-between rounded-xl bg-white px-3 py-2 ring-1 ring-brand-border">
              <span className="font-medium text-brand-text">
                Receiver Confirmation
              </span>
              <Badge
                variant={confirmation.receiverConfirmed ? 'success' : 'warning'}
                size="sm"
              >
                {confirmation.receiverConfirmed ? 'Confirmed' : 'Pending'}
              </Badge>
            </div>
          </div>
          {confirmation.confirmedAt && (
            <p className="inline-flex items-center gap-1.5 text-xs font-medium text-brand-forest">
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>
                Completed on {formatDateTimeLabel(confirmation.confirmedAt)}
              </span>
            </p>
          )}
        </div>

        <div className="grid gap-3 rounded-2xl border border-brand-border bg-brand-cream/65 p-4 text-xs sm:grid-cols-2 sm:text-sm">
          <div className="flex items-center gap-2">
            <Building2 className="h-4 w-4 shrink-0 text-brand-primary" aria-hidden="true" />
            <span>
              <strong>Receiver:</strong>{' '}
              {receiver.organizationName || receiver.fullName || 'Receiving Org'}
              {receiver.organizationType ? ` (${receiver.organizationType})` : ''}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Package className="h-4 w-4 shrink-0 text-brand-primary" aria-hidden="true" />
            <span>
              <strong>Allocated Quantity:</strong>{' '}
              {request.approvedQuantity ?? 0} {unitLabel}
            </span>
          </div>
          <div className="flex items-center gap-2 sm:col-span-2">
            <MapPin className="h-4 w-4 shrink-0 text-brand-primary" aria-hidden="true" />
            <span>
              <strong>Pickup Address:</strong>{' '}
              {donation.pickupAddress || 'Address configured on donation'}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 shrink-0 text-brand-primary" aria-hidden="true" />
            <span>
              <strong>Scheduled Pickup:</strong>{' '}
              {formatDateTimeLabel(pickup.scheduledPickupTime)}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 shrink-0 text-brand-primary" aria-hidden="true" />
            <span>
              <strong>Window:</strong>{' '}
              {formatPickupWindow(
                donation.pickupStartTime,
                donation.pickupEndTime,
              )}
            </span>
          </div>
          {pickup.estimatedArrivalTime && (
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 shrink-0 text-brand-primary" aria-hidden="true" />
              <span>
                <strong>Est. Arrival:</strong>{' '}
                {formatDateTimeLabel(pickup.estimatedArrivalTime)}
              </span>
            </div>
          )}
          {pickup.actualPickupTime && (
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-brand-primary" aria-hidden="true" />
              <span>
                <strong>Actual Pickup Time:</strong>{' '}
                {formatDateTimeLabel(pickup.actualPickupTime)}
              </span>
            </div>
          )}
          <div className="flex items-center gap-2 sm:col-span-2">
            <Truck className="h-4 w-4 shrink-0 text-brand-primary" aria-hidden="true" />
            <span>
              <strong>Transportation Method:</strong>{' '}
              {formatTransportLabel(pickup.transportationMethod)}
            </span>
          </div>
        </div>

        {(pickup.transportNotes || pickup.notes) && (
          <div className="space-y-2 rounded-2xl border border-brand-border bg-white p-4 text-sm">
            {pickup.transportNotes && (
              <p className="flex items-start gap-2 text-brand-text">
                <Truck className="mt-0.5 h-4 w-4 shrink-0 text-brand-primary" aria-hidden="true" />
                <span>
                  <strong>Transport Notes:</strong> {pickup.transportNotes}
                </span>
              </p>
            )}
            {pickup.notes && (
              <p className="flex items-start gap-2 text-brand-text">
                <FileText className="mt-0.5 h-4 w-4 shrink-0 text-brand-primary" aria-hidden="true" />
                <span>
                  <strong>Pickup Notes:</strong> {pickup.notes}
                </span>
              </p>
            )}
          </div>
        )}
      </div>
    </Modal>
  )
}
