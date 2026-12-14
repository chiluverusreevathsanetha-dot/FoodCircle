import {
  Building2,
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
  CANCELLABLE_REQUEST_STATUSES,
  PICKUP_ELIGIBLE_REQUEST_STATUSES,
  RECEIVER_REQUEST_STATUS_VARIANT,
} from '../../data/receiverRequestsData.js'

function formatSubmittedDate(iso) {
  if (!iso) return 'Unknown'
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return iso
  return date.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  })
}

/**
 * Modal displaying complete receiver request details and read-only donor transportation arrangement.
 */
export default function ReceiverRequestDetailsModal({
  request,
  isOpen,
  onClose,
  onCancelRequest,
  onViewPickup,
}) {
  if (!request) return null

  const canCancel = CANCELLABLE_REQUEST_STATUSES.has(request.status)
  const canViewPickup = PICKUP_ELIGIBLE_REQUEST_STATUSES.has(request.status)

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={request.donationName}
      description="Demo request details — no real reservation is created in this frontend preview."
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
              View Pickup Details
            </Button>
          )}
        </>
      }
    >
      <div className="space-y-5">
        <div className="overflow-hidden rounded-2xl border border-brand-border">
          <img
            src={request.image}
            alt={request.alt || request.donationName}
            className="aspect-16/9 w-full object-cover"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Badge
            variant={RECEIVER_REQUEST_STATUS_VARIANT[request.status] || 'neutral'}
            dot
          >
            {request.status}
          </Badge>
          <Badge variant="neutral">{request.category}</Badge>
          <Badge variant="primary">FREE FOOD DONATION</Badge>
        </div>

        <p className="text-sm leading-6 text-brand-muted">
          {request.description}
        </p>

        <div className="grid gap-3 rounded-2xl border border-brand-border bg-brand-cream/65 p-4 text-xs sm:grid-cols-2 sm:text-sm">
          <div className="flex items-center gap-2">
            <Building2 className="h-4 w-4 shrink-0 text-brand-primary" aria-hidden="true" />
            <span>
              <strong>Donor:</strong> {request.donorName} ({request.donorType})
            </span>
          </div>
          <div className="flex items-center gap-2">
            <MapPin className="h-4 w-4 shrink-0 text-brand-primary" aria-hidden="true" />
            <span>
              <strong>Approx. Location:</strong> {request.approximateLocation}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Package className="h-4 w-4 shrink-0 text-brand-primary" aria-hidden="true" />
            <span>
              <strong>Requested:</strong> {request.requestedQuantity}{' '}
              {request.quantityUnit}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Package className="h-4 w-4 shrink-0 text-brand-primary" aria-hidden="true" />
            <span>
              <strong>Allocated:</strong>{' '}
              {request.allocatedQuantity !== null
                ? `${request.allocatedQuantity} ${request.quantityUnit}`
                : 'Not allocated yet'}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4 shrink-0 text-brand-primary" aria-hidden="true" />
            <span>
              <strong>Beneficiaries:</strong> {request.beneficiaries} people
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 shrink-0 text-brand-primary" aria-hidden="true" />
            <span>
              <strong>Pickup Schedule:</strong> {request.preferredPickupTime}
            </span>
          </div>
          <div className="flex items-center gap-2 sm:col-span-2">
            <Calendar className="h-4 w-4 shrink-0 text-brand-primary" aria-hidden="true" />
            <span>
              <strong>Submitted:</strong> {formatSubmittedDate(request.submittedAt)}
            </span>
          </div>
          <div className="flex items-start gap-2 sm:col-span-2 rounded-xl border border-brand-primary/20 bg-brand-sage/45 px-3 py-2.5">
            <Truck className="mt-0.5 h-4 w-4 shrink-0 text-brand-primary" aria-hidden="true" />
            <span>
              <strong>Transportation Arrangement (Set by Donor):</strong>{' '}
              {request.transportationArrangement}
              <span className="mt-0.5 block text-xs text-brand-muted">
                {request.transportationArrangement === 'Donor will deliver'
                  ? 'The donor has arranged delivery to your organization.'
                  : request.transportationArrangement === 'Receiver will collect'
                    ? 'Your organization arranges pickup from the donor’s approximate area.'
                    : 'Transportation will be coordinated with the donor.'}
              </span>
            </span>
          </div>
        </div>

        <div className="rounded-2xl border border-brand-border bg-white p-4 text-sm">
          <p className="flex items-start gap-2 text-brand-muted">
            <MessageSquare className="mt-0.5 h-4 w-4 shrink-0 text-brand-primary" aria-hidden="true" />
            <span>
              <strong className="text-brand-text">Additional Message:</strong>{' '}
              {request.additionalMessage || 'No additional message added.'}
            </span>
          </p>
        </div>
      </div>
    </Modal>
  )
}
