import {
  Building2,
  Calendar,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  User,
} from 'lucide-react'
import { Badge, Button, Modal } from '../common'
import UserAvatar from './UserAvatar.jsx'

/**
 * Displays complete profile, organization, contact, and status details for a sample user.
 */
export default function UserDetailsModal({
  user,
  isOpen,
  onClose,
  onEdit,
  onToggleStatus,
}) {
  if (!user) return null

  const isSuspended = user.accountStatus === 'Suspended'

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="User Details (Demo Preview)"
      description="Inspect sample profile, organization, contact details, and account status."
      size="md"
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>
          <Button
            variant="secondary"
            onClick={() => {
              onClose()
              onEdit?.(user)
            }}
          >
            Edit Information
          </Button>
          <Button
            variant={isSuspended ? 'primary' : 'danger'}
            onClick={() => {
              onClose()
              onToggleStatus?.(user)
            }}
          >
            {isSuspended ? 'Reactivate Account' : 'Suspend Account'}
          </Button>
        </>
      }
    >
      <div className="space-y-5">
        {/* Header Profile Card */}
        <div className="flex flex-col gap-3 rounded-2xl border border-brand-border bg-brand-cream/60 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3.5">
            <UserAvatar
              fullName={user.fullName}
              imageUrl={user.profileImage}
              avatarBg={user.avatarBg}
              sizeClass="h-14 w-14 text-base"
            />
            <div>
              <h3 className="text-base font-bold text-brand-text">
                {user.fullName}
              </h3>
              <p className="text-xs text-brand-muted">
                {user.accountType} · {user.categoryRole || 'Community Member'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <Badge
              variant={user.accountType === 'Donor' ? 'primary' : 'neutral'}
              size="sm"
            >
              {user.accountType}
            </Badge>
            <Badge variant={isSuspended ? 'danger' : 'success'} size="sm" dot>
              {user.accountStatus}
            </Badge>
          </div>
        </div>

        {/* Basic & Organization Info */}
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2 rounded-2xl border border-brand-border bg-white p-4 text-xs sm:text-sm">
            <p className="flex items-center gap-1.5 font-bold text-brand-forest">
              <User className="h-4 w-4" aria-hidden="true" />
              <span>Basic Profile</span>
            </p>
            <p className="text-brand-muted">
              Account ID: <strong className="text-brand-text">{user.id}</strong>
            </p>
            <p className="flex items-center gap-1.5 text-brand-muted">
              <Calendar className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>
                Registered:{' '}
                <strong className="text-brand-text">{user.registrationDate}</strong>
              </span>
            </p>
            <p className="flex items-center gap-1.5 text-brand-muted">
              <ShieldCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>
                Email Verification:{' '}
                <strong className="text-brand-text">
                  {user.emailVerified ? 'Verified (Demo)' : 'Pending (Demo)'}
                </strong>
              </span>
            </p>
          </div>

          <div className="space-y-2 rounded-2xl border border-brand-border bg-white p-4 text-xs sm:text-sm">
            <p className="flex items-center gap-1.5 font-bold text-brand-forest">
              <Building2 className="h-4 w-4" aria-hidden="true" />
              <span>Organization Details</span>
            </p>
            <p className="text-brand-muted">
              Organization:{' '}
              <strong className="text-brand-text">
                {user.organizationName || 'Not applicable (Individual)'}
              </strong>
            </p>
            <p className="text-brand-muted">
              Category:{' '}
              <strong className="text-brand-text">
                {user.categoryRole || 'General'}
              </strong>
            </p>
            <p className="flex items-center gap-1.5 text-brand-muted">
              <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{user.location}</span>
            </p>
          </div>
        </div>

        {/* Contact Information */}
        <div className="space-y-2 rounded-2xl border border-brand-border bg-brand-sage/35 p-4 text-xs sm:text-sm">
          <p className="font-bold text-brand-forest">Contact Information (Sample)</p>
          <div className="grid gap-2 sm:grid-cols-2">
            <p className="flex items-center gap-2 text-brand-text">
              <Mail className="h-4 w-4 shrink-0 text-brand-primary" aria-hidden="true" />
              <span className="truncate">{user.email}</span>
            </p>
            <p className="flex items-center gap-2 text-brand-text">
              <Phone className="h-4 w-4 shrink-0 text-brand-primary" aria-hidden="true" />
              <span>{user.phone}</span>
            </p>
          </div>
        </div>
      </div>
    </Modal>
  )
}
