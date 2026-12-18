import {
  Activity,
  Building2,
  Calendar,
  Mail,
  MapPin,
  Phone,
  ShieldAlert,
  ShieldCheck,
  Star,
  User,
} from 'lucide-react'
import { Badge, Button, LoadingSpinner, Modal } from '../common'
import { getOrgApprovalMeta, getUserAccountStatusMeta } from '../../services'
import { formatDateTimeLabel } from '../../utils'
import UserAvatar from './UserAvatar.jsx'

/**
 * Displays complete safe user profile, organization info, verification state, and backend activity summary.
 */
export default function UserDetailsModal({
  user,
  activitySummary = null,
  isLoadingDetails = false,
  currentAdminId = '',
  isOpen,
  onClose,
  onToggleStatus,
}) {
  if (!user) return null

  const isSelf = Boolean(currentAdminId && String(user.id) === String(currentAdminId))
  const isSuspended = user.accountStatus === 'suspended'
  const statusMeta = getUserAccountStatusMeta(user.accountStatus)
  const approvalMeta = getOrgApprovalMeta(user.organizationApprovalStatus)

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="User Details"
      description="Inspect verified profile, organization status, and activity summary without exposing credentials."
      size="lg"
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>
          {!isSelf && (
            <Button
              variant={isSuspended ? 'primary' : 'danger'}
              onClick={() => {
                onClose()
                onToggleStatus?.(user)
              }}
            >
              {isSuspended ? 'Reactivate Account' : 'Suspend Account'}
            </Button>
          )}
        </>
      }
    >
      <div className="space-y-5">
        {isSelf && (
          <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-brand-yellow/45 px-3.5 py-2.5 text-xs text-brand-forest">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
            <span>
              This is your own active administrator account. Self-suspension and role escalation are
              blocked by platform security rules.
            </span>
          </div>
        )}

        {/* Header Profile Card */}
        <div className="flex flex-col gap-3 rounded-2xl border border-brand-border bg-brand-cream/60 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3.5">
            <UserAvatar
              fullName={user.fullName}
              imageUrl={user.profileImage}
              sizeClass="h-14 w-14 text-base"
            />
            <div className="min-w-0">
              <h3 className="truncate text-base font-bold text-brand-text">
                {user.fullName}
              </h3>
              <p className="text-xs capitalize text-brand-muted">
                {user.role} Account
                {user.organizationName ? ` · ${user.organizationName}` : ''}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <Badge
              variant={user.role === 'donor' ? 'primary' : user.role === 'admin' ? 'warning' : 'neutral'}
              size="sm"
              className="capitalize"
            >
              {user.role}
            </Badge>
            <Badge variant={statusMeta.tone} size="sm" dot>
              {statusMeta.label}
            </Badge>
          </div>
        </div>

        {/* Basic & Organization Info */}
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2 rounded-2xl border border-brand-border bg-white p-4 text-xs sm:text-sm">
            <p className="flex items-center gap-1.5 font-bold text-brand-forest">
              <User className="h-4 w-4" aria-hidden="true" />
              <span>Account Profile</span>
            </p>
            <p className="text-brand-muted break-all">
              Account ID: <strong className="text-brand-text">{user.id}</strong>
            </p>
            <p className="flex items-center gap-1.5 text-brand-muted">
              <Calendar className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>
                Registered:{' '}
                <strong className="text-brand-text">
                  {formatDateTimeLabel(user.createdAt)}
                </strong>
              </span>
            </p>
            <p className="flex items-center gap-1.5 text-brand-muted">
              <ShieldCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>
                Email Verification:{' '}
                <strong className="text-brand-text">
                  {user.isEmailVerified ? 'Verified' : 'Unverified'}
                </strong>
              </span>
            </p>
          </div>

          <div className="space-y-2 rounded-2xl border border-brand-border bg-white p-4 text-xs sm:text-sm">
            <p className="flex items-center gap-1.5 font-bold text-brand-forest">
              <Building2 className="h-4 w-4" aria-hidden="true" />
              <span>Organization &amp; Location</span>
            </p>
            <p className="text-brand-muted">
              Organization:{' '}
              <strong className="text-brand-text">
                {user.organizationName || 'Not provided'}
              </strong>
            </p>
            <p className="text-brand-muted">
              Type:{' '}
              <strong className="text-brand-text">
                {user.organizationType || 'Not specified'}
              </strong>
            </p>
            {user.role === 'receiver' && (
              <p className="text-brand-muted">
                Org Approval:{' '}
                <Badge variant={approvalMeta.tone} size="sm">
                  {approvalMeta.label}
                </Badge>
              </p>
            )}
            <p className="flex items-start gap-1.5 text-brand-muted">
              <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{user.address || 'No address saved'}</span>
            </p>
          </div>
        </div>

        {/* Contact Information */}
        <div className="space-y-2 rounded-2xl border border-brand-border bg-brand-sage/35 p-4 text-xs sm:text-sm">
          <p className="font-bold text-brand-forest">Contact Information</p>
          <div className="grid gap-2 sm:grid-cols-2">
            <p className="flex items-center gap-2 text-brand-text">
              <Mail className="h-4 w-4 shrink-0 text-brand-primary" aria-hidden="true" />
              <span className="truncate">{user.email}</span>
            </p>
            <p className="flex items-center gap-2 text-brand-text">
              <Phone className="h-4 w-4 shrink-0 text-brand-primary" aria-hidden="true" />
              <span>{user.phone || 'No phone provided'}</span>
            </p>
          </div>
        </div>

        {/* Live Platform Activity Summary */}
        <div className="space-y-2.5 rounded-2xl border border-brand-border bg-white p-4 text-xs sm:text-sm">
          <p className="flex items-center gap-1.5 font-bold text-brand-forest">
            <Activity className="h-4 w-4" aria-hidden="true" />
            <span>Platform Activity Summary</span>
          </p>
          {isLoadingDetails ? (
            <LoadingSpinner label="Loading user activity metrics..." />
          ) : activitySummary ? (
            <div className="grid gap-2.5 sm:grid-cols-3">
              {user.role === 'donor' && (
                <>
                  <div className="rounded-xl bg-brand-cream/55 p-2.5">
                    <span className="text-brand-muted">Donations Created</span>
                    <p className="font-bold text-brand-forest tabular-nums">
                      {activitySummary.donationsCreated ?? 0}
                    </p>
                  </div>
                  <div className="rounded-xl bg-brand-cream/55 p-2.5">
                    <span className="text-brand-muted">Donations Completed</span>
                    <p className="font-bold text-brand-forest tabular-nums">
                      {activitySummary.donationsCompleted ?? 0}
                    </p>
                  </div>
                </>
              )}
              {user.role === 'receiver' && (
                <>
                  <div className="rounded-xl bg-brand-cream/55 p-2.5">
                    <span className="text-brand-muted">Requests Submitted</span>
                    <p className="font-bold text-brand-forest tabular-nums">
                      {activitySummary.requestsSubmitted ?? 0}
                    </p>
                  </div>
                  <div className="rounded-xl bg-brand-cream/55 p-2.5">
                    <span className="text-brand-muted">Requests Completed</span>
                    <p className="font-bold text-brand-forest tabular-nums">
                      {activitySummary.requestsCompleted ?? 0}
                    </p>
                  </div>
                </>
              )}
              <div className="rounded-xl bg-brand-cream/55 p-2.5">
                <span className="text-brand-muted">Pickups Participated</span>
                <p className="font-bold text-brand-forest tabular-nums">
                  {activitySummary.pickupsParticipated ?? 0}
                </p>
              </div>
              <div className="rounded-xl bg-brand-cream/55 p-2.5">
                <span className="flex items-center gap-1 text-brand-muted">
                  <Star className="h-3 w-3 text-amber-500" aria-hidden="true" />
                  Rating
                </span>
                <p className="font-bold text-brand-forest tabular-nums">
                  {activitySummary.ratingSummary?.totalReviews > 0
                    ? `${activitySummary.ratingSummary.averageRating} (${activitySummary.ratingSummary.totalReviews})`
                    : 'No reviews yet'}
                </p>
              </div>
              <div className="rounded-xl bg-brand-cream/55 p-2.5">
                <span className="text-brand-muted">Admin Audit Events</span>
                <p className="font-bold text-brand-forest tabular-nums">
                  {activitySummary.auditRecordsCount ?? 0}
                </p>
              </div>
            </div>
          ) : (
            <p className="text-brand-muted">Activity metrics unavailable.</p>
          )}
        </div>
      </div>
    </Modal>
  )
}
