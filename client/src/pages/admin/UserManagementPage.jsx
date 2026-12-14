import { useMemo, useState } from 'react'
import { useNavigate, useOutletContext } from 'react-router-dom'
import {
  Building2,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Eye,
  HandHeart,
  Pencil,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  ShieldOff,
  UserPlus,
  Users,
} from 'lucide-react'
import {
  AdminSummaryCard,
  EditUserModal,
  UserAvatar,
  UserDetailsModal,
  UserStatusActionModal,
} from '../../components/admin'
import {
  Badge,
  Button,
  Card,
  EmptyState,
  PageHeading,
  Select,
} from '../../components/common'
import {
  DEMO_ADMIN_USERS,
  USER_ACCOUNT_STATUS_OPTIONS,
  USER_ACCOUNT_TYPE_OPTIONS,
  USER_VERIFICATION_OPTIONS,
} from '../../data/adminUsersData.js'

const PAGE_SIZE = 5

/**
 * ShareBite Admin User Management page using sample user records inside Admin Dashboard Layout.
 */
export default function UserManagementPage() {
  const navigate = useNavigate()
  const { headerSearch = '', setHeaderSearch } = useOutletContext() || {}

  const [users, setUsers] = useState(DEMO_ADMIN_USERS)
  const [accountTypeFilter, setAccountTypeFilter] = useState('All')
  const [statusFilter, setStatusFilter] = useState('All')
  const [verificationFilter, setVerificationFilter] = useState('All')
  const [currentPage, setCurrentPage] = useState(1)

  const [viewingUser, setViewingUser] = useState(null)
  const [editingUser, setEditingUser] = useState(null)
  const [statusTargetUser, setStatusTargetUser] = useState(null)
  const [actionBanner, setActionBanner] = useState(null)

  const summaryStats = useMemo(() => {
    const total = users.length
    const donors = users.filter((u) => u.accountType === 'Donor').length
    const receivers = users.filter((u) => u.accountType === 'Receiver').length
    const recent = users.filter((u) => u.isRecentDemo).length
    return { total, donors, receivers, recent }
  }, [users])

  const filteredUsers = useMemo(() => {
    const query = headerSearch.trim().toLowerCase()
    return users.filter((user) => {
      if (query) {
        const matchesName = user.fullName.toLowerCase().includes(query)
        const matchesEmail = user.email.toLowerCase().includes(query)
        const matchesOrg = (user.organizationName || '').toLowerCase().includes(query)
        if (!matchesName && !matchesEmail && !matchesOrg) return false
      }
      if (accountTypeFilter !== 'All' && user.accountType !== accountTypeFilter) {
        return false
      }
      if (statusFilter !== 'All' && user.accountStatus !== statusFilter) {
        return false
      }
      if (verificationFilter === 'Verified' && !user.emailVerified) {
        return false
      }
      if (verificationFilter === 'Pending' && user.emailVerified) {
        return false
      }
      return true
    })
  }, [users, headerSearch, accountTypeFilter, statusFilter, verificationFilter])

  const totalPages = Math.max(1, Math.ceil(filteredUsers.length / PAGE_SIZE))
  const safePage = Math.min(currentPage, totalPages)
  const startIndex = (safePage - 1) * PAGE_SIZE
  const paginatedUsers = filteredUsers.slice(startIndex, startIndex + PAGE_SIZE)

  const hasActiveFilters =
    Boolean(headerSearch.trim()) ||
    accountTypeFilter !== 'All' ||
    statusFilter !== 'All' ||
    verificationFilter !== 'All'

  const handleResetFilters = () => {
    setHeaderSearch?.('')
    setAccountTypeFilter('All')
    setStatusFilter('All')
    setVerificationFilter('All')
    setCurrentPage(1)
  }

  const handleFilterChange = (setter) => (event) => {
    setter(event.target.value)
    setCurrentPage(1)
  }

  const handleSaveUser = (updatedUser) => {
    setUsers((prev) =>
      prev.map((item) => (item.id === updatedUser.id ? updatedUser : item)),
    )
    setEditingUser(null)
    setActionBanner({
      title: `Updated ${updatedUser.fullName} (Demo only)`,
      message:
        'User profile changes were saved in local sample state. No real user account was modified.',
    })
  }

  const handleConfirmStatusToggle = (targetUser, reasonNote) => {
    const nextStatus =
      targetUser.accountStatus === 'Active' ? 'Suspended' : 'Active'

    setUsers((prev) =>
      prev.map((item) =>
        item.id === targetUser.id ? { ...item, accountStatus: nextStatus } : item,
      ),
    )
    setStatusTargetUser(null)
    setActionBanner({
      title:
        nextStatus === 'Suspended'
          ? `Account marked Suspended (Demo only)`
          : `Account marked Active (Demo only)`,
      message: `${targetUser.fullName} was updated to ${nextStatus} in local preview state${
        reasonNote ? ` (Note: "${reasonNote}")` : ''
      }. No real user account is affected.`,
    })
  }

  return (
    <div className="space-y-6 pb-10">
      <PageHeading
        eyebrow="Admin Workspace"
        title="User Management"
        subtitle="Manage the people and organizations that make ShareBite possible."
        onBack={() => navigate('/admin/dashboard')}
        backLabel="Back to Admin Overview"
        actions={
          <Badge variant="warning" size="sm">
            Demo Data Only
          </Badge>
        }
      />

      {/* Demo Disclaimer */}
      <div className="flex items-start gap-3 rounded-2xl border border-brand-yellow bg-brand-yellow/45 px-4 py-3 text-xs text-brand-forest sm:text-sm">
        <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
        <p>
          <strong>Sample User Directory:</strong> All listed users, organizations, verification
          badges, and suspend/reactivate actions are demo-only frontend placeholders—real platform
          accounts are not connected.
        </p>
      </div>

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
          value={`${summaryStats.total} (Demo)`}
          note="Sample count"
          tint="bg-brand-cream border-brand-border"
        />
        <AdminSummaryCard
          icon={HandHeart}
          label="Food Donors"
          value={`${summaryStats.donors} (Demo)`}
          note="Sample count"
          tint="bg-brand-sage/55 border-brand-primary/20"
        />
        <AdminSummaryCard
          icon={Building2}
          label="Food Receivers"
          value={`${summaryStats.receivers} (Demo)`}
          note="Sample count"
          tint="bg-white border-brand-border"
        />
        <AdminSummaryCard
          icon={UserPlus}
          label="Recently Registered"
          value={`${summaryStats.recent} (Demo)`}
          note="Sample count"
          tint="bg-brand-yellow/45 border-brand-yellow"
        />
      </div>

      {/* Filters Card */}
      <Card
        title="Filter Users"
        subtitle="Narrow down the sample directory by account type, status, or email verification."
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
        <div className="grid gap-4 sm:grid-cols-3">
          <Select
            label="Account Type"
            value={accountTypeFilter}
            onChange={handleFilterChange(setAccountTypeFilter)}
            options={USER_ACCOUNT_TYPE_OPTIONS}
          />
          <Select
            label="Account Status"
            value={statusFilter}
            onChange={handleFilterChange(setStatusFilter)}
            options={USER_ACCOUNT_STATUS_OPTIONS}
          />
          <Select
            label="Email Verification Status"
            value={verificationFilter}
            onChange={handleFilterChange(setVerificationFilter)}
            options={USER_VERIFICATION_OPTIONS}
          />
        </div>
      </Card>

      {/* Responsive User Table */}
      <Card
        title="Registered Users (Sample Data)"
        subtitle={`Showing ${filteredUsers.length} matching sample account${
          filteredUsers.length === 1 ? '' : 's'
        }`}
        padding="none"
      >
        {filteredUsers.length === 0 ? (
          <div className="p-6">
            <EmptyState
              icon={<Users className="h-7 w-7 text-brand-primary" aria-hidden="true" />}
              title="No sample users match your filters"
              description="Try changing the account type, status, or verification filters to view sample users."
              action={
                <Button variant="secondary" size="sm" onClick={handleResetFilters}>
                  Reset Filters
                </Button>
              }
            />
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[960px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-brand-border bg-brand-cream/75 text-xs font-bold uppercase tracking-wider text-brand-muted">
                    <th className="px-4 py-3.5">Profile</th>
                    <th className="px-4 py-3.5">Full Name</th>
                    <th className="px-4 py-3.5">Email Address</th>
                    <th className="px-4 py-3.5">Account Type</th>
                    <th className="px-4 py-3.5">Organization Name</th>
                    <th className="px-4 py-3.5">Registration Date</th>
                    <th className="px-4 py-3.5">Email Verification</th>
                    <th className="px-4 py-3.5">Account Status</th>
                    <th className="px-4 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-brand-border bg-white">
                  {paginatedUsers.map((user) => {
                    const isSuspended = user.accountStatus === 'Suspended'
                    return (
                      <tr
                        key={user.id}
                        className="transition-colors hover:bg-brand-cream/40"
                      >
                        <td className="px-4 py-3.5">
                          <UserAvatar
                            fullName={user.fullName}
                            imageUrl={user.profileImage}
                            avatarBg={user.avatarBg}
                          />
                        </td>
                        <td className="px-4 py-3.5">
                          <p className="font-semibold text-brand-text">
                            {user.fullName}
                          </p>
                          <p className="text-xs text-brand-muted">
                            {user.categoryRole}
                          </p>
                        </td>
                        <td className="px-4 py-3.5 text-xs text-brand-muted sm:text-sm">
                          {user.email}
                        </td>
                        <td className="px-4 py-3.5">
                          <Badge
                            variant={user.accountType === 'Donor' ? 'primary' : 'neutral'}
                            size="sm"
                          >
                            {user.accountType}
                          </Badge>
                        </td>
                        <td className="px-4 py-3.5 text-xs text-brand-text sm:text-sm">
                          {user.organizationName || (
                            <span className="text-brand-muted italic">
                              Not applicable (Individual)
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-3.5 whitespace-nowrap text-xs text-brand-muted sm:text-sm">
                          {user.registrationDate}
                        </td>
                        <td className="px-4 py-3.5">
                          <Badge
                            variant={user.emailVerified ? 'success' : 'warning'}
                            size="sm"
                          >
                            {user.emailVerified ? 'Verified (Demo)' : 'Pending (Demo)'}
                          </Badge>
                        </td>
                        <td className="px-4 py-3.5">
                          <Badge
                            variant={isSuspended ? 'danger' : 'success'}
                            size="sm"
                            dot
                          >
                            {user.accountStatus}
                          </Badge>
                        </td>
                        <td className="px-4 py-3.5">
                          <div className="flex items-center justify-end gap-1.5">
                            <Button
                              variant="ghost"
                              size="sm"
                              aria-label={`View ${user.fullName}`}
                              title="View User Details"
                              onClick={() => setViewingUser(user)}
                            >
                              <Eye className="h-4 w-4" aria-hidden="true" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              aria-label={`Edit ${user.fullName}`}
                              title="Edit User Information"
                              onClick={() => setEditingUser(user)}
                            >
                              <Pencil className="h-4 w-4" aria-hidden="true" />
                            </Button>
                            <Button
                              variant={isSuspended ? 'secondary' : 'outline'}
                              size="sm"
                              leftIcon={
                                isSuspended ? (
                                  <ShieldCheck className="h-3.5 w-3.5" />
                                ) : (
                                  <ShieldOff className="h-3.5 w-3.5 text-red-600" />
                                )
                              }
                              onClick={() => setStatusTargetUser(user)}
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
            <div className="flex flex-col gap-3 border-t border-brand-border bg-brand-cream/40 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs text-brand-muted sm:text-sm">
                Showing{' '}
                <strong className="text-brand-text">
                  {startIndex + 1}–{Math.min(startIndex + PAGE_SIZE, filteredUsers.length)}
                </strong>{' '}
                of <strong className="text-brand-text">{filteredUsers.length}</strong> sample users
              </p>

              <div className="flex items-center gap-1.5">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={safePage <= 1}
                  leftIcon={<ChevronLeft className="h-4 w-4" />}
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                >
                  Previous
                </Button>

                {Array.from({ length: totalPages }, (_, idx) => idx + 1).map((pageNum) => (
                  <button
                    key={pageNum}
                    type="button"
                    aria-current={pageNum === safePage ? 'page' : undefined}
                    onClick={() => setCurrentPage(pageNum)}
                    className={`h-8 min-w-8 rounded-lg px-2.5 text-xs font-semibold transition-colors cursor-pointer ${
                      pageNum === safePage
                        ? 'bg-brand-primary text-white shadow-xs'
                        : 'border border-brand-border bg-white text-brand-text hover:bg-brand-surface'
                    }`}
                  >
                    {pageNum}
                  </button>
                ))}

                <Button
                  variant="outline"
                  size="sm"
                  disabled={safePage >= totalPages}
                  rightIcon={<ChevronRight className="h-4 w-4" />}
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                >
                  Next
                </Button>
              </div>
            </div>
          </>
        )}
      </Card>

      {/* View User Details Modal */}
      <UserDetailsModal
        user={viewingUser}
        isOpen={Boolean(viewingUser)}
        onClose={() => setViewingUser(null)}
        onEdit={(u) => setEditingUser(u)}
        onToggleStatus={(u) => setStatusTargetUser(u)}
      />

      {/* Edit User Modal (Keyed by user ID to reset form cleanly; no password fields) */}
      <EditUserModal
        key={editingUser?.id || 'edit-closed'}
        user={editingUser}
        isOpen={Boolean(editingUser)}
        onClose={() => setEditingUser(null)}
        onSave={handleSaveUser}
      />

      {/* Suspend / Reactivate Confirmation Modal */}
      <UserStatusActionModal
        key={statusTargetUser?.id || 'status-closed'}
        user={statusTargetUser}
        isOpen={Boolean(statusTargetUser)}
        onClose={() => setStatusTargetUser(null)}
        onConfirm={handleConfirmStatusToggle}
      />
    </div>
  )
}
