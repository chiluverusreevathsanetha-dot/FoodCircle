import {
  Building2,
  Calendar,
  Clock,
  Info,
  MessageSquareText,
  Package,
  Users,
} from 'lucide-react'
import { Badge, Button, Modal } from '../common'
import {
  formatCategoryLabel,
  getPickupStatusMeta,
  getRequestStatusMeta,
} from '../../services'
import { formatDateTimeLabel } from '../../utils'

/**
 * Strictly read-only monitoring details modal for a food request.
 * Preserves donor allocation authority and prevents admin request/reservation overrides.
 */
export default function RequestMonitorDetailsModal({
  request,
  isOpen,
  onClose,
}) {
  if (!request) return null

  const statusMeta = getRequestStatusMeta(request.status)
  const pickupMeta = getPickupStatusMeta(request.pickupStatus)
  const unit = request.donation?.unit || 'units'

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Request Monitoring Details"
      description="Read-only platform visibility. Only donors approve or allocate quantities; admins cannot reserve food."
      size="lg"
      footer={
        <Button variant="outline" onClick={onClose}>
          Close
        </Button>
      }
    >
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-brand-border bg-brand-cream/65 p-4">
          <div>
            <p className="text-xs font-semibold text-brand-muted">Request ID</p>
            <p className="text-sm font-bold text-brand-forest break-all sm:text-base">
              {request.id}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant={statusMeta.tone} size="sm" dot>
              {statusMeta.label}
            </Badge>
            <Badge variant={pickupMeta.tone} size="sm">
              Pickup: {pickupMeta.label}
            </Badge>
          </div>
        </div>

        <div className="flex items-start gap-2.5 rounded-xl border border-brand-primary/25 bg-brand-sage/45 px-3.5 py-2.5 text-xs text-brand-forest">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-brand-primary" aria-hidden="true" />
          <span>
            <strong>Read-Only Governance:</strong> Administrators oversee request flow and donor
            allocation fairness but cannot request food, approve requests, or alter reservations.
          </span>
        </div>

        {/* Donation & Receiver Summary */}
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2 rounded-2xl border border-brand-border bg-white p-4 text-xs sm:text-sm">
            <p className="flex items-center gap-1.5 font-bold text-brand-forest">
              <Package className="h-4 w-4" aria-hidden="true" />
              <span>Donation Information</span>
            </p>
            <p className="font-semibold text-brand-text">
              {request.donation?.foodName || 'Food Donation'}
            </p>
            <p className="text-brand-muted">
              Donor:{' '}
              <strong className="text-brand-text">
                {request.donation?.donor?.organizationName ||
                  request.donation?.donor?.fullName ||
                  'Donor'}
              </strong>
            </p>
            <p className="text-brand-muted">
              Category:{' '}
              <strong className="text-brand-text">
                {formatCategoryLabel(request.donation?.category)}
              </strong>{' '}
              · Status:{' '}
              <strong className="text-brand-text">
                {request.donation?.status || 'Unknown'}
              </strong>
            </p>
            {request.donation?.safetyDeadline && (
              <p className="text-brand-muted">
                Safety Deadline:{' '}
                <strong className="text-brand-text">
                  {formatDateTimeLabel(request.donation.safetyDeadline)}
                </strong>
              </p>
            )}
          </div>

          <div className="space-y-2 rounded-2xl border border-brand-border bg-white p-4 text-xs sm:text-sm">
            <p className="flex items-center gap-1.5 font-bold text-brand-forest">
              <Building2 className="h-4 w-4" aria-hidden="true" />
              <span>Receiver Organization</span>
            </p>
            <p className="font-semibold text-brand-text">
              {request.receiver?.organizationName ||
                request.receiver?.fullName ||
                'Receiver'}
            </p>
            <p className="text-brand-muted">
              Type:{' '}
              <strong className="text-brand-text">
                {request.receiver?.organizationType || 'Not specified'}
              </strong>{' '}
              · Approval:{' '}
              <strong className="text-brand-text">
                {request.receiver?.organizationApprovalStatus || 'Unknown'}
              </strong>
            </p>
            <p className="text-brand-muted">
              Contact:{' '}
              <strong className="text-brand-text">
                {request.receiver?.fullName || 'Authorized Representative'}
              </strong>
            </p>
          </div>
        </div>

        {/* Request Metrics */}
        <div className="grid gap-3 rounded-2xl border border-brand-border bg-brand-cream/40 p-4 text-xs sm:grid-cols-3 sm:text-sm">
          <div>
            <p className="text-brand-muted">Requested / Approved</p>
            <p className="mt-0.5 font-bold text-brand-text tabular-nums">
              {request.requestedQuantity} {unit}{' '}
              <span className="font-normal text-brand-muted">
                (Approved: {request.approvedQuantity ?? 0} {unit})
              </span>
            </p>
          </div>
          <div>
            <p className="flex items-center gap-1 text-brand-muted">
              <Users className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Beneficiary Count</span>
            </p>
            <p className="mt-0.5 font-bold text-brand-text tabular-nums">
              {request.beneficiaryCount} beneficiaries
            </p>
          </div>
          <div>
            <p className="flex items-center gap-1 text-brand-muted">
              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Preferred Pickup Time</span>
            </p>
            <p className="mt-0.5 font-bold text-brand-text">
              {formatDateTimeLabel(request.preferredPickupTime)}
            </p>
            <p className="flex items-center gap-1 text-[11px] text-brand-muted">
              <Calendar className="h-3 w-3" aria-hidden="true" />
              <span>Submitted: {formatDateTimeLabel(request.createdAt)}</span>
            </p>
          </div>
        </div>

        <div className="rounded-2xl border border-brand-border bg-white p-4 text-xs sm:text-sm">
          <p className="flex items-center gap-1.5 font-bold text-brand-forest">
            <MessageSquareText className="h-4 w-4" aria-hidden="true" />
            <span>Receiver Message to Donor</span>
          </p>
          <p className="mt-1 text-brand-muted">
            {request.message || 'No optional message was included with this request.'}
          </p>
          {request.pickupNotes && (
            <p className="mt-2 border-t border-brand-border pt-2 text-brand-muted">
              <strong className="text-brand-text">Pickup Notes:</strong>{' '}
              {request.pickupNotes}
            </p>
          )}
        </div>
      </div>
    </Modal>
  )
}
