import {
  AlertCircle,
  Calendar,
  Clock,
  MapPin,
  MessageSquare,
  Package,
  Truck,
  Users,
} from 'lucide-react'
import { Badge, Button, Modal } from '../common'
import {
  formatCategoryLabel,
  formatFoodTypeLabel,
  formatPickupWindow,
  formatTransportLabel,
  formatUnitLabel,
  getDonationThumbnail,
  getRequestStatusMeta,
} from '../../services'
import { formatDateTimeLabel } from '../../utils'

function getTransportDescription(pref) {
  if (pref === 'donor_delivery') {
    return 'The donor has arranged delivery to your organization.'
  }
  if (pref === 'receiver_collection') {
    return 'Your organization arranges pickup from the donor’s pickup location.'
  }
  return 'Transportation will be coordinated with the donor.'
}

/**
 * Modal displaying live receiver request details, authorization-aware pickup location,
 * allocated vs requested quantity, and read-only donor transportation arrangement.
 */
export default function ReceiverRequestDetailsModal({
  request,
  isOpen,
  onClose,
  onCancelRequest,
  onViewPickup,
}) {
  if (!request) return null

  const donation = request.donation || {}
  const unitLabel = formatUnitLabel(donation.unit)
  const statusMeta = getRequestStatusMeta(
    request.status,
    request.requestedQuantity,
    request.approvedQuantity,
  )

  const canCancel =
    ['pending', 'approved'].includes(request.status) &&
    !['in_progress', 'picked_up', 'handed_over'].includes(request.pickupStatus)

  const canViewPickup = ['approved', 'completed'].includes(request.status)
  const hasExactPickup = Boolean(
    donation.pickupAddress && !donation.pickupAddressProtected,
  )

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={donation.foodName || 'Food Request Details'}
      description="Live request details, allocation status, and donor coordination schedule."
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
                onCancelRequest(request)
              }}
            >
              Cancel Request
            </Button>
          )}
          {canViewPickup && (
            <Button
              variant="primary"
              onClick={() => {
                onClose()
                onViewPickup(request)
              }}
            >
              Go to Pickup Management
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
          {donation.foodType && (
            <Badge variant="primary">
              {formatFoodTypeLabel(donation.foodType)}
            </Badge>
          )}
        </div>

        {request.status === 'approved' && (
          <div className="flex items-start gap-2.5 rounded-2xl border border-brand-primary/25 bg-brand-sage/45 px-4 py-3 text-xs font-medium text-brand-forest sm:text-sm">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-brand-primary" aria-hidden="true" />
            <span>
              Your request is approved for{' '}
              <strong>
                {request.approvedQuantity} {unitLabel}
              </strong>
              . Exact pickup details are now unlocked below.
            </span>
          </div>
        )}

        <div className="grid gap-3 rounded-2xl border border-brand-border bg-brand-cream/65 p-4 text-xs sm:grid-cols-2 sm:text-sm">
          <div className="flex items-center gap-2">
            <Package className="h-4 w-4 shrink-0 text-brand-primary" aria-hidden="true" />
            <span>
              <strong>Requested Quantity:</strong> {request.requestedQuantity}{' '}
              {unitLabel}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Package className="h-4 w-4 shrink-0 text-brand-primary" aria-hidden="true" />
            <span>
              <strong>Allocated Quantity:</strong>{' '}
              {request.approvedQuantity > 0
                ? `${request.approvedQuantity} ${unitLabel}`
                : 'Not allocated yet'}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4 shrink-0 text-brand-primary" aria-hidden="true" />
            <span>
              <strong>Beneficiaries:</strong> {request.beneficiaryCount} people
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 shrink-0 text-brand-primary" aria-hidden="true" />
            <span>
              <strong>Preferred Pickup:</strong>{' '}
              {formatDateTimeLabel(request.preferredPickupTime)}
            </span>
          </div>
          <div className="flex items-center gap-2 sm:col-span-2">
            <MapPin className="h-4 w-4 shrink-0 text-brand-primary" aria-hidden="true" />
            <span>
              <strong>
                {hasExactPickup ? 'Confirmed Pickup Address:' : 'Approx. Location:'}
              </strong>{' '}
              {hasExactPickup
                ? donation.pickupAddress
                : donation.approximateLocation || 'Approximate area shared after approval'}
            </span>
          </div>
          <div className="flex items-center gap-2 sm:col-span-2">
            <Clock className="h-4 w-4 shrink-0 text-brand-primary" aria-hidden="true" />
            <span>
              <strong>Donor Pickup Window:</strong>{' '}
              {formatPickupWindow(
                donation.pickupStartTime,
                donation.pickupEndTime,
              )}
            </span>
          </div>
          <div className="flex items-center gap-2 sm:col-span-2">
            <Calendar className="h-4 w-4 shrink-0 text-brand-primary" aria-hidden="true" />
            <span>
              <strong>Submitted:</strong>{' '}
              {formatDateTimeLabel(request.createdAt)} ·{' '}
              <strong>Safety Deadline:</strong>{' '}
              {formatDateTimeLabel(donation.safetyDeadline)}
            </span>
          </div>
          <div className="flex items-start gap-2 rounded-xl border border-brand-primary/20 bg-brand-sage/45 px-3 py-2.5 sm:col-span-2">
            <Truck className="mt-0.5 h-4 w-4 shrink-0 text-brand-primary" aria-hidden="true" />
            <span>
              <strong>Transportation Arrangement (Donor Set · Read-Only):</strong>{' '}
              {formatTransportLabel(donation.transportationPreference)}
              <span className="mt-0.5 block text-xs text-brand-muted">
                {getTransportDescription(donation.transportationPreference)}
              </span>
            </span>
          </div>
        </div>

        <div className="space-y-2 rounded-2xl border border-brand-border bg-white p-4 text-sm">
          <p className="flex items-start gap-2 text-brand-muted">
            <MessageSquare className="mt-0.5 h-4 w-4 shrink-0 text-brand-primary" aria-hidden="true" />
            <span>
              <strong className="text-brand-text">Your Message:</strong>{' '}
              {request.message || 'No additional message added.'}
            </span>
          </p>
          {request.pickupNotes && (
            <p className="flex items-start gap-2 border-t border-brand-border/70 pt-2 text-brand-muted">
              <MessageSquare className="mt-0.5 h-4 w-4 shrink-0 text-brand-forest" aria-hidden="true" />
              <span>
                <strong className="text-brand-text">Decision / Pickup Notes:</strong>{' '}
                {request.pickupNotes}
              </span>
            </p>
          )}
        </div>
      </div>
    </Modal>
  )
}
