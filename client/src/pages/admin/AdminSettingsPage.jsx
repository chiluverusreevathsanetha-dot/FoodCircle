import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  CheckCircle2,
  Info,
  KeyRound,
  LogOut,
  Mail,
  Phone,
  ShieldCheck,
  User,
} from 'lucide-react'
import { UserAvatar } from '../../components/admin'
import {
  Badge,
  Button,
  Card,
  LoadingSpinner,
  Modal,
  PageHeading,
} from '../../components/common'
import { useAuth } from '../../context'
import {
  fetchAdminAuditLogs,
  fetchCurrentUser,
  getAuditActionMeta,
  getUserAccountStatusMeta,
  requestPasswordReset,
} from '../../services'
import { formatDateTimeLabel } from '../../utils'

/**
 * FoodCircle Admin Settings page displaying real authenticated administrator account info,
 * real password-reset trigger, real logout, and recent immutable admin audit history.
 */
export default function AdminSettingsPage() {
  const navigate = useNavigate()
  const { user: authUser, logout } = useAuth()

  const [profile, setProfile] = useState(authUser || null)
  const [auditLogs, setAuditLogs] = useState([])
  const [loading, setLoading] = useState(true)

  const [resetLoading, setResetLoading] = useState(false)
  const [statusBanner, setStatusBanner] = useState(null)
  const [logoutModalOpen, setLogoutModalOpen] = useState(false)

  useEffect(() => {
    let active = true
    async function loadSettingsContext() {
      setLoading(true)
      try {
        const [meRes, auditRes] = await Promise.all([
          fetchCurrentUser().catch(() => null),
          fetchAdminAuditLogs({ page: 1, limit: 8 }).catch(() => null),
        ])
        if (!active) return
        if (meRes?.user) {
          setProfile(meRes.user)
        }
        if (Array.isArray(auditRes?.auditLogs)) {
          setAuditLogs(auditRes.auditLogs)
        }
      } finally {
        if (active) setLoading(false)
      }
    }
    loadSettingsContext()
    return () => {
      active = false
    }
  }, [])

  const handleSendPasswordReset = async () => {
    const email = profile?.email
    if (!email) return
    setResetLoading(true)
    setStatusBanner(null)
    try {
      const res = await requestPasswordReset(email)
      setStatusBanner({
        tone: 'success',
        title: 'Password reset link requested',
        message:
          res?.message ||
          `If an active account exists for ${email}, a reset link has been dispatched.`,
      })
    } catch (error) {
      setStatusBanner({
        tone: 'danger',
        title: 'Unable to send reset email',
        message: error?.message || 'Please try again shortly.',
      })
    } finally {
      setResetLoading(false)
    }
  }

  const handleConfirmLogout = () => {
    setLogoutModalOpen(false)
    logout('')
    navigate('/login', { replace: true })
  }

  const accountMeta = getUserAccountStatusMeta(profile?.accountStatus)

  return (
    <div className="space-y-6 pb-10">
      <PageHeading
        eyebrow="Admin Workspace"
        title="Admin Settings"
        subtitle="Authenticated administrator profile, security actions, and recent governance audit trail."
        onBack={() => navigate('/admin/dashboard')}
        backLabel="Back to Admin Overview"
      />

      {statusBanner && (
        <div
          role="status"
          className={`flex items-start justify-between gap-3 rounded-2xl border px-4 py-3.5 text-sm ${
            statusBanner.tone === 'danger'
              ? 'border-red-200 bg-red-50 text-red-900'
              : 'border-brand-primary/35 bg-brand-sage/70 text-brand-forest'
          }`}
        >
          <div className="flex items-start gap-2.5">
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
            <div>
              <p className="font-bold">{statusBanner.title}</p>
              <p className="mt-0.5 text-xs opacity-90 sm:text-sm">
                {statusBanner.message}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setStatusBanner(null)}
            className="text-xs font-semibold underline hover:no-underline cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Backend Coverage Note */}
      <Card className="border-amber-200 bg-brand-yellow/40">
        <div className="flex items-start gap-3 text-xs leading-6 text-brand-forest sm:text-sm">
          <Info className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" aria-hidden="true" />
          <div>
            <p className="font-bold">Profile &amp; Platform Configuration Updates</p>
            <p className="text-brand-muted">
              Your authenticated admin record below is read live from MongoDB. Self-service admin
              profile editing and global platform configuration update endpoints are not yet exposed
              in the backend API, so read-only controls replace local demo-only edits.
            </p>
          </div>
        </div>
      </Card>

      {loading && !profile ? (
        <div className="py-12">
          <LoadingSpinner label="Loading administrator profile..." />
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-2">
          {/* Administrator Profile (Read-Only from /auth/me) */}
          <Card
            title="Administrator Profile"
            subtitle="Verified account identity returned by /api/v1/auth/me"
            headerAction={
              <Badge variant={accountMeta.tone} size="sm" dot>
                {accountMeta.label}
              </Badge>
            }
          >
            <div className="space-y-4">
              <div className="flex items-center gap-4 rounded-2xl border border-brand-border bg-brand-cream/55 p-4">
                <UserAvatar
                  fullName={profile?.fullName || 'Platform Admin'}
                  imageUrl={profile?.profileImage}
                  sizeClass="h-14 w-14 text-base"
                />
                <div className="min-w-0">
                  <p className="truncate text-base font-bold text-brand-text">
                    {profile?.fullName || 'Platform Administrator'}
                  </p>
                  <p className="text-xs capitalize text-brand-muted">
                    Role: <strong>{profile?.role || 'admin'}</strong> ·{' '}
                    {profile?.isEmailVerified ? 'Email Verified' : 'Email Unverified'}
                  </p>
                </div>
              </div>

              <dl className="grid gap-3 text-xs sm:grid-cols-2 sm:text-sm">
                <div className="rounded-xl border border-brand-border bg-white p-3">
                  <dt className="flex items-center gap-1.5 text-brand-muted">
                    <Mail className="h-3.5 w-3.5 text-brand-primary" aria-hidden="true" />
                    Email Address
                  </dt>
                  <dd className="mt-1 truncate font-semibold text-brand-text">
                    {profile?.email || '—'}
                  </dd>
                </div>
                <div className="rounded-xl border border-brand-border bg-white p-3">
                  <dt className="flex items-center gap-1.5 text-brand-muted">
                    <Phone className="h-3.5 w-3.5 text-brand-primary" aria-hidden="true" />
                    Phone Number
                  </dt>
                  <dd className="mt-1 font-semibold text-brand-text">
                    {profile?.phone || 'Not provided'}
                  </dd>
                </div>
                <div className="rounded-xl border border-brand-border bg-white p-3">
                  <dt className="flex items-center gap-1.5 text-brand-muted">
                    <User className="h-3.5 w-3.5 text-brand-primary" aria-hidden="true" />
                    Account ID
                  </dt>
                  <dd className="mt-1 truncate font-mono text-xs text-brand-text">
                    {profile?.id || '—'}
                  </dd>
                </div>
                <div className="rounded-xl border border-brand-border bg-white p-3">
                  <dt className="flex items-center gap-1.5 text-brand-muted">
                    <ShieldCheck className="h-3.5 w-3.5 text-brand-primary" aria-hidden="true" />
                    Created
                  </dt>
                  <dd className="mt-1 font-semibold text-brand-text">
                    {formatDateTimeLabel(profile?.createdAt)}
                  </dd>
                </div>
              </dl>
            </div>
          </Card>

          {/* Security & Session Controls */}
          <Card
            title="Account Security & Session"
            subtitle="Manage password recovery and sign out cleanly across your current session"
          >
            <div className="space-y-4 text-xs sm:text-sm">
              <div className="rounded-2xl border border-brand-border bg-brand-cream/45 p-4 space-y-2">
                <p className="font-bold text-brand-forest">Password Reset Flow</p>
                <p className="text-brand-muted">
                  Send a secure password reset token to{' '}
                  <strong className="text-brand-text">{profile?.email}</strong> using FoodCircle’s
                  email reset service, which automatically revokes older JWT sessions upon reset.
                </p>
                <div className="pt-1 flex flex-wrap gap-2">
                  <Button
                    variant="secondary"
                    size="sm"
                    isLoading={resetLoading}
                    leftIcon={<KeyRound className="h-4 w-4" />}
                    onClick={handleSendPasswordReset}
                  >
                    Send Reset Link to My Email
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => navigate('/forgot-password')}
                  >
                    Open Reset Page
                  </Button>
                </div>
              </div>

              <div className="rounded-2xl border border-red-200 bg-red-50/60 p-4 space-y-2">
                <p className="font-bold text-red-900">Sign Out of Admin Console</p>
                <p className="text-red-800/90">
                  Clear your stored session token from this browser and return to the login screen.
                </p>
                <Button
                  variant="danger"
                  size="sm"
                  leftIcon={<LogOut className="h-4 w-4" />}
                  onClick={() => setLogoutModalOpen(true)}
                >
                  Log Out
                </Button>
              </div>
            </div>
          </Card>
        </div>
      )}

      {/* Recent Admin Audit Log */}
      <Card
        title="Platform Governance Audit Trail"
        subtitle="Immutable record of recent user, organization, and donation moderation actions"
      >
        {auditLogs.length === 0 ? (
          <p className="text-xs text-brand-muted sm:text-sm">
            No admin audit entries recorded yet.
          </p>
        ) : (
          <div className="space-y-2.5">
            {auditLogs.map((entry) => {
              const meta = getAuditActionMeta(entry.actionType)
              return (
                <div
                  key={entry.id}
                  className="flex flex-col gap-1.5 rounded-2xl border border-brand-border bg-brand-cream/40 px-4 py-3 text-xs sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0 space-y-0.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant={meta.tone} size="sm">
                        {meta.label}
                      </Badge>
                      <span className="font-semibold text-brand-text">
                        {entry.targetSummary || entry.targetType}
                      </span>
                    </div>
                    {entry.reason && (
                      <p className="text-brand-muted">{entry.reason}</p>
                    )}
                  </div>
                  <span className="shrink-0 text-[11px] text-brand-muted">
                    {formatDateTimeLabel(entry.createdAt)}
                  </span>
                </div>
              )
            })}
          </div>
        )}
      </Card>

      {/* Logout Confirmation Modal */}
      <Modal
        isOpen={logoutModalOpen}
        onClose={() => setLogoutModalOpen(false)}
        title="Confirm Logout"
        description="Sign out of the FoodCircle administrator workspace?"
        size="sm"
        footer={
          <>
            <Button variant="outline" onClick={() => setLogoutModalOpen(false)}>
              Stay Signed In
            </Button>
            <Button
              variant="danger"
              leftIcon={<LogOut className="h-4 w-4" />}
              onClick={handleConfirmLogout}
            >
              Confirm Logout
            </Button>
          </>
        }
      >
        <p className="text-sm text-brand-muted">
          Your authentication token will be cleared from browser storage immediately.
        </p>
      </Modal>
    </div>
  )
}
