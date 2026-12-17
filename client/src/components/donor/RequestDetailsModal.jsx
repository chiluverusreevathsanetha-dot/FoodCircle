import { useState } from 'react'
import {
  AlertCircle,
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  MapPin,
  MessageSquare,
  Package,
  Truck,
  Users,
  Utensils,
} from 'lucide-react'
import { Badge, Button, Modal } from '../common'
import {
  formatTransportLabel,
  formatUnitLabel,
  getRequestStatusMeta,
} from '../../services'
import { formatDateTimeLabel } from '../../utils'

/**
 * Modal showing live incoming request details, authorized receiver organization info,
 * and remaining donation availability before donor approval or rejection.
 */
export default function RequestDetailsModal({
  request,
  liveDonation = null,
  isOpen,
  onClose,
  onAccept,
  onReject,
}) {
  const [evaluatedAt] = useState(() => Date.now())

  if (!request) return null

  const donation = liveDonation || request.donation || {}
  const receiver = request.receiver || {}
  const unitLabel = formatUnitLabel(donation.unit)
  const remainingQuantity =
    typeof donation.remainingQuantity === 'number'
      ? donation.remainingQuantity
      : 0

  const statusMeta = getRequestStatusMeta(
    request.status,
    request.requestedQuantity,
    request.approvedQuantity,
  )

  const isPending = request.status === 'pending'
  const deadlineMs = Date.parse(donation.safetyDeadline || '')
  const canApprove =
    isPending &&
    ['available', 'partially_reserved'].includes(donation.status) &&
    remainingQuantity > 0 &&
    Number.isFinite(deadlineMs) &&
    deadlineMs > evaluatedAt

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={receiver.organizationName || 'Receiving Organization'}
      description="Review requested portions against current remaining donation stock."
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
                disabled={!canApprove}
                onClick={() => {
                  onClose()
                  onAccept(request)
                }}
              >
                Approve Allocation
              </Button>
            </>
          )}
        </>
      }
    >
      <div className="space-y-5">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant={statusMeta.badgeVariant} dot>
            {statusMeta.label}
          </Badge>
          {receiver.organizationType && (
            <Badge variant="neutral">{receiver.organizationType}</Badge>
          )}
          {receiver.organizationApprovalStatus === 'approved' &&
            receiver.isEmailVerified && (
              <Badge
                variant="success"
                icon={<CheckCircle2 className="h-3 w-3" />}
              >
                Verified &amp; Approved Org
              </Badge>
            )}
          {request.approvedQuantity > 0 && (
            <Badge variant="primary">
              Allocated: {request.approvedQuantity} {unitLabel}
            </Badge>
          )}
        </div>

        {isPending && !canApprove && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-800 sm:text-sm"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" aria-hidden="true" />
            <span>
              This donation currently has {remainingQuantity} {unitLabel}{' '}
              remaining or is past its window/safety deadline. Approval is blocked.
            </span>
          </div>
        )}

        <div className="grid gap-3 rounded-2xl border border-brand-border bg-brand-cream/65 p-4 text-xs sm:grid-cols-2 sm:text-sm">
          <div className="flex items-center gap-2">
            <Package className="h-4 w-4 shrink-0 text-brand-primary" aria-hidden="true" />
            <span>
              <strong>Donation:</strong> {donation.foodName || 'Food Donation'}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Building2 className="h-4 w-4 shrink-0 text-brand-primary" aria-hidden="true" />
            <span>
              <strong>Remaining Available:</strong> {remainingQuantity}{' '}
              {unitLabel}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Utensils className="h-4 w-4 shrink-0 text-brand-primary" aria-hidden="true" />
            <span>
              <strong>Requested:</strong> {request.requestedQuantity}{' '}
              {unitLabel}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4 shrink-0 text-brand-primary" aria-hidden="true" />
            <span>
              <strong>Beneficiaries:</strong> {request.beneficiaryCount} people
            </span>
          </div>
          <div className="flex items-center gap-2">
            <MapPin className="h-4 w-4 shrink-0 text-brand-primary" aria-hidden="true" />
            <span>
              <strong>Org Area:</strong>{' '}
              {receiver.approximateLocation || 'Verified receiver'}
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
            <Calendar className="h-4 w-4 shrink-0 text-brand-primary" aria-hidden="true" />
            <span>
              <strong>Submitted:</strong>{' '}
              {formatDateTimeLabel(request.createdAt)} ·{' '}
              <strong>Safety Deadline:</strong>{' '}
              {formatDateTimeLabel(donation.safetyDeadline)}
            </span>
          </div>
        </div>

        <div className="space-y-2.5 rounded-2xl border border-brand-border bg-white p-4 text-sm">
          {receiver.organizationDescription && (
            <p className="text-brand-text">
              <strong>Organization Mission:</strong>{' '}
              {receiver.organizationDescription}
            </p>
          )}
          <p className="flex items-start gap-2 text-brand-text">
            <Truck className="mt-0.5 h-4 w-4 shrink-0 text-brand-primary" aria-hidden="true" />
            <span>
              <strong>Your Transportation Setting:</strong>{' '}
              {formatTransportLabel(donation.transportationPreference)}
            </span>
          </p>
          <p className="flex items-start gap-2 text-brand-muted">
            <MessageSquare className="mt-0.5 h-4 w-4 shrink-0 text-brand-primary" aria-hidden="true" />
            <span>
              <strong className="text-brand-text">Receiver Message:</strong>{' '}
              {request.message || 'No additional message provided.'}
            </span>
          </p>
          {request.pickupNotes && (
            <p className="flex items-start gap-2 border-t border-brand-border/70 pt-2 text-brand-muted">
              <MessageSquare className="mt-0.5 h-4 w-4 shrink-0 text-brand-forest" aria-hidden="true" />
              <span>
                <strong className="text-brand-text">Decision Note:</strong>{' '}
                {request.pickupNotes}
              </span>
            </p>
          )}
        </div>
      </div>
    </Modal>
  )
}
