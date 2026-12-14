import {
  AlertTriangle,
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  Lock,
  MapPin,
  Package,
  StickyNote,
  Truck,
  User,
} from 'lucide-react'
import { Badge, Button, Modal } from '../common'

const PICKUP_STATUS_BADGE = {
  Scheduled: 'neutral',
  'Ready for Collection': 'primary',
  'In Progress': 'warning',
  Completed: 'success',
  Delayed: 'warning',
  Cancelled: 'neutral',
  Disputed: 'danger',
}

/**
 * Displays comprehensive pickup monitoring details while protecting exact donor street addresses.
 */
export default function PickupMonitorDetailsModal({
  pickup,
  isOpen,
  onClose,
  onAddNote,
}) {
  if (!pickup) return null

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Pickup Details · ${pickup.id}`}
      description="Read-only pickup oversight view. Donor transportation choice and privacy boundaries are preserved."
      size="lg"
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>
          <Button
            variant="secondary"
            leftIcon={<StickyNote className="h-4 w-4" />}
            onClick={() => {
              onClose()
              onAddNote?.(pickup)
            }}
          >
            Add Monitoring Note
          </Button>
        </>
      }
    >
      <div className="space-y-5">
        {/* Top Status Strip */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-brand-border bg-brand-cream/65 p-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-brand-muted">
              Pickup ID
            </p>
            <p className="text-base font-extrabold text-brand-forest">{pickup.id}</p>
          </div>
          <Badge
            variant={PICKUP_STATUS_BADGE[pickup.pickupStatus] || 'neutral'}
            size="sm"
            dot
          >
            {pickup.pickupStatus}
          </Badge>
        </div>

        {/* Delay / Dispute Alert if present */}
        {(pickup.pickupStatus === 'Delayed' ||
          pickup.pickupStatus === 'Disputed' ||
          pickup.delayOrDisputeReason) && (
          <div
            className={`flex items-start gap-2.5 rounded-xl border px-3.5 py-2.5 text-xs sm:text-sm ${
              pickup.pickupStatus === 'Disputed'
                ? 'border-red-200 bg-red-50 text-red-900'
                : 'border-amber-200 bg-amber-50 text-amber-900'
            }`}
          >
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <div>
              <p className="font-bold">
                {pickup.pickupStatus === 'Disputed'
                  ? 'Dispute Reason Reported (Sample)'
                  : pickup.pickupStatus === 'Delayed'
                    ? 'Delay Reason Reported (Sample)'
                    : 'Status Note (Sample)'}
              </p>
              <p className="mt-0.5">{pickup.delayOrDisputeReason}</p>
            </div>
          </div>
        )}

        {/* Donation, Donor & Receiver Cards */}
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2 rounded-2xl border border-brand-border bg-white p-4 text-xs sm:text-sm">
            <p className="flex items-center gap-1.5 font-bold text-brand-forest">
              <Package className="h-4 w-4" aria-hidden="true" />
              <span>Donation &amp; Donor Details</span>
            </p>
            <p className="font-semibold text-brand-text">{pickup.donationName}</p>
            <p className="text-brand-muted">
              Category: <strong className="text-brand-text">{pickup.foodCategory}</strong> · Allocated:{' '}
              <strong className="text-brand-forest">{pickup.allocatedQuantity}</strong>
            </p>
            <p className="text-brand-muted">
              Safety Deadline: <strong className="text-brand-text">{pickup.safetyDeadline}</strong>
            </p>
            <p className="text-brand-muted">
              Donor: <strong className="text-brand-text">{pickup.donorName}</strong> ({pickup.donorType})
            </p>
          </div>

          <div className="space-y-2 rounded-2xl border border-brand-border bg-white p-4 text-xs sm:text-sm">
            <p className="flex items-center gap-1.5 font-bold text-brand-forest">
              <Building2 className="h-4 w-4" aria-hidden="true" />
              <span>Receiver Organization</span>
            </p>
            <p className="font-semibold text-brand-text">{pickup.receiverName}</p>
            <p className="text-brand-muted">
              Organization Type: <strong className="text-brand-text">{pickup.receiverType}</strong>
            </p>
            <p className="flex items-center gap-1.5 text-brand-muted">
              <User className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>
                Contact: <strong className="text-brand-text">{pickup.receiverContact}</strong>
              </span>
            </p>
            <p className="text-brand-muted">
              Handover Status: <strong className="text-brand-text">{pickup.handoverStatus}</strong>
            </p>
          </div>
        </div>

        {/* Location Privacy & Schedule */}
        <div className="grid gap-4 rounded-2xl border border-brand-border bg-brand-cream/40 p-4 text-xs sm:grid-cols-2 sm:text-sm">
          <div className="space-y-1.5">
            <p className="flex items-center gap-1.5 font-bold text-brand-forest">
              <MapPin className="h-4 w-4" aria-hidden="true" />
              <span>Pickup Location (Privacy Protected)</span>
            </p>
            <p className="font-semibold text-brand-text">{pickup.pickupLocationApprox}</p>
            <p className="flex items-start gap-1.5 text-[11px] text-brand-muted">
              <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand-primary" aria-hidden="true" />
              <span>{pickup.protectedAddressReason}</span>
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
                <strong>{pickup.pickupDate}</strong> · {pickup.scheduledTime}
              </span>
            </p>
            <p className="flex items-center gap-1.5 text-brand-muted">
              <Truck className="h-3.5 w-3.5 shrink-0 text-brand-primary" aria-hidden="true" />
              <span>
                Arrangement:{' '}
                <strong className="text-brand-text">{pickup.transportationArrangement}</strong>{' '}
                (Donor setting)
              </span>
            </p>
          </div>
        </div>

        {/* Pickup Confirmation & Handover Details */}
        <div className="space-y-2 rounded-2xl border border-brand-border bg-white p-4 text-xs sm:text-sm">
          <p className="flex items-center gap-1.5 font-bold text-brand-forest">
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            <span>Pickup Confirmation Details (Demo)</span>
          </p>
          <div className="grid gap-2 sm:grid-cols-2">
            <p className="text-brand-muted">
              Donor Ready Confirmation:{' '}
              <strong className="text-brand-text">
                {pickup.confirmationDetails.donorConfirmedReady ? 'Confirmed' : 'Pending'}
              </strong>
            </p>
            <p className="text-brand-muted">
              Donor Timestamp:{' '}
              <strong className="text-brand-text">{pickup.confirmationDetails.donorConfirmedAt}</strong>
            </p>
            <p className="text-brand-muted">
              Receiver Acknowledgement:{' '}
              <strong className="text-brand-text">
                {pickup.confirmationDetails.receiverAcknowledged ? 'Acknowledged' : 'Pending / Unconfirmed'}
              </strong>
            </p>
            <p className="text-brand-muted">
              Handover Timestamp:{' '}
              <strong className="text-brand-text">{pickup.confirmationDetails.handoverCompletedAt}</strong>
            </p>
          </div>
          {!pickup.delayOrDisputeReason && (
            <p className="border-t border-brand-border pt-2 text-xs text-brand-muted">
              Delay / Dispute Reason: <strong className="text-brand-text">None reported</strong>
            </p>
          )}
        </div>

        {/* Admin Notes */}
        <div className="space-y-2 rounded-2xl border border-brand-border bg-brand-sage/25 p-4 text-xs">
          <p className="flex items-center gap-1.5 font-bold text-brand-forest sm:text-sm">
            <StickyNote className="h-4 w-4" aria-hidden="true" />
            <span>Monitoring Notes (Demo State)</span>
          </p>
          {pickup.adminNotes.length === 0 ? (
            <p className="text-brand-muted">No monitoring notes added yet.</p>
          ) : (
            <ul className="space-y-2">
              {pickup.adminNotes.map((note) => (
                <li
                  key={note.id}
                  className="rounded-xl border border-brand-border bg-white px-3 py-2"
                >
                  <div className="flex items-center justify-between gap-2 text-[11px] text-brand-muted">
                    <strong className="text-brand-text">{note.author}</strong>
                    <span>{note.createdAt}</span>
                  </div>
                  <p className="mt-1 text-brand-text">{note.text}</p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </Modal>
  )
}
