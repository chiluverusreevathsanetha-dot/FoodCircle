import {
  Building2,
  Calendar,
  Info,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  User,
  Users,
} from 'lucide-react'
import { Badge, Button, Modal } from '../common'

const ACCOUNT_STATUS_BADGE = {
  Approved: 'success',
  'Pending Review': 'warning',
  Suspended: 'danger',
  Rejected: 'danger',
}

/**
 * Displays complete organization profile, beneficiary capacity, and separate verification/approval status.
 */
export default function OrganizationDetailsModal({
  organization,
  isOpen,
  onClose,
  onTriggerAction,
}) {
  if (!organization) return null

  const status = organization.accountStatus
  const badgeVariant = ACCOUNT_STATUS_BADGE[status] || 'neutral'

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Organization Details (Demo Preview)"
      description="Review registration details separately from email verification before taking action."
      size="lg"
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>
          {(status === 'Pending Review' || status === 'Rejected') && (
            <Button
              variant="primary"
              onClick={() => {
                onClose()
                onTriggerAction?.(organization, 'approve')
              }}
            >
              Approve Organization
            </Button>
          )}
          {status === 'Pending Review' && (
            <Button
              variant="danger"
              onClick={() => {
                onClose()
                onTriggerAction?.(organization, 'reject')
              }}
            >
              Reject Application
            </Button>
          )}
          {status === 'Approved' && (
            <Button
              variant="danger"
              onClick={() => {
                onClose()
                onTriggerAction?.(organization, 'suspend')
              }}
            >
              Suspend Organization
            </Button>
          )}
          {status === 'Suspended' && (
            <Button
              variant="primary"
              onClick={() => {
                onClose()
                onTriggerAction?.(organization, 'reactivate')
              }}
            >
              Reactivate Organization
            </Button>
          )}
        </>
      }
    >
      <div className="space-y-5">
        {/* Header Summary */}
        <div className="flex flex-col gap-3 rounded-2xl border border-brand-border bg-brand-cream/65 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-brand-primary text-white shadow-xs">
              <Building2 className="h-6 w-6" aria-hidden="true" />
            </span>
            <div>
              <h3 className="text-base font-bold text-brand-text sm:text-lg">
                {organization.organizationName}
              </h3>
              <p className="text-xs font-medium text-brand-muted sm:text-sm">
                Organization Type: <strong className="text-brand-text">{organization.organizationType}</strong>
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <Badge
              variant={organization.emailVerified ? 'primary' : 'warning'}
              size="sm"
            >
              {organization.emailVerified
                ? 'Email Verified (Demo)'
                : 'Email Pending (Demo)'}
            </Badge>
            <Badge variant={badgeVariant} size="sm" dot>
              {status}
            </Badge>
          </div>
        </div>

        {/* Distinct Verification vs Approval Notice */}
        <div className="flex items-start gap-2.5 rounded-xl border border-brand-primary/25 bg-brand-sage/45 px-3.5 py-2.5 text-xs text-brand-forest">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-brand-primary" aria-hidden="true" />
          <span>
            <strong>Review Policy:</strong> Email verification only confirms inbox ownership.
            Administrator review and manual approval remain required before an organization is
            marked Approved.
          </span>
        </div>

        {/* Details Grid */}
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2 rounded-2xl border border-brand-border bg-white p-4 text-xs sm:text-sm">
            <p className="font-bold text-brand-forest">Contact &amp; Leadership</p>
            <p className="flex items-center gap-2 text-brand-text">
              <User className="h-4 w-4 shrink-0 text-brand-primary" aria-hidden="true" />
              <span>{organization.contactPerson}</span>
            </p>
            <p className="flex items-center gap-2 text-brand-text">
              <Mail className="h-4 w-4 shrink-0 text-brand-primary" aria-hidden="true" />
              <span className="truncate">{organization.email}</span>
            </p>
            <p className="flex items-center gap-2 text-brand-text">
              <Phone className="h-4 w-4 shrink-0 text-brand-primary" aria-hidden="true" />
              <span>{organization.phone}</span>
            </p>
          </div>

          <div className="space-y-2 rounded-2xl border border-brand-border bg-white p-4 text-xs sm:text-sm">
            <p className="font-bold text-brand-forest">Registration &amp; Status</p>
            <p className="text-brand-muted">
              Registration ID:{' '}
              <strong className="text-brand-text">{organization.id}</strong>
            </p>
            <p className="flex items-center gap-1.5 text-brand-muted">
              <Calendar className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>
                Registered:{' '}
                <strong className="text-brand-text">{organization.registrationDate}</strong>
              </span>
            </p>
            <p className="flex items-center gap-1.5 text-brand-muted">
              <ShieldCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>
                Email Verification:{' '}
                <strong className="text-brand-text">
                  {organization.emailVerified ? 'Verified (Demo)' : 'Pending (Demo)'}
                </strong>
              </span>
            </p>
            <p className="text-brand-muted">
              Account Status: <strong className="text-brand-text">{status}</strong>
            </p>
          </div>
        </div>

        {/* Location, Capacity & Description */}
        <div className="space-y-3 rounded-2xl border border-brand-border bg-brand-cream/40 p-4 text-xs sm:text-sm">
          <div className="grid gap-3 sm:grid-cols-2">
            <p className="flex items-start gap-2 text-brand-text">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brand-primary" aria-hidden="true" />
              <span>
                <strong className="block text-brand-forest">Address &amp; Location</strong>
                <span className="text-brand-muted">{organization.address}</span>
              </span>
            </p>
            <p className="flex items-start gap-2 text-brand-text">
              <Users className="mt-0.5 h-4 w-4 shrink-0 text-brand-primary" aria-hidden="true" />
              <span>
                <strong className="block text-brand-forest">Beneficiary Capacity</strong>
                <span className="text-brand-muted">
                  {organization.beneficiaryCapacity}
                </span>
              </span>
            </p>
          </div>

          <div className="border-t border-brand-border pt-3">
            <p className="font-bold text-brand-forest">Organization Description</p>
            <p className="mt-1 leading-relaxed text-brand-muted">
              {organization.description}
            </p>
          </div>
        </div>
      </div>
    </Modal>
  )
}
