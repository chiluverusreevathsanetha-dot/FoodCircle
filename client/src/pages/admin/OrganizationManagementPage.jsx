import { useCallback, useEffect, useState } from 'react'
import { useNavigate, useOutletContext, useSearchParams } from 'react-router-dom'
import {
  AlertTriangle,
  Ban,
  Building2,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Eye,
  RotateCcw,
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
  Input,
  LoadingSpinner,
  PageHeading,
  Select,
} from '../../components/common'
import {
  ADMIN_ORG_TYPE_FILTER_OPTIONS,
  decideAdminOrganization,
  fetchAdminOrganizationDetails,
  fetchAdminOrganizations,
  getOrgApprovalMeta,
  getUserAccountStatusMeta,
  ORG_APPROVAL_FILTER_OPTIONS,
  updateAdminUserStatus,
  USER_VERIFIED_FILTER_OPTIONS,
} from '../../services'
import { formatDateTimeLabel } from '../../utils'

const PAGE_SIZE = 10

/**
 * FoodCircle Admin Organization Management page backed by /api/v1/admin/organizations endpoints.
 */
export default function OrganizationManagementPage() {
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const { headerSearch = '', setHeaderSearch } = useOutletContext() || {}

  const [organizations, setOrganizations] = useState([])
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    limit: PAGE_SIZE,
    totalPages: 1,
    hasNextPage: false,
    hasPrevPage: false,
  })
  const [summaryCounts, setSummaryCounts] = useState({
    total: 0,
    approved: 0,
    pending: 0,
    suspended: 0,
  })

  const [searchInput, setSearchInput] = useState('')
  const [typeFilter, setTypeFilter] = useState('')
  const [approvalFilter, setApprovalFilter] = useState(
    () => searchParams.get('approvalStatus') || '',
  )
  const [verificationFilter, setVerificationFilter] = useState('')
  const [currentPage, setCurrentPage] = useState(1)

  const [isLoading, setIsLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState('')

  const [viewingOrg, setViewingOrg] = useState(null)
  const [pendingAction, setPendingAction] = useState(null)
  const [actionSubmitting, setActionSubmitting] = useState(false)
  const [actionError, setActionError] = useState('')
  const [feedbackBanner, setFeedbackBanner] = useState(null)

  const effectiveSearch = (searchInput || headerSearch).trim()

  const loadOrganizations = useCallback(async () => {
    setIsLoading(true)
    setErrorMessage('')
    try {
      const [listRes, totalRes, approvedRes, pendingRes, suspendedRes] =
        await Promise.all([
          fetchAdminOrganizations({
            page: currentPage,
            limit: PAGE_SIZE,
            organizationType: typeFilter,
            approvalStatus: approvalFilter,
            isEmailVerified: verificationFilter,
            search: effectiveSearch,
          }),
          fetchAdminOrganizations({ page: 1, limit: 1 }),
          fetchAdminOrganizations({ page: 1, limit: 1, approvalStatus: 'approved' }),
          fetchAdminOrganizations({ page: 1, limit: 1, approvalStatus: 'pending' }),
          fetchAdminOrganizations({ page: 1, limit: 1, accountStatus: 'suspended' }),
        ])

      setOrganizations(
        Array.isArray(listRes?.organizations) ? listRes.organizations : [],
      )
      setPagination(
        listRes?.pagination || {
          total: 0,
          page: currentPage,
          limit: PAGE_SIZE,
          totalPages: 1,
          hasNextPage: false,
          hasPrevPage: false,
        },
      )
      setSummaryCounts({
        total: totalRes?.pagination?.total ?? 0,
        approved: approvedRes?.pagination?.total ?? 0,
        pending: pendingRes?.pagination?.total ?? 0,
        suspended: suspendedRes?.pagination?.total ?? 0,
      })
    } catch (error) {
      setErrorMessage(
        error?.message || 'Unable to load receiver organizations right now.',
      )
    } finally {
      setIsLoading(false)
    }
  }, [currentPage, typeFilter, approvalFilter, verificationFilter, effectiveSearch])

  useEffect(() => {
    let active = true
    Promise.resolve().then(() => {
      if (active) loadOrganizations()
    })
    return () => {
      active = false
    }
  }, [loadOrganizations])

  const hasActiveFilters =
    Boolean(effectiveSearch) ||
    Boolean(typeFilter) ||
    Boolean(approvalFilter) ||
    Boolean(verificationFilter)

  const handleResetFilters = () => {
    setSearchInput('')
    setTypeFilter('')
    setApprovalFilter('')
    setVerificationFilter('')
    setCurrentPage(1)
    setHeaderSearch?.('')
    if (searchParams.has('approvalStatus')) {
      setSearchParams({}, { replace: true })
    }
  }

  const handleViewDetails = async (orgRow) => {
    setViewingOrg(orgRow)
    try {
      const res = await fetchAdminOrganizationDetails(orgRow.id)
      if (res?.organization) setViewingOrg(res.organization)
    } catch {
      // Keep basic row fields open on transient error
    }
  }

  const handleConfirmAction = async (organization, actionType, note) => {
    setActionSubmitting(true)
    setActionError('')
    try {
      let res
      if (actionType === 'approve' || actionType === 'reject') {
        res = await decideAdminOrganization(organization.id, {
          action: actionType,
          reason: note,
        })
      } else {
        const nextAccountStatus =
          actionType === 'suspend' ? 'suspended' : 'active'
        res = await updateAdminUserStatus(organization.id, {
          accountStatus: nextAccountStatus,
          reason: note,
        })
      }

      setPendingAction(null)
      setFeedbackBanner({
        title: `Organization ${actionType} completed`,
        message:
          res?.message ||
          `${organization.organizationName || organization.fullName} updated successfully.`,
      })
      await loadOrganizations()
    } catch (error) {
      setActionError(
        error?.message || `Unable to ${actionType} this organization right now.`,
      )
    } finally {
      setActionSubmitting(false)
    }
  }

  return (
    <div className="space-y-6 pb-10">
      <PageHeading
        eyebrow="Admin Workspace"
        title="Organization Management"
        subtitle="Review and approve receiver organizations registered on FoodCircle."
        onBack={() => navigate('/admin/dashboard')}
        backLabel="Back to Admin Overview"
      />

      {/* Distinct Policy Reminder */}
      <div className="flex items-start gap-3 rounded-2xl border border-brand-primary/25 bg-brand-sage/45 px-4 py-3 text-xs text-brand-forest sm:text-sm">
        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-brand-primary" aria-hidden="true" />
        <p>
          <strong>Separate Email &amp; Organization Review:</strong> Email verification confirms the
          inbox only. Organizations still require explicit administrator approval before they can
          request food donations.
        </p>
      </div>

      {/* Action Feedback Banner */}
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
          value={summaryCounts.total}
          note="Receiver accounts"
          tint="bg-brand-cream border-brand-border"
        />
        <AdminSummaryCard
          icon={CheckCircle2}
          label="Approved Organizations"
          value={summaryCounts.approved}
          note="Org review passed"
          tint="bg-brand-sage/55 border-brand-primary/20"
        />
        <AdminSummaryCard
          icon={Clock}
          label="Pending Review"
          value={summaryCounts.pending}
          note="Awaiting admin review"
          tint="bg-brand-yellow/45 border-brand-yellow"
        />
        <AdminSummaryCard
          icon={Ban}
          label="Suspended Organizations"
          value={summaryCounts.suspended}
          note="Account suspended"
          tint="bg-white border-brand-border"
        />
      </div>

      {/* Filters Card */}
      <Card
        title="Filter Organizations"
        subtitle="Filter by search, organization type, approval status, or email verification."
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
            label="Search Organization or Contact"
            placeholder="Org name, contact, email..."
            value={searchInput}
            onChange={(event) => {
              setSearchInput(event.target.value)
              setCurrentPage(1)
            }}
          />
          <Select
            label="Organization Type"
            value={typeFilter}
            onChange={(event) => {
              setTypeFilter(event.target.value)
              setCurrentPage(1)
            }}
            options={ADMIN_ORG_TYPE_FILTER_OPTIONS}
          />
          <Select
            label="Approval Status"
            value={approvalFilter}
            onChange={(event) => {
              const val = event.target.value
              setApprovalFilter(val)
              setCurrentPage(1)
              if (val) {
                setSearchParams({ approvalStatus: val }, { replace: true })
              } else {
                setSearchParams({}, { replace: true })
              }
            }}
            options={ORG_APPROVAL_FILTER_OPTIONS}
          />
          <Select
            label="Email Verification"
            value={verificationFilter}
            onChange={(event) => {
              setVerificationFilter(event.target.value)
              setCurrentPage(1)
            }}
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
            <Button variant="outline" size="sm" onClick={loadOrganizations}>
              Retry
            </Button>
          </div>
        </Card>
      )}

      {/* Organization Table */}
      <Card
        title="Receiver Organizations"
        subtitle={`Showing ${organizations.length} of ${pagination.total} receiver organization${
          pagination.total === 1 ? '' : 's'
        }`}
        padding="none"
      >
        {isLoading ? (
          <div className="py-12">
            <LoadingSpinner label="Loading receiver organizations..." />
          </div>
        ) : organizations.length === 0 ? (
          <div className="p-6">
            <EmptyState
              icon={<Building2 className="h-7 w-7 text-brand-primary" aria-hidden="true" />}
              title="No organizations match your filters"
              description="Try clearing the search query or adjusting the approval, type, and email filters."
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
              <table className="w-full min-w-[1060px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-brand-border bg-brand-cream/75 text-xs font-semibold text-brand-muted">
                    <th className="px-4 py-3.5">Organization Name</th>
                    <th className="px-4 py-3.5">Type</th>
                    <th className="px-4 py-3.5">Contact Person</th>
                    <th className="px-4 py-3.5">Email</th>
                    <th className="px-4 py-3.5">Registered</th>
                    <th className="px-4 py-3.5">Email Verification</th>
                    <th className="px-4 py-3.5">Org Approval</th>
                    <th className="px-4 py-3.5">Account</th>
                    <th className="px-4 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-brand-border bg-white">
                  {organizations.map((org) => {
                    const approvalStatus = org.organizationApprovalStatus || 'not_submitted'
                    const approvalMeta = getOrgApprovalMeta(approvalStatus)
                    const accountMeta = getUserAccountStatusMeta(org.accountStatus)
                    const isSuspended = org.accountStatus === 'suspended'
                    const canApprove =
                      !isSuspended &&
                      (approvalStatus === 'pending' || approvalStatus === 'rejected')
                    const canReject =
                      approvalStatus === 'pending' || approvalStatus === 'approved'

                    return (
                      <tr
                        key={org.id}
                        className="transition-colors hover:bg-brand-cream/40"
                      >
                        <td className="px-4 py-3.5">
                          <p className="font-semibold text-brand-text">
                            {org.organizationName || 'Unnamed Organization'}
                          </p>
                          <p className="text-xs text-brand-muted">
                            {org.address || 'No address provided'}
                          </p>
                        </td>
                        <td className="px-4 py-3.5">
                          <Badge variant="neutral" size="sm">
                            {org.organizationType || 'N/A'}
                          </Badge>
                        </td>
                        <td className="px-4 py-3.5 text-xs font-medium text-brand-text sm:text-sm">
                          {org.fullName}
                        </td>
                        <td className="px-4 py-3.5 text-xs text-brand-muted sm:text-sm">
                          {org.email}
                        </td>
                        <td className="px-4 py-3.5 whitespace-nowrap text-xs text-brand-muted sm:text-sm">
                          {formatDateTimeLabel(org.createdAt)}
                        </td>
                        <td className="px-4 py-3.5">
                          <Badge
                            variant={org.isEmailVerified ? 'primary' : 'warning'}
                            size="sm"
                          >
                            {org.isEmailVerified ? 'Email Verified' : 'Email Pending'}
                          </Badge>
                        </td>
                        <td className="px-4 py-3.5">
                          <Badge variant={approvalMeta.tone} size="sm" dot>
                            {approvalMeta.label}
                          </Badge>
                        </td>
                        <td className="px-4 py-3.5">
                          <Badge variant={accountMeta.tone} size="sm">
                            {accountMeta.label}
                          </Badge>
                        </td>
                        <td className="px-4 py-3.5">
                          <div className="flex flex-wrap items-center justify-end gap-1.5">
                            <Button
                              variant="ghost"
                              size="sm"
                              aria-label={`View details for ${org.organizationName || org.fullName}`}
                              leftIcon={<Eye className="h-3.5 w-3.5" />}
                              onClick={() => handleViewDetails(org)}
                            >
                              View
                            </Button>

                            {canApprove && (
                              <Button
                                variant="primary"
                                size="sm"
                                leftIcon={<CheckCircle2 className="h-3.5 w-3.5" />}
                                onClick={() => {
                                  setActionError('')
                                  setPendingAction({ organization: org, actionType: 'approve' })
                                }}
                              >
                                Approve
                              </Button>
                            )}

                            {canReject && (
                              <Button
                                variant="outline"
                                size="sm"
                                leftIcon={<XCircle className="h-3.5 w-3.5 text-red-600" />}
                                onClick={() => {
                                  setActionError('')
                                  setPendingAction({ organization: org, actionType: 'reject' })
                                }}
                              >
                                Reject
                              </Button>
                            )}

                            {isSuspended ? (
                              <Button
                                variant="secondary"
                                size="sm"
                                leftIcon={<ShieldCheck className="h-3.5 w-3.5" />}
                                onClick={() => {
                                  setActionError('')
                                  setPendingAction({
                                    organization: org,
                                    actionType: 'reactivate',
                                  })
                                }}
                              >
                                Reactivate
                              </Button>
                            ) : (
                              <Button
                                variant="danger"
                                size="sm"
                                leftIcon={<ShieldOff className="h-3.5 w-3.5" />}
                                onClick={() => {
                                  setActionError('')
                                  setPendingAction({ organization: org, actionType: 'suspend' })
                                }}
                              >
                                Suspend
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

            {pagination.totalPages > 1 && (
              <div className="flex flex-col gap-3 border-t border-brand-border bg-brand-cream/40 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-xs text-brand-muted sm:text-sm">
                  Page <strong className="text-brand-text">{pagination.page}</strong> of{' '}
                  <strong className="text-brand-text">{pagination.totalPages}</strong> (
                  {pagination.total} organizations)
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

      <OrganizationDetailsModal
        organization={viewingOrg}
        isOpen={Boolean(viewingOrg)}
        onClose={() => setViewingOrg(null)}
        onTriggerAction={(organization, actionType) => {
          setActionError('')
          setPendingAction({ organization, actionType })
        }}
      />

      <OrganizationActionModal
        organization={pendingAction?.organization}
        actionType={pendingAction?.actionType}
        isOpen={Boolean(pendingAction)}
        isSubmitting={actionSubmitting}
        serverError={actionError}
        onClose={() => {
          setPendingAction(null)
          setActionError('')
        }}
        onConfirm={handleConfirmAction}
      />
    </div>
  )
}
