import {
  Building2,
  Calendar,
  Clock,
  Flag,
  History,
  MessageSquareText,
  Package,
  StickyNote,
  Truck,
  Users,
} from 'lucide-react'
import { Badge, Button, Modal } from '../common'

const REQUEST_STATUS_BADGE = {
  Pending: 'warning',
  Approved: 'success',
  'Partially Allocated': 'primary',
  Rejected: 'danger',
  Cancelled: 'neutral',
  Completed: 'success',
  Expired: 'danger',
}

/**
 * Displays complete monitoring details for a sample food request including allocation history and admin notes.
 */
export default function RequestMonitorDetailsModal({
  request,
  isOpen,
  onClose,
  onOpenNote,
  onToggleFlag,
}) {
  if (!request) return null

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Request Details · ${request.id}`}
      description="Read-only monitoring view preserving donor allocation control."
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
              onOpenNote?.(request)
            }}
          >
            Add Admin Note
          </Button>
          <Button
            variant={request.flagged ? 'outline' : 'danger'}
            leftIcon={<Flag className="h-4 w-4" />}
            onClick={() => {
              onClose()
              onToggleFlag?.(request)
            }}
          >
            {request.flagged ? 'Clear Flag' : 'Flag Request'}
          </Button>
        </>
      }
    >
      <div className="space-y-5">
        {/* Top Status Strip */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-brand-border bg-brand-cream/65 p-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-brand-muted">
              Request ID
            </p>
            <p className="text-base font-extrabold text-brand-forest">{request.id}</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {request.flagged && (
              <Badge variant="danger" size="sm" icon={<Flag className="h-3 w-3" />}>
                Flagged for Review
              </Badge>
            )}
            <Badge
              variant={REQUEST_STATUS_BADGE[request.requestStatus] || 'neutral'}
              size="sm"
              dot
            >
              {request.requestStatus}
            </Badge>
          </div>
        </div>

        {request.flagged && request.flagReason && (
          <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-900">
            <Flag className="mt-0.5 h-4 w-4 shrink-0 text-red-600" aria-hidden="true" />
            <span>
              <strong>Flag Reason (Demo):</strong> {request.flagReason}
            </span>
          </div>
        )}

        {/* Donation & Receiver Summary */}
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2 rounded-2xl border border-brand-border bg-white p-4 text-xs sm:text-sm">
            <p className="flex items-center gap-1.5 font-bold text-brand-forest">
              <Package className="h-4 w-4" aria-hidden="true" />
              <span>Donation Information</span>
            </p>
            <p className="font-semibold text-brand-text">{request.donation.title}</p>
            <p className="text-brand-muted">
              Donor: <strong className="text-brand-text">{request.donation.donorName}</strong>
            </p>
            <p className="text-brand-muted">
              Category: <strong className="text-brand-text">{request.donation.category}</strong> · Total:{' '}
              <strong className="text-brand-text">{request.donation.totalQuantity}</strong>
            </p>
            <p className="flex items-center gap-1.5 text-brand-muted">
              <Truck className="h-3.5 w-3.5 shrink-0 text-brand-primary" aria-hidden="true" />
              <span>{request.donation.transportationPreference} (Donor setting)</span>
            </p>
          </div>

          <div className="space-y-2 rounded-2xl border border-brand-border bg-white p-4 text-xs sm:text-sm">
            <p className="flex items-center gap-1.5 font-bold text-brand-forest">
              <Building2 className="h-4 w-4" aria-hidden="true" />
              <span>Receiver Organization</span>
            </p>
            <p className="font-semibold text-brand-text">{request.receiverOrg.name}</p>
            <p className="text-brand-muted">
              Type: <strong className="text-brand-text">{request.receiverOrg.type}</strong> · Approval:{' '}
              <strong className="text-brand-text">{request.receiverOrg.approvalStatus}</strong>
            </p>
            <p className="text-brand-muted">
              Contact: <strong className="text-brand-text">{request.receiverOrg.contactPerson}</strong>
            </p>
            <p className="text-brand-muted">{request.receiverOrg.location}</p>
          </div>
        </div>

        {/* Request Metrics & Optional Message */}
        <div className="grid gap-3 rounded-2xl border border-brand-border bg-brand-cream/40 p-4 text-xs sm:grid-cols-3 sm:text-sm">
          <div>
            <p className="text-brand-muted">Requested / Allocated</p>
            <p className="mt-0.5 font-bold text-brand-text">
              {request.requestedQuantity}{' '}
              <span className="font-normal text-brand-muted">
                (Allocated: {request.allocatedQuantity})
              </span>
            </p>
          </div>
          <div>
            <p className="flex items-center gap-1 text-brand-muted">
              <Users className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Beneficiary Count</span>
            </p>
            <p className="mt-0.5 font-bold text-brand-text">
              {request.beneficiaryCount} beneficiaries
            </p>
          </div>
          <div>
            <p className="flex items-center gap-1 text-brand-muted">
              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Preferred Pickup Time</span>
            </p>
            <p className="mt-0.5 font-bold text-brand-text">
              {request.preferredPickupTime}
            </p>
            <p className="flex items-center gap-1 text-[11px] text-brand-muted">
              <Calendar className="h-3 w-3" aria-hidden="true" />
              <span>Submitted: {request.requestDate}</span>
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
        </div>

        {/* Allocation History */}
        <div className="space-y-2.5 rounded-2xl border border-brand-border bg-white p-4">
          <p className="flex items-center gap-1.5 text-xs font-bold text-brand-forest sm:text-sm">
            <History className="h-4 w-4" aria-hidden="true" />
            <span>Allocation History (Donor-Controlled)</span>
          </p>
          <ul className="space-y-2 text-xs">
            {request.allocationHistory.map((item, index) => (
              <li
                key={index}
                className="rounded-xl border border-brand-border bg-brand-cream/40 px-3 py-2"
              >
                <span className="block font-semibold text-brand-forest">
                  {item.timestamp}
                </span>
                <span className="mt-0.5 block text-brand-muted">{item.summary}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Admin Notes */}
        <div className="space-y-2.5 rounded-2xl border border-brand-border bg-brand-sage/25 p-4">
          <p className="flex items-center gap-1.5 text-xs font-bold text-brand-forest sm:text-sm">
            <StickyNote className="h-4 w-4" aria-hidden="true" />
            <span>Admin Notes (Demo State)</span>
          </p>
          {request.adminNotes.length === 0 ? (
            <p className="text-xs text-brand-muted">
              No administrative notes recorded yet for this request.
            </p>
          ) : (
            <ul className="space-y-2 text-xs">
              {request.adminNotes.map((note) => (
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
