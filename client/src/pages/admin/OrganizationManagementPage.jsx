import { useMemo, useState } from 'react'
import { useNavigate, useOutletContext } from 'react-router-dom'
import {
  Ban,
  Building2,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Eye,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  ShieldOff,
  XCircle,
} from 'lucide-react'
import {
  AdminSummaryCard,
  OrganizationActionModal,
  OrganizationDetailsModal,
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
  DEMO_ADMIN_ORGANIZATIONS,
  ORG_STATUS_FILTER_OPTIONS,
  ORG_TYPE_FILTER_OPTIONS,
  ORG_VERIFICATION_FILTER_OPTIONS,
} from '../../data/adminOrganizationsData.js'

const PAGE_SIZE = 5

const STATUS_BADGE_MAP = {
  Approved: 'success',
  'Pending Review': 'warning',
  Suspended: 'danger',
  Rejected: 'danger',
}

const ACTION_OUTCOME_MAP = {
  approve: { nextStatus: 'Approved', verb: 'Approved' },
  reject: { nextStatus: 'Rejected', verb: 'Rejected' },
  suspend: { nextStatus: 'Suspended', verb: 'Suspended' },
  reactivate: { nextStatus: 'Approved', verb: 'Reactivated' },
}

/**
 * ShareBite Admin Organization Management page using sample data inside Admin Dashboard Layout.
 */
