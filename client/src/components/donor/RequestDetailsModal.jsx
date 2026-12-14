import {
  AlertCircle,
  Building2,
  Calendar,
  Clock,
  MapPin,
  MessageSquare,
  Package,
  ShieldAlert,
  Truck,
  Users,
  Utensils,
} from 'lucide-react'
import { Badge, Button, Modal } from '../common'
import { REQUEST_STATUS_VARIANT } from '../../data/donorRequestsData.js'

function formatSubmittedAt(iso) {
  if (!iso) return 'Unknown'
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return iso
  return date.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  })
}

/**
 * Modal showing full incoming request details, dietary notes, and demo allocation availability.
 */
export default function RequestDetailsModal({
  request,
  remainingQuantity = 0,
  isOpen,
  onClose,
  onAccept,
  onReject,
}) {
  if (!request) return null

  const isPending = request.status === 'Pending'
  const hasStock = remainingQuantity > 0

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={request.organizationName}
      description="Demo request details — no real reservation is created in this frontend preview."
      size="lg"
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>
          {isPending && (
            <>
              <Button
                variant="danger"
                onClick={() => {
                  onClose()
                  onReject(request)
                }}
              >
                Reject Request
              </Button>
              <Button
                variant="primary"
                disabled={!hasStock}
                onClick={() => {
                  onClose()
                  onAccept(request)
                }}
              >
                Accept Request
              </Button>
            </>
          )}
        </>
      }
    >
      <div className="space-y-5">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant={REQUEST_STATUS_VARIANT[request.status] || 'neutral'} dot>
            {request.status}
          </Badge>
          <Badge variant="neutral">{request.organizationType}</Badge>
          {request.allocatedQuantity !== null && (
            <Badge variant="success">
              Allocated: {request.allocatedQuantity} {request.quantityUnit}
            </Badge>
          )}
        </div>

        {isPending && !hasStock && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-800 sm:text-sm"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" aria-hidden="true" />
            <span>
              Insufficient remaining quantity ({remainingQuantity} {request.quantityUnit} left) on &ldquo;{request.donationName}&rdquo;.
            </span>
          </div>
        )}

        <div className="grid gap-3 rounded-2xl border border-brand-border bg-brand-cream/65 p-4 text-xs sm:grid-cols-2 sm:text-sm">
          <div className="flex items-center gap-2">
            <Package className="h-4 w-4 shrink-0 text-brand-primary" aria-hidden="true" />
            <span>
              <strong>Donation:</strong> {request.donationName}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Building2 className="h-4 w-4 shrink-0 text-brand-primary" aria-hidden="true" />
            <span>
              <strong>Remaining Available:</strong> {remainingQuantity}{' '}
              {request.quantityUnit}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Utensils className="h-4 w-4 shrink-0 text-brand-primary" aria-hidden="true" />
            <span>
              <strong>Requested:</strong> {request.requestedQuantity}{' '}
              {request.quantityUnit}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4 shrink-0 text-brand-primary" aria-hidden="true" />
            <span>
              <strong>Beneficiaries:</strong> {request.beneficiaries} people
            </span>
          </div>
          <div className="flex items-center gap-2">
            <MapPin className="h-4 w-4 shrink-0 text-brand-primary" aria-hidden="true" />
            <span>
              <strong>Location:</strong> {request.organizationLocation}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 shrink-0 text-brand-primary" aria-hidden="true" />
            <span>
              <strong>Pickup Time:</strong> {request.requestedPickupTime}
            </span>
          </div>
          <div className="flex items-center gap-2 sm:col-span-2">
            <Calendar className="h-4 w-4 shrink-0 text-brand-primary" aria-hidden="true" />
            <span>
              <strong>Submitted:</strong> {formatSubmittedAt(request.submittedAt)}
            </span>
          </div>
        </div>

        <div className="space-y-3 text-sm">
          <div className="rounded-2xl border border-brand-border bg-white p-4 space-y-2.5">
            <p className="flex items-start gap-2 text-brand-text">
              <Utensils className="mt-0.5 h-4 w-4 shrink-0 text-brand-primary" aria-hidden="true" />
              <span>
                <strong>Food Requirements:</strong> {request.foodRequirements}
              </span>
            </p>
            <p className="flex items-start gap-2 text-brand-text">
              <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-brand-primary" aria-hidden="true" />
              <span>
                <strong>Dietary Restrictions:</strong> {request.dietaryRestrictions}
              </span>
            </p>
            <p className="flex items-start gap-2 text-brand-text">
              <Truck className="mt-0.5 h-4 w-4 shrink-0 text-brand-primary" aria-hidden="true" />
              <span>
                <strong>Donor Transportation Arrangement:</strong>{' '}
                {request.transportationPreference}
              </span>
            </p>
            <p className="flex items-start gap-2 text-brand-muted">
              <MessageSquare className="mt-0.5 h-4 w-4 shrink-0 text-brand-primary" aria-hidden="true" />
              <span>
                <strong className="text-brand-text">Additional Message:</strong>{' '}
                {request.additionalMessage || 'No additional message provided.'}
              </span>
            </p>
          </div>
        </div>
      </div>
    </Modal>
  )
}
