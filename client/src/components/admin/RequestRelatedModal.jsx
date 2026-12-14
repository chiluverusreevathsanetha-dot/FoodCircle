import { Building2, Info, Package, Scale, ShieldCheck, Truck } from 'lucide-react'
import { Badge, Button, Modal } from '../common'

/**
 * Focused read-only snapshot modal for View Donation, View Receiver Organization, or View Allocation Details.
 */
export default function RequestRelatedModal({
  request,
  viewMode,
  isOpen,
  onClose,
}) {
  if (!request || !viewMode) return null

  const titles = {
    donation: `Donation Snapshot · ${request.donation.id}`,
    organization: `Receiver Organization · ${request.receiverOrg.name}`,
    allocation: `Allocation Details · ${request.id}`,
  }

  const descriptions = {
    donation: 'Read-only monitoring snapshot. Admins do not reserve or request food.',
    organization:
      'Verification and organization approval remain distinct administrative signals.',
    allocation:
      'Displays donor allocation decisions, including single or multi-receiver splits.',
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={titles[viewMode] || 'Details'}
      description={descriptions[viewMode] || ''}
      size="md"
      footer={
        <Button variant="outline" onClick={onClose}>
          Close
        </Button>
      }
    >
      {viewMode === 'donation' && (
        <div className="space-y-4 text-xs sm:text-sm">
          <div className="flex items-start justify-between gap-3 rounded-2xl border border-brand-border bg-brand-cream/60 p-4">
            <div className="flex items-start gap-3">
              <Package className="mt-0.5 h-5 w-5 shrink-0 text-brand-primary" aria-hidden="true" />
              <div>
                <h3 className="font-bold text-brand-text">{request.donation.title}</h3>
                <p className="text-brand-muted">
                  Donor: {request.donation.donorName}
                </p>
              </div>
            </div>
            <Badge variant="primary" size="sm">
              {request.donation.status}
            </Badge>
          </div>

          <div className="grid gap-3 rounded-2xl border border-brand-border bg-white p-4 sm:grid-cols-2">
            <p className="text-brand-muted">
              Category: <strong className="text-brand-text">{request.donation.category}</strong>
            </p>
            <p className="text-brand-muted">
              Total Quantity: <strong className="text-brand-text">{request.donation.totalQuantity}</strong>
            </p>
            <p className="text-brand-muted">
              Remaining: <strong className="text-brand-text">{request.donation.remainingQuantity}</strong>
            </p>
            <p className="text-brand-muted">
              Pickup Window: <strong className="text-brand-text">{request.donation.pickupWindow}</strong>
            </p>
            <p className="text-brand-muted sm:col-span-2">
              Location: <strong className="text-brand-text">{request.donation.location}</strong>
            </p>
            <p className="flex items-center gap-1.5 text-brand-muted sm:col-span-2">
              <Truck className="h-4 w-4 shrink-0 text-brand-primary" aria-hidden="true" />
              <span>
                Transportation:{' '}
                <strong className="text-brand-text">
                  {request.donation.transportationPreference}
                </strong>
              </span>
            </p>
          </div>
        </div>
      )}

      {viewMode === 'organization' && (
        <div className="space-y-4 text-xs sm:text-sm">
          <div className="flex items-start justify-between gap-3 rounded-2xl border border-brand-border bg-brand-cream/60 p-4">
            <div className="flex items-start gap-3">
              <Building2 className="mt-0.5 h-5 w-5 shrink-0 text-brand-primary" aria-hidden="true" />
              <div>
                <h3 className="font-bold text-brand-text">{request.receiverOrg.name}</h3>
                <p className="text-brand-muted">{request.receiverOrg.type}</p>
              </div>
            </div>
            <Badge
              variant={
                request.receiverOrg.approvalStatus === 'Approved'
                  ? 'success'
                  : request.receiverOrg.approvalStatus === 'Suspended'
                    ? 'danger'
                    : 'warning'
              }
              size="sm"
              dot
            >
              {request.receiverOrg.approvalStatus}
            </Badge>
          </div>

          <div className="space-y-2 rounded-2xl border border-brand-border bg-white p-4">
            <p className="text-brand-muted">
              Contact Person:{' '}
              <strong className="text-brand-text">{request.receiverOrg.contactPerson}</strong>
            </p>
            <p className="text-brand-muted">
              Approximate Location:{' '}
              <strong className="text-brand-text">{request.receiverOrg.location}</strong>
            </p>
            <p className="text-brand-muted">
              Beneficiary Capacity:{' '}
              <strong className="text-brand-text">{request.receiverOrg.beneficiaryCapacity}</strong>
            </p>
            <p className="flex items-center gap-1.5 text-brand-muted">
              <ShieldCheck className="h-4 w-4 shrink-0 text-brand-primary" aria-hidden="true" />
              <span>
                Email Verification:{' '}
                <strong className="text-brand-text">
                  {request.receiverOrg.emailVerified ? 'Verified (Demo)' : 'Pending (Demo)'}
                </strong>
              </span>
            </p>
          </div>
        </div>
      )}

      {viewMode === 'allocation' && (
        <div className="space-y-4 text-xs sm:text-sm">
          <div className="flex items-start gap-2.5 rounded-xl border border-brand-primary/25 bg-brand-sage/45 px-3.5 py-2.5 text-xs text-brand-forest">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-brand-primary" aria-hidden="true" />
            <span>
              Donors control whether to allocate a listing to one receiver or divide quantities
              across multiple organizations. Administrators monitor allocation fairness without
              overriding donor decisions.
            </span>
          </div>

          <div className="space-y-2.5 rounded-2xl border border-brand-border bg-white p-4">
            <p className="flex items-center gap-1.5 font-bold text-brand-forest">
              <Scale className="h-4 w-4" aria-hidden="true" />
              <span>Quantity Breakdown (Sample)</span>
            </p>
            <p className="text-brand-muted">
              Requested by Receiver:{' '}
              <strong className="text-brand-text">{request.requestedQuantity}</strong>
            </p>
            <p className="text-brand-muted">
              Donor Allocated:{' '}
              <strong className="text-brand-forest">{request.allocatedQuantity}</strong>
            </p>

            <ul className="space-y-1.5 border-t border-brand-border pt-3 text-xs text-brand-muted">
              {request.splitBreakdown.map((line, idx) => (
                <li key={idx} className="rounded-lg bg-brand-cream/55 px-3 py-2 text-brand-text">
                  {line}
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </Modal>
  )
}
