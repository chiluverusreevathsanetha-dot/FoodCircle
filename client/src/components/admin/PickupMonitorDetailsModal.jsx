import {
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  Info,
  Lock,
  MapPin,
  Package,
  Truck,
  User,
} from 'lucide-react'
import { Badge, Button, Modal } from '../common'
import {
  formatApproxLocation,
  formatCategoryLabel,
  formatTransportLabel,
  getPickupStatusMeta,
} from '../../services'
import { formatDateTimeLabel } from '../../utils'

/**
 * Strictly read-only pickup monitoring details modal.
 * Admins cannot impersonate donor or receiver handover confirmations or change donor transport choice.
 */
export default function PickupMonitorDetailsModal({
  pickup,
  isOpen,
  onClose,
}) {
  if (!pickup) return null

  const statusMeta = getPickupStatusMeta(pickup.status)
  const unit = pickup.donation?.unit || 'units'
  const confirmedBoth =
    pickup.handoverConfirmation?.donorConfirmed &&
    pickup.handoverConfirmation?.receiverConfirmed

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Pickup Monitoring Details"
      description="Read-only operational overview. Only the participating donor and receiver confirm handover."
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
            <p className="text-xs font-semibold text-brand-muted">Pickup Event ID</p>
            <p className="text-sm font-bold text-brand-forest break-all sm:text-base">
              {pickup.id}
            </p>
          </div>
          <Badge variant={statusMeta.tone} size="sm" dot>
            {statusMeta.label}
          </Badge>
        </div>

        <div className="flex items-start gap-2.5 rounded-xl border border-brand-primary/25 bg-brand-sage/45 px-3.5 py-2.5 text-xs text-brand-forest">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-brand-primary" aria-hidden="true" />
          <span>
            <strong>Read-Only Monitoring:</strong> Transportation method follows the donor’s setting
            and handover confirmation requires both donor and receiver participation.
          </span>
        </div>

        {/* Donation, Donor & Receiver Cards */}
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2 rounded-2xl border border-brand-border bg-white p-4 text-xs sm:text-sm">
            <p className="flex items-center gap-1.5 font-bold text-brand-forest">
              <Package className="h-4 w-4" aria-hidden="true" />
              <span>Donation &amp; Donor</span>
            </p>
            <p className="font-semibold text-brand-text">
              {pickup.donation?.foodName || 'Food Donation'}
            </p>
            <p className="text-brand-muted">
              Category:{' '}
              <strong className="text-brand-text">
                {formatCategoryLabel(pickup.donation?.category)}
              </strong>{' '}
              · Allocated:{' '}
              <strong className="text-brand-forest">
                {pickup.request?.approvedQuantity ?? pickup.donation?.reservedQuantity ?? 0}{' '}
                {unit}
              </strong>
            </p>
            {pickup.donation?.safetyDeadline && (
              <p className="text-brand-muted">
                Safety Deadline:{' '}
                <strong className="text-brand-text">
                  {formatDateTimeLabel(pickup.donation.safetyDeadline)}
                </strong>
              </p>
            )}
            <p className="text-brand-muted">
              Donor:{' '}
              <strong className="text-brand-text">
                {pickup.donor?.organizationName || pickup.donor?.fullName || 'Donor'}
              </strong>
            </p>
          </div>

          <div className="space-y-2 rounded-2xl border border-brand-border bg-white p-4 text-xs sm:text-sm">
            <p className="flex items-center gap-1.5 font-bold text-brand-forest">
              <Building2 className="h-4 w-4" aria-hidden="true" />
              <span>Receiver Organization</span>
            </p>
            <p className="font-semibold text-brand-text">
              {pickup.receiver?.organizationName ||
                pickup.receiver?.fullName ||
                'Receiver Organization'}
            </p>
            <p className="text-brand-muted">
              Type:{' '}
              <strong className="text-brand-text">
                {pickup.receiver?.organizationType || 'Organization'}
              </strong>
            </p>
            <p className="flex items-center gap-1.5 text-brand-muted">
              <User className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>
                Representative:{' '}
                <strong className="text-brand-text">
                  {pickup.receiver?.fullName || 'Representative'}
                </strong>
              </span>
            </p>
            <p className="text-brand-muted">
              Beneficiaries:{' '}
              <strong className="text-brand-text">
                {pickup.request?.beneficiaryCount ?? '—'}
              </strong>
            </p>
          </div>
        </div>

        {/* Approximate Address & Schedule */}
        <div className="grid gap-4 rounded-2xl border border-brand-border bg-brand-cream/40 p-4 text-xs sm:grid-cols-2 sm:text-sm">
          <div className="space-y-1.5">
            <p className="flex items-center gap-1.5 font-bold text-brand-forest">
              <MapPin className="h-4 w-4" aria-hidden="true" />
              <span>Approximate Pickup Area</span>
            </p>
            <p className="font-semibold text-brand-text">
              {formatApproxLocation(pickup.donation?.pickupAddress)}
            </p>
            <p className="flex items-start gap-1.5 text-[11px] text-brand-muted">
              <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand-primary" aria-hidden="true" />
              <span>
                Exact street coordinates are restricted to authorized handover participants.
              </span>
            </p>
          </div>

          <div className="space-y-1.5">
            <p className="flex items-center gap-1.5 font-bold text-brand-forest">
              <Clock className="h-4 w-4" aria-hidden="true" />
              <span>Schedule &amp; Donor Transportation</span>
            </p>
            <p className="flex items-center gap-1.5 text-brand-text">
              <Calendar className="h-3.5 w-3.5 shrink-0 text-brand-primary" aria-hidden="true" />
              <span>
                Scheduled:{' '}
                <strong>{formatDateTimeLabel(pickup.scheduledPickupTime)}</strong>
              </span>
            </p>
            {pickup.actualPickupTime && (
              <p className="text-brand-muted">
                Actual Pickup:{' '}
                <strong className="text-brand-text">
                  {formatDateTimeLabel(pickup.actualPickupTime)}
                </strong>
              </p>
            )}
            <p className="flex items-center gap-1.5 text-brand-muted">
              <Truck className="h-3.5 w-3.5 shrink-0 text-brand-primary" aria-hidden="true" />
              <span>
                Method:{' '}
                <strong className="text-brand-text">
                  {formatTransportLabel(pickup.transportationMethod)}
                </strong>
              </span>
            </p>
          </div>
        </div>

        {/* Two-Party Handover Confirmation */}
        <div className="space-y-2 rounded-2xl border border-brand-border bg-white p-4 text-xs sm:text-sm">
          <p className="flex items-center gap-1.5 font-bold text-brand-forest">
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            <span>Two-Party Handover Verification</span>
          </p>
          <div className="grid gap-2 sm:grid-cols-3">
            <p className="text-brand-muted">
              Donor Confirmed:{' '}
              <strong className="text-brand-text">
                {pickup.handoverConfirmation?.donorConfirmed ? 'Yes' : 'Pending'}
              </strong>
            </p>
            <p className="text-brand-muted">
              Receiver Confirmed:{' '}
              <strong className="text-brand-text">
                {pickup.handoverConfirmation?.receiverConfirmed ? 'Yes' : 'Pending'}
              </strong>
            </p>
            <p className="text-brand-muted">
              Completed:{' '}
              <strong className="text-brand-text">
                {confirmedBoth && pickup.handoverConfirmation?.confirmedAt
                  ? formatDateTimeLabel(pickup.handoverConfirmation.confirmedAt)
                  : 'Awaiting both parties'}
              </strong>
            </p>
          </div>

          {(pickup.transportNotes || pickup.notes) && (
            <div className="space-y-1 border-t border-brand-border pt-2.5 text-xs text-brand-muted">
              {pickup.transportNotes && (
                <p>
                  <strong className="text-brand-text">Transport Notes:</strong>{' '}
                  {pickup.transportNotes}
                </p>
              )}
              {pickup.notes && (
                <p>
                  <strong className="text-brand-text">Pickup Notes:</strong>{' '}
                  {pickup.notes}
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </Modal>
  )
}
