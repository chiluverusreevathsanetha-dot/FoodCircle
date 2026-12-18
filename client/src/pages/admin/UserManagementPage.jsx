import { useCallback, useEffect, useMemo, useState } from 'react'
import { useNavigate, useOutletContext } from 'react-router-dom'
import {
  AlertTriangle,
  Building2,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Eye,
  HandHeart,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  ShieldOff,
  Users,
} from 'lucide-react'
import {
  AdminSummaryCard,
  UserAvatar,
  UserDetailsModal,
  UserStatusActionModal,
} from '../../components/admin'
import {
  Badge,
  Button,
  Card,
  EmptyState,
  Input,
  LoadingSpinner,
  PageHeading,
  Select,
} from '../../components/common'
import { useAuth } from '../../context'
import {
  fetchAdminAnalyticsOverview,
  fetchAdminUserDetails,
  fetchAdminUsers,
  getUserAccountStatusMeta,
  updateAdminUserStatus,
  USER_ROLE_FILTER_OPTIONS,
  USER_STATUS_FILTER_OPTIONS,
  USER_VERIFIED_FILTER_OPTIONS,
} from '../../services'
import { formatDateTimeLabel } from '../../utils'

const PAGE_SIZE = 10

/**
 * FoodCircle Admin User Management page backed by /api/v1/admin/users endpoints.
 */