export default function OrganizationManagementPage() {
  const navigate = useNavigate()
  const { headerSearch = '', setHeaderSearch } = useOutletContext() || {}

  const [organizations, setOrganizations] = useState(DEMO_ADMIN_ORGANIZATIONS)
  const [typeFilter, setTypeFilter] = useState('All')
  const [statusFilter, setStatusFilter] = useState('All')
  const [verificationFilter, setVerificationFilter] = useState('All')
  const [currentPage, setCurrentPage] = useState(1)

  const [viewingOrg, setViewingOrg] = useState(null)
  const [pendingAction, setPendingAction] = useState(null)
  const [feedbackBanner, setFeedbackBanner] = useState(null)

  const summaryCounts = useMemo(() => {
    const total = organizations.length
    const approved = organizations.filter((o) => o.accountStatus === 'Approved').length
    const pending = organizations.filter((o) => o.accountStatus === 'Pending Review').length
    const suspended = organizations.filter((o) => o.accountStatus === 'Suspended').length
    return { total, approved, pending, suspended }
  }, [organizations])

  const filteredOrgs = useMemo(() => {
    const query = headerSearch.trim().toLowerCase()
    return organizations.filter((org) => {
      if (query) {
        const matchesName = org.organizationName.toLowerCase().includes(query)
        const matchesContact = org.contactPerson.toLowerCase().includes(query)
        const matchesLocation = org.location.toLowerCase().includes(query)
        if (!matchesName && !matchesContact && !matchesLocation) return false
      }
      if (typeFilter !== 'All' && org.organizationType !== typeFilter) {
        return false
      }
      if (statusFilter !== 'All' && org.accountStatus !== statusFilter) {
        return false
      }
      if (verificationFilter === 'Verified' && !org.emailVerified) {
        return false
      }
      if (verificationFilter === 'Pending' && org.emailVerified) {
        return false
      }
      return true
    })
  }, [organizations, headerSearch, typeFilter, statusFilter, verificationFilter])

  const totalPages = Math.max(1, Math.ceil(filteredOrgs.length / PAGE_SIZE))
  const safePage = Math.min(currentPage, totalPages)
  const startIndex = (safePage - 1) * PAGE_SIZE
  const paginatedOrgs = filteredOrgs.slice(startIndex, startIndex + PAGE_SIZE)

  const hasActiveFilters =
    Boolean(headerSearch.trim()) ||
    typeFilter !== 'All' ||
    statusFilter !== 'All' ||
    verificationFilter !== 'All'

  const handleResetFilters = () => {
    setHeaderSearch?.('')
    setTypeFilter('All')
    setStatusFilter('All')
    setVerificationFilter('All')
    setCurrentPage(1)
  }

  const handleFilterChange = (setter) => (event) => {
    setter(event.target.value)
    setCurrentPage(1)
  }

  const openActionModal = (organization, actionType) => {
    setPendingAction({ organization, actionType })
  }

  const handleConfirmAction = (organization, actionType, note) => {
    const outcome = ACTION_OUTCOME_MAP[actionType]
    if (!outcome) return

    setOrganizations((prev) =>
      prev.map((item) =>
        item.id === organization.id
          ? { ...item, accountStatus: outcome.nextStatus }
          : item,
      ),
    )
    setPendingAction(null)
    setFeedbackBanner({
      title: `${outcome.verb} ${organization.organizationName} (Demo only)`,
      message: `Organization status updated to "${outcome.nextStatus}" in local frontend state${
        note ? ` (Note: "${note}")` : ''
      }. No real organization records were altered.`,
    })
  }

  return (
    <div className="space-y-6 pb-10">
      <PageHeading
        eyebrow="Admin Workspace"
        title="Organization Management"
        subtitle="Review and manage organizations registered on ShareBite."
        onBack={() => navigate('/admin/dashboard')}
        backLabel="Back to Admin Overview"
        actions={
          <Badge variant="warning" size="sm">
            Demo Data Only
          </Badge>
        }
      />

      {/* Demo & Approval Policy Notice */}
      <div className="flex items-start gap-3 rounded-2xl border border-brand-yellow bg-brand-yellow/45 px-4 py-3 text-xs text-brand-forest sm:text-sm">
        <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
        <p>
          <strong>Demo Review Directory:</strong> Email verification and organization approval are
          tracked separately—verifying an email address does not automatically approve an
          organization. All entries and actions here use sample frontend state only.
        </p>
      </div>

      {/* Feedback Banner */}
      {feedbackBanner && (
        <div
          role="status"
          className="flex items-start justify-between gap-3 rounded-2xl border border-brand-primary/35 bg-brand-sage/70 px-4 py-3.5 text-sm text-brand-forest"
        >
          <div className="flex items-start gap-2.5">
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
            <div>
              <p className="font-bold">{feedbackBanner.title}</p>
              <p className="mt-0.5 text-xs opacity-90 sm:text-sm">
                {feedbackBanner.message}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setFeedbackBanner(null)}
            className="text-xs font-semibold underline hover:no-underline cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <AdminSummaryCard
          icon={Building2}
          label="Total Organizations"
          value={`${summaryCounts.total} (Demo)`}
          note="Sample count"
          tint="bg-brand-cream border-brand-border"
        />
        <AdminSummaryCard
          icon={ShieldCheck}
          label="Approved Organizations"
          value={`${summaryCounts.approved} (Demo)`}
          note="Sample count"
          tint="bg-brand-sage/55 border-brand-primary/20"
        />
        <AdminSummaryCard
          icon={Clock}
          label="Pending Review"
          value={`${summaryCounts.pending} (Demo)`}
          note="Sample count"
          tint="bg-brand-yellow/45 border-brand-yellow"
        />
        <AdminSummaryCard
          icon={Ban}
          label="Suspended Organizations"
          value={`${summaryCounts.suspended} (Demo)`}
          note="Sample count"
          tint="bg-white border-brand-border"
        />
      </div>

      {/* Filters Card */}
      <Card
        title="Filter Organizations"
        subtitle="Filter sample organizations by category, approval status, or email verification."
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
            label="Organization Type"
            value={typeFilter}
            onChange={handleFilterChange(setTypeFilter)}
            options={ORG_TYPE_FILTER_OPTIONS}
          />
          <Select
            label="Account Status"
            value={statusFilter}
            onChange={handleFilterChange(setStatusFilter)}
            options={ORG_STATUS_FILTER_OPTIONS}
          />
          <Select
            label="Verification Status"
            value={verificationFilter}
            onChange={handleFilterChange(setVerificationFilter)}
            options={ORG_VERIFICATION_FILTER_OPTIONS}
          />
        </div>
      </Card>

      {/* Organization Table */}
      <Card
        title="Registered Organizations (Sample Data)"
        subtitle={`Showing ${filteredOrgs.length} matching sample organization${
          filteredOrgs.length === 1 ? '' : 's'
        }`}
        padding="none"
      >
        {filteredOrgs.length === 0 ? (
          <div className="p-6">
            <EmptyState
              icon={<Building2 className="h-7 w-7 text-brand-primary" aria-hidden="true" />}
              title="No sample organizations match your filters"
              description="Adjust or reset the organization type, status, or verification filters to view sample organizations."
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
              <table className="w-full min-w-[1060px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-brand-border bg-brand-cream/75 text-xs font-bold uppercase tracking-wider text-brand-muted">
                    <th className="px-4 py-3.5">Organization Name</th>
                    <th className="px-4 py-3.5">Organization Type</th>
                    <th className="px-4 py-3.5">Contact Person</th>
                    <th className="px-4 py-3.5">Email</th>
                    <th className="px-4 py-3.5">Location</th>
                    <th className="px-4 py-3.5">Registration Date</th>
                    <th className="px-4 py-3.5">Verification Status</th>
                    <th className="px-4 py-3.5">Account Status</th>
                    <th className="px-4 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-brand-border bg-white">
                  {paginatedOrgs.map((org) => {
                    const status = org.accountStatus
                    return (
                      <tr
                        key={org.id}
                        className="transition-colors hover:bg-brand-cream/40"
                      >
                        <td className="px-4 py-3.5">
                          <p className="font-semibold text-brand-text">
                            {org.organizationName}
                          </p>
                          <p className="text-xs text-brand-muted">
                            {org.beneficiaryCapacity}
                          </p>
                        </td>
                        <td className="px-4 py-3.5">
                          <Badge variant="neutral" size="sm">
                            {org.organizationType}
                          </Badge>
                        </td>
                        <td className="px-4 py-3.5 text-xs font-medium text-brand-text sm:text-sm">
                          {org.contactPerson}
                        </td>
                        <td className="px-4 py-3.5 text-xs text-brand-muted sm:text-sm">
                          {org.email}
                        </td>
                        <td className="px-4 py-3.5 text-xs text-brand-muted sm:text-sm">
                          {org.location}
                        </td>
                        <td className="px-4 py-3.5 whitespace-nowrap text-xs text-brand-muted sm:text-sm">
                          {org.registrationDate}
                        </td>
                        <td className="px-4 py-3.5">
                          <Badge
                            variant={org.emailVerified ? 'primary' : 'warning'}
                            size="sm"
                          >
                            {org.emailVerified ? 'Email Verified' : 'Email Pending'}
                          </Badge>
                        </td>
                        <td className="px-4 py-3.5">
                          <Badge
                            variant={STATUS_BADGE_MAP[status] || 'neutral'}
                            size="sm"
                            dot
                          >
                            {status}
                          </Badge>
                        </td>
                        <td className="px-4 py-3.5">
                          <div className="flex flex-wrap items-center justify-end gap-1.5">
                            <Button
                              variant="ghost"
                              size="sm"
                              aria-label={`View details for ${org.organizationName}`}
                              title="View Details"
                              onClick={() => setViewingOrg(org)}
                            >
                              <Eye className="h-4 w-4" aria-hidden="true" />
                            </Button>

                            {(status === 'Pending Review' || status === 'Rejected') && (
                              <Button
                                variant="secondary"
                                size="sm"
                                leftIcon={<CheckCircle2 className="h-3.5 w-3.5" />}
                                onClick={() => openActionModal(org, 'approve')}
                              >
                                Approve
                              </Button>
                            )}

                            {status === 'Pending Review' && (
                              <Button
                                variant="outline"
                                size="sm"
                                leftIcon={<XCircle className="h-3.5 w-3.5 text-red-600" />}
                                onClick={() => openActionModal(org, 'reject')}
                              >
                                Reject
                              </Button>
                            )}

                            {status === 'Approved' && (
                              <Button
                                variant="outline"
                                size="sm"
                                leftIcon={<ShieldOff className="h-3.5 w-3.5 text-red-600" />}
                                onClick={() => openActionModal(org, 'suspend')}
                              >
                                Suspend
                              </Button>
                            )}

                            {status === 'Suspended' && (
                              <Button
                                variant="secondary"
                                size="sm"
                                leftIcon={<ShieldCheck className="h-3.5 w-3.5" />}
                                onClick={() => openActionModal(org, 'reactivate')}
                              >
                                Reactivate
                              </Button>
                            )}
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
                  {startIndex + 1}–{Math.min(startIndex + PAGE_SIZE, filteredOrgs.length)}
                </strong>{' '}
                of <strong className="text-brand-text">{filteredOrgs.length}</strong> sample
                organizations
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

      {/* Organization Details Modal */}
      <OrganizationDetailsModal
        organization={viewingOrg}
        isOpen={Boolean(viewingOrg)}
        onClose={() => setViewingOrg(null)}
        onTriggerAction={openActionModal}
      />

      {/* Approve / Reject / Suspend / Reactivate Confirmation Modal */}
      <OrganizationActionModal
        key={
          pendingAction
            ? `${pendingAction.organization.id}-${pendingAction.actionType}`
            : 'org-action-closed'
        }
        organization={pendingAction?.organization || null}
        actionType={pendingAction?.actionType || null}
        isOpen={Boolean(pendingAction)}
        onClose={() => setPendingAction(null)}
        onConfirm={handleConfirmAction}
      />
    </div>
  )
}
