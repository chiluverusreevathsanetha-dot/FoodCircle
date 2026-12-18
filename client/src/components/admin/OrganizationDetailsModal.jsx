import {
  Building2,
  Calendar,
  ExternalLink,
  Info,
  Mail,
  MapPin,
  Phone,
  ShieldAlert,
  ShieldCheck,
  User,
} from 'lucide-react'
import { Badge, Button, Modal } from '../common'
import { getOrgApprovalMeta, getUserAccountStatusMeta } from '../../services'
import { formatDateTimeLabel } from '../../utils'

/**
 * Displays receiver organization registration details with separate Email Verification vs Organization Approval states.
 */
export default function OrganizationDetailsModal({
  organization,
  isOpen,
  onClose,
  onTriggerAction,
}) {
  if (!organization) return null

  const approvalStatus = organization.organizationApprovalStatus || 'not_submitted'
  const accountStatus = organization.accountStatus || 'pending'
  const approvalMeta = getOrgApprovalMeta(approvalStatus)
  const accountMeta = getUserAccountStatusMeta(accountStatus)
  const isSuspended = accountStatus === 'suspended'

  const canApprove =
    !isSuspended && (approvalStatus === 'pending' || approvalStatus === 'rejected')
  const canReject = approvalStatus === 'pending' || approvalStatus === 'approved'

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Organization Review Details"
      description="Email verification is evaluated independently from organization approval."
      size="lg"
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>
          {canApprove && (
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
          {canReject && (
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
          {isSuspended ? (
            <Button
              variant="secondary"
              onClick={() => {
                onClose()
                onTriggerAction?.(organization, 'reactivate')
              }}
            >
              Reactivate Account
            </Button>
          ) : (
            <Button
              variant="outline"
              className="text-red-700 hover:bg-red-50"
              onClick={() => {
                onClose()
                onTriggerAction?.(organization, 'suspend')
              }}
            >
              Suspend Account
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
                {organization.organizationName || organization.fullName}
              </h3>
              <p className="text-xs font-medium text-brand-muted sm:text-sm">
                Organization Type:{' '}
                <strong className="text-brand-text">
                  {organization.organizationType || 'Not submitted'}
                </strong>
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <Badge
              variant={organization.isEmailVerified ? 'primary' : 'warning'}
              size="sm"
            >
              {organization.isEmailVerified ? 'Email Verified' : 'Email Pending'}
            </Badge>
            <Badge variant={approvalMeta.tone} size="sm" dot>
              Org: {approvalMeta.label}
            </Badge>
            <Badge variant={accountMeta.tone} size="sm">
              Account: {accountMeta.label}
            </Badge>
          </div>
        </div>

        {/* Distinct Verification vs Approval Notice */}
        <div className="flex items-start gap-2.5 rounded-xl border border-brand-primary/25 bg-brand-sage/45 px-3.5 py-2.5 text-xs text-brand-forest">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-brand-primary" aria-hidden="true" />
          <span>
            <strong>Approval Policy:</strong> Email verification confirms inbox ownership only.
            Both verified email <em>and</em> manual administrator approval are required before a
            receiver account activates to request food donations.
          </span>
        </div>

        {organization.organizationRejectionReason && (
          <div className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-900">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-red-600" aria-hidden="true" />
            <div>
              <p className="font-bold">Recorded Rejection Reason</p>
              <p className="mt-0.5">{organization.organizationRejectionReason}</p>
            </div>
          </div>
        )}

        {/* Details Grid */}
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2 rounded-2xl border border-brand-border bg-white p-4 text-xs sm:text-sm">
            <p className="font-bold text-brand-forest">Contact &amp; Representative</p>
            <p className="flex items-center gap-2 text-brand-text">
              <User className="h-4 w-4 shrink-0 text-brand-primary" aria-hidden="true" />
              <span>{organization.fullName}</span>
            </p>
            <p className="flex items-center gap-2 text-brand-text">
              <Mail className="h-4 w-4 shrink-0 text-brand-primary" aria-hidden="true" />
              <span className="truncate">{organization.email}</span>
            </p>
            <p className="flex items-center gap-2 text-brand-text">
              <Phone className="h-4 w-4 shrink-0 text-brand-primary" aria-hidden="true" />
              <span>{organization.phone || 'Not provided'}</span>
            </p>
          </div>

          <div className="space-y-2 rounded-2xl border border-brand-border bg-white p-4 text-xs sm:text-sm">
            <p className="font-bold text-brand-forest">Registration &amp; Audit</p>
            <p className="text-brand-muted break-all">
              Account ID: <strong className="text-brand-text">{organization.id}</strong>
            </p>
            <p className="flex items-center gap-1.5 text-brand-muted">
              <Calendar className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>
                Registered:{' '}
                <strong className="text-brand-text">
                  {formatDateTimeLabel(organization.createdAt)}
                </strong>
              </span>
            </p>
            <p className="flex items-center gap-1.5 text-brand-muted">
              <ShieldCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>
                Reviewed:{' '}
                <strong className="text-brand-text">
                  {organization.organizationReviewedAt
                    ? `${formatDateTimeLabel(organization.organizationReviewedAt)}${
                        organization.organizationReviewedBy?.fullName
                          ? ` by ${organization.organizationReviewedBy.fullName}`
                          : ''
                      }`
                    : 'Not reviewed yet'}
                </strong>
              </span>
            </p>
          </div>
        </div>

        {/* Location, Description & Documents */}
        <div className="space-y-3 rounded-2xl border border-brand-border bg-brand-cream/40 p-4 text-xs sm:text-sm">
          <p className="flex items-start gap-2 text-brand-text">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brand-primary" aria-hidden="true" />
            <span>
              <strong className="block text-brand-forest">Address</strong>
              <span className="text-brand-muted">
                {organization.address || 'No organization address provided.'}
              </span>
            </span>
          </p>

          <div className="border-t border-brand-border pt-3">
            <p className="font-bold text-brand-forest">Organization Description</p>
            <p className="mt-1 leading-relaxed text-brand-muted">
              {organization.organizationDescription ||
                'No description submitted by this organization yet.'}
            </p>
          </div>

          {Array.isArray(organization.organizationDocumentUrls) &&
            organization.organizationDocumentUrls.length > 0 && (
              <div className="border-t border-brand-border pt-3">
                <p className="font-bold text-brand-forest">Submitted Verification Links</p>
                <ul className="mt-1.5 space-y-1.5">
                  {organization.organizationDocumentUrls.map((url, idx) => (
                    <li key={`${url}-${idx}`}>
                      <a
                        href={url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-primary underline hover:text-brand-forest break-all"
                      >
                        <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span>{url}</span>
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}
        </div>
      </div>
    </Modal>
  )
}