export default function UserManagementPage() {
  const navigate = useNavigate()
  const { user: currentAdmin } = useAuth()
  const { headerSearch = '', setHeaderSearch } = useOutletContext() || {}

  const [users, setUsers] = useState([])
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    limit: PAGE_SIZE,
    totalPages: 0,
    hasNextPage: false,
    hasPrevPage: false,
  })
  const [overview, setOverview] = useState(null)

  const [searchInput, setSearchInput] = useState('')
  const [roleFilter, setRoleFilter] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [verificationFilter, setVerificationFilter] = useState('')
  const [currentPage, setCurrentPage] = useState(1)

  const [isLoading, setIsLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState('')

  const [viewingUser, setViewingUser] = useState(null)
  const [viewingActivity, setViewingActivity] = useState(null)
  const [loadingDetails, setLoadingDetails] = useState(false)

  const [statusTargetUser, setStatusTargetUser] = useState(null)
  const [statusSubmitting, setStatusSubmitting] = useState(false)
  const [statusError, setStatusError] = useState('')
  const [actionBanner, setActionBanner] = useState(null)

  const effectiveSearch = (searchInput || headerSearch).trim()

  const loadUsers = useCallback(async () => {
    setIsLoading(true)
    setErrorMessage('')
    try {
      const [usersRes, overviewRes] = await Promise.all([
        fetchAdminUsers({
          page: currentPage,
          limit: PAGE_SIZE,
          role: roleFilter,
          accountStatus: statusFilter,
          isEmailVerified: verificationFilter,
          search: effectiveSearch,
        }),
        fetchAdminAnalyticsOverview(),
      ])

      setUsers(Array.isArray(usersRes?.users) ? usersRes.users : [])
      setPagination(
        usersRes?.pagination || {
          total: 0,
          page: currentPage,
          limit: PAGE_SIZE,
          totalPages: 0,
          hasNextPage: false,
          hasPrevPage: false,
        },
      )
      setOverview(overviewRes?.overview || null)
    } catch (error) {
      setErrorMessage(
        error?.message || 'Unable to load registered users from the server.',
      )
    } finally {
      setIsLoading(false)
    }
  }, [currentPage, roleFilter, statusFilter, verificationFilter, effectiveSearch])

  useEffect(() => {
    let active = true
    Promise.resolve().then(() => {
      if (active) loadUsers()
    })
    return () => {
      active = false
    }
  }, [loadUsers])

  const hasActiveFilters =
    Boolean(effectiveSearch) ||
    Boolean(roleFilter) ||
    Boolean(statusFilter) ||
    Boolean(verificationFilter)

  const handleResetFilters = () => {
    setSearchInput('')
    setRoleFilter('')
    setStatusFilter('')
    setVerificationFilter('')
    setCurrentPage(1)
    setHeaderSearch?.('')
  }

  const handleFilterChange = (setter) => (event) => {
    setter(event.target.value)
    setCurrentPage(1)
  }

  const handleViewDetails = async (userRow) => {
    setViewingUser(userRow)
    setViewingActivity(null)
    setLoadingDetails(true)
    try {
      const res = await fetchAdminUserDetails(userRow.id)
      if (res?.user) setViewingUser(res.user)
      setViewingActivity(res?.activitySummary || null)
    } catch {
      // Keep basic row fields visible even if detail fetch fails transiently
    } finally {
      setLoadingDetails(false)
    }
  }

  const handleConfirmStatusChange = async (targetUser, reason) => {
    const nextStatus =
      targetUser.accountStatus === 'suspended' ? 'active' : 'suspended'
    setStatusSubmitting(true)
    setStatusError('')
    try {
      const res = await updateAdminUserStatus(targetUser.id, {
        accountStatus: nextStatus,
        reason,
      })
      setStatusTargetUser(null)
      setActionBanner({
        title:
          nextStatus === 'suspended'
            ? 'Account suspended'
            : 'Account reactivated',
        message:
          res?.message ||
          `${targetUser.fullName} updated to ${nextStatus}.`,
      })
      await loadUsers()
    } catch (error) {
      setStatusError(
        error?.message || 'Unable to update this user account status.',
      )
    } finally {
      setStatusSubmitting(false)
    }
  }

  const summaryStats = useMemo(
    () => ({
      total: overview?.totalRegisteredUsers ?? pagination.total ?? 0,
      donors: overview?.activeDonors ?? 0,
      receivers: overview?.activeReceiverOrganizations ?? 0,
      suspended: overview?.suspendedUsers ?? 0,
    }),
    [overview, pagination.total],
  )

  return (
    <div className="space-y-6 pb-10">
      <PageHeading
        eyebrow="Admin Workspace"
        title="User Management"
        subtitle="Manage the people and organizations that make FoodCircle possible."
        onBack={() => navigate('/admin/dashboard')}
        backLabel="Back to Admin Overview"
      />

      {/* Action Feedback Banner */}
      {actionBanner && (
        <div
          role="status"
          className="flex items-start justify-between gap-3 rounded-2xl border border-brand-primary/35 bg-brand-sage/70 px-4 py-3.5 text-sm text-brand-forest"
        >
          <div className="flex items-start gap-2.5">
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
            <div>
              <p className="font-bold">{actionBanner.title}</p>
              <p className="mt-0.5 text-xs opacity-90 sm:text-sm">
                {actionBanner.message}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setActionBanner(null)}
            className="text-xs font-semibold underline hover:no-underline cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <AdminSummaryCard
          icon={Users}
          label="Total Users"
          value={summaryStats.total}
          note="All roles"
          tint="bg-brand-cream border-brand-border"
        />
        <AdminSummaryCard
          icon={HandHeart}
          label="Active Donors"
          value={summaryStats.donors}
          note="Verified donors"
          tint="bg-white border-brand-border"
        />
        <AdminSummaryCard
          icon={Building2}
          label="Approved Receivers"
          value={summaryStats.receivers}
          note="Verified & approved"
          tint="bg-brand-sage/55 border-brand-primary/20"
        />
        <AdminSummaryCard
          icon={ShieldAlert}
          label="Suspended Users"
          value={summaryStats.suspended}
          note="Restricted accounts"
          tint="bg-brand-yellow/45 border-brand-yellow"
        />
      </div>

      {/* Filters Card */}
      <Card
        title="Filter Users"
        subtitle="Filter registered accounts by name/email search, role, account status, or email verification."
        headerAction={
          hasActiveFilters && (
            <Button
              variant="ghost"
              size="sm"
              leftIcon={<RotateCcw className="h-3.5 w-3.5" />}
              onClick={handleResetFilters}
            >
              Reset Filters
            </Button>
          )
        }
      >
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Input
            label="Search Name, Email or Org"
            placeholder="Search directory..."
            value={searchInput}
            onChange={(event) => {
              setSearchInput(event.target.value)
              setCurrentPage(1)
            }}
          />
          <Select
            label="Account Role"
            value={roleFilter}
            onChange={handleFilterChange(setRoleFilter)}
            options={USER_ROLE_FILTER_OPTIONS}
          />
          <Select
            label="Account Status"
            value={statusFilter}
            onChange={handleFilterChange(setStatusFilter)}
            options={USER_STATUS_FILTER_OPTIONS}
          />
          <Select
            label="Email Verification"
            value={verificationFilter}
            onChange={handleFilterChange(setVerificationFilter)}
            options={USER_VERIFIED_FILTER_OPTIONS}
          />
        </div>
      </Card>

      {errorMessage && (
        <Card className="border-red-200 bg-red-50/70">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-2.5 text-sm text-red-900">
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" aria-hidden="true" />
              <p>{errorMessage}</p>
            </div>
            <Button variant="outline" size="sm" onClick={loadUsers}>
              Retry
            </Button>
          </div>
        </Card>
      )}

      {/* Responsive User Table */}
      <Card
        title="Registered Users"
        subtitle={`Showing ${users.length} of ${pagination.total} matching account${
          pagination.total === 1 ? '' : 's'
        }`}
        padding="none"
      >
        {isLoading ? (
          <div className="py-12">
            <LoadingSpinner label="Loading user directory..." />
          </div>
        ) : users.length === 0 ? (
          <div className="p-6">
            <EmptyState
              icon={<Users className="h-7 w-7 text-brand-primary" aria-hidden="true" />}
              title="No users match your filters"
              description="Try clearing the search query or adjusting role, status, and verification filters."
              action={
                hasActiveFilters && (
                  <Button variant="secondary" size="sm" onClick={handleResetFilters}>
                    Reset Filters
                  </Button>
                )
              }
            />
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[960px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-brand-border bg-brand-cream/75 text-xs font-semibold text-brand-muted">
                    <th className="px-4 py-3.5">Profile</th>
                    <th className="px-4 py-3.5">Full Name</th>
                    <th className="px-4 py-3.5">Email Address</th>
                    <th className="px-4 py-3.5">Role</th>
                    <th className="px-4 py-3.5">Organization</th>
                    <th className="px-4 py-3.5">Registered</th>
                    <th className="px-4 py-3.5">Email Verification</th>
                    <th className="px-4 py-3.5">Account Status</th>
                    <th className="px-4 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-brand-border bg-white">
                  {users.map((userRow) => {
                    const isSelf =
                      currentAdmin?.id && String(userRow.id) === String(currentAdmin.id)
                    const isSuspended = userRow.accountStatus === 'suspended'
                    const statusMeta = getUserAccountStatusMeta(userRow.accountStatus)

                    return (
                      <tr
                        key={userRow.id}
                        className="transition-colors hover:bg-brand-cream/40"
                      >
                        <td className="px-4 py-3.5">
                          <UserAvatar
                            fullName={userRow.fullName}
                            imageUrl={userRow.profileImage}
                          />
                        </td>
                        <td className="px-4 py-3.5">
                          <p className="font-semibold text-brand-text">
                            {userRow.fullName}
                            {isSelf && (
                              <span className="ml-1.5 text-[11px] font-semibold text-brand-primary">
                                (You)
                              </span>
                            )}
                          </p>
                          <p className="text-xs text-brand-muted">
                            {userRow.phone || 'No phone listed'}
                          </p>
                        </td>
                        <td className="px-4 py-3.5 text-xs text-brand-muted sm:text-sm">
                          {userRow.email}
                        </td>
                        <td className="px-4 py-3.5">
                          <Badge
                            variant={
                              userRow.role === 'donor'
                                ? 'primary'
                                : userRow.role === 'admin'
                                  ? 'warning'
                                  : 'neutral'
                            }
                            size="sm"
                            className="capitalize"
                          >
                            {userRow.role}
                          </Badge>
                        </td>
                        <td className="px-4 py-3.5 text-xs text-brand-text sm:text-sm">
                          {userRow.organizationName || '—'}
                        </td>
                        <td className="px-4 py-3.5 whitespace-nowrap text-xs text-brand-muted sm:text-sm">
                          {formatDateTimeLabel(userRow.createdAt)}
                        </td>
                        <td className="px-4 py-3.5">
                          <Badge
                            variant={userRow.isEmailVerified ? 'primary' : 'warning'}
                            size="sm"
                          >
                            {userRow.isEmailVerified ? 'Verified' : 'Unverified'}
                          </Badge>
                        </td>
                        <td className="px-4 py-3.5">
                          <Badge variant={statusMeta.tone} size="sm" dot>
                            {statusMeta.label}
                          </Badge>
                        </td>
                        <td className="px-4 py-3.5">
                          <div className="flex flex-wrap items-center justify-end gap-1.5">
                            <Button
                              variant="ghost"
                              size="sm"
                              aria-label={`View details for ${userRow.fullName}`}
                              leftIcon={<Eye className="h-3.5 w-3.5" />}
                              onClick={() => handleViewDetails(userRow)}
                            >
                              View
                            </Button>
                            <Button
                              variant={isSuspended ? 'secondary' : 'danger'}
                              size="sm"
                              disabled={Boolean(isSelf)}
                              title={
                                isSelf
                                  ? 'You cannot suspend your own administrator account.'
                                  : undefined
                              }
                              leftIcon={
                                isSuspended ? (
                                  <ShieldCheck className="h-3.5 w-3.5" />
                                ) : (
                                  <ShieldOff className="h-3.5 w-3.5" />
                                )
                              }
                              onClick={() => {
                                setStatusError('')
                                setStatusTargetUser(userRow)
                              }}
                            >
                              {isSuspended ? 'Reactivate' : 'Suspend'}
                            </Button>
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>

            {/* Pagination Footer */}
            {pagination.totalPages > 1 && (
              <div className="flex flex-col gap-3 border-t border-brand-border bg-brand-cream/40 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-xs text-brand-muted sm:text-sm">
                  Page <strong className="text-brand-text">{pagination.page}</strong> of{' '}
                  <strong className="text-brand-text">{pagination.totalPages}</strong> (
                  {pagination.total} users)
                </p>

                <div className="flex items-center gap-1.5">
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={!pagination.hasPrevPage}
                    leftIcon={<ChevronLeft className="h-4 w-4" />}
                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  >
                    Previous
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={!pagination.hasNextPage}
                    rightIcon={<ChevronRight className="h-4 w-4" />}
                    onClick={() => setCurrentPage((p) => p + 1)}
                  >
                    Next
                  </Button>
                </div>
              </div>
            )}
          </>
        )}
      </Card>

      <UserDetailsModal
        user={viewingUser}
        activitySummary={viewingActivity}
        isLoadingDetails={loadingDetails}
        currentAdminId={currentAdmin?.id || ''}
        isOpen={Boolean(viewingUser)}
        onClose={() => {
          setViewingUser(null)
          setViewingActivity(null)
        }}
        onToggleStatus={(userRow) => {
          setStatusError('')
          setStatusTargetUser(userRow)
        }}
      />

      <UserStatusActionModal
        user={statusTargetUser}
        isOpen={Boolean(statusTargetUser)}
        isSubmitting={statusSubmitting}
        serverError={statusError}
        onClose={() => {
          setStatusTargetUser(null)
          setStatusError('')
        }}
        onConfirm={handleConfirmStatusChange}
      />
    </div>
  )
}
