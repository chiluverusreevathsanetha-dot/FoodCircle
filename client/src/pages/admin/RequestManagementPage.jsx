import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  AlertTriangle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Clock,
  Eye,
  RotateCcw,
  ShieldCheck,
  XCircle,
} from 'lucide-react'
import {
  AdminSummaryCard,
  RequestMonitorDetailsModal,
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
  ADMIN_PICKUP_STATUS_FILTER_OPTIONS,
  fetchAdminRequests,
  getPickupStatusMeta,
  getRequestStatusMeta,
  REQUEST_STATUS_FILTER_OPTIONS,
} from '../../services'
import { formatDateTimeLabel } from '../../utils'

const PAGE_SIZE = 10

/**
 * FoodCircle Admin Request Management page providing strictly read-only visibility
 * backed by GET /api/v1/admin/requests.
 */
export default function RequestManagementPage() {
  const navigate = useNavigate()

  const [requests, setRequests] = useState([])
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
    pending: 0,
    approved: 0,
    completed: 0,
    rejected: 0,
  })

  const [statusFilter, setStatusFilter] = useState('')
  const [pickupStatusFilter, setPickupStatusFilter] = useState('')
  const [dateFilter, setDateFilter] = useState('')
  const [currentPage, setCurrentPage] = useState(1)

  const [isLoading, setIsLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState('')
  const [viewingRequest, setViewingRequest] = useState(null)

  const loadRequests = useCallback(async () => {
    setIsLoading(true)
    setErrorMessage('')
    try {
      const [listRes, totalRes, pendingRes, approvedRes, completedRes, rejectedRes] =
        await Promise.all([
          fetchAdminRequests({
            page: currentPage,
            limit: PAGE_SIZE,
            status: statusFilter,
            pickupStatus: pickupStatusFilter,
            date: dateFilter,
          }),
          fetchAdminRequests({ page: 1, limit: 1 }),
          fetchAdminRequests({ page: 1, limit: 1, status: 'pending' }),
          fetchAdminRequests({ page: 1, limit: 1, status: 'approved' }),
          fetchAdminRequests({ page: 1, limit: 1, status: 'completed' }),
          fetchAdminRequests({ page: 1, limit: 1, status: 'rejected' }),
        ])

      setRequests(Array.isArray(listRes?.requests) ? listRes.requests : [])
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
        pending: pendingRes?.pagination?.total ?? 0,
        approved: approvedRes?.pagination?.total ?? 0,
        completed: completedRes?.pagination?.total ?? 0,
        rejected: rejectedRes?.pagination?.total ?? 0,
      })
    } catch (error) {
      setErrorMessage(
        error?.message || 'Unable to load food request records from the server.',
      )
    } finally {
      setIsLoading(false)
    }
  }, [currentPage, statusFilter, pickupStatusFilter, dateFilter])

  useEffect(() => {
    let active = true
    Promise.resolve().then(() => {
      if (active) loadRequests()
    })
    return () => {
      active = false
    }
  }, [loadRequests])

  const hasActiveFilters =
    Boolean(statusFilter) || Boolean(pickupStatusFilter) || Boolean(dateFilter)

  const handleResetFilters = () => {
    setStatusFilter('')
    setPickupStatusFilter('')
    setDateFilter('')
    setCurrentPage(1)
  }

  return (
    <div className="space-y-6 pb-10">
      <PageHeading
        eyebrow="Admin Workspace"
        title="Request Management"
        subtitle="Read-only monitoring of receiver food requests and donor-controlled allocations."
        onBack={() => navigate('/admin/dashboard')}
        backLabel="Back to Admin Overview"
      />

      {/* Governance Rule Notice */}
      <div className="flex items-start gap-3 rounded-2xl border border-brand-primary/25 bg-brand-sage/45 px-4 py-3 text-xs text-brand-forest sm:text-sm">
        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-brand-primary" aria-hidden="true" />
        <p>
          <strong>Read-Only Request Oversight:</strong> Administrators monitor request fairness
          and pickup progression, but cannot submit food requests, reserve portions, or override
          donor allocation decisions.
        </p>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <AdminSummaryCard
          icon={ClipboardList}
          label="Total Requests"
          value={summaryCounts.total}
          note="All submissions"
          tint="bg-brand-cream border-brand-border"
        />
        <AdminSummaryCard
          icon={Clock}
          label="Pending"
          value={summaryCounts.pending}
          note="Awaiting donor"
          tint="bg-brand-yellow/45 border-brand-yellow"
        />
        <AdminSummaryCard
          icon={CheckCircle2}
          label="Approved"
          value={summaryCounts.approved}
          note="Reserved by donor"
          tint="bg-brand-sage/55 border-brand-primary/20"
        />
        <AdminSummaryCard
          icon={XCircle}
          label="Rejected"
          value={summaryCounts.rejected}
          note="Declined by donor"
          tint="bg-white border-brand-border"
        />
        <AdminSummaryCard
          icon={CheckCircle2}
          label="Completed"
          value={summaryCounts.completed}
          note="Handed over"
          tint="bg-brand-cream border-brand-border"
        />
      </div>

      {/* Filters Card */}
      <Card
        title="Filter Requests"
        subtitle="Filter food requests by request status, pickup progress, or submission date."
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
            label="Request Status"
            value={statusFilter}
            onChange={(event) => {
              setStatusFilter(event.target.value)
              setCurrentPage(1)
            }}
            options={REQUEST_STATUS_FILTER_OPTIONS}
          />
          <Select
            label="Pickup Progress"
            value={pickupStatusFilter}
            onChange={(event) => {
              setPickupStatusFilter(event.target.value)
              setCurrentPage(1)
            }}
            options={[
              { value: '', label: 'All Pickup Stages' },
              { value: 'not_scheduled', label: 'Not Scheduled' },
              ...ADMIN_PICKUP_STATUS_FILTER_OPTIONS.filter((opt) => opt.value !== ''),
            ]}
          />
          <Input
            label="Request Date"
            type="date"
            value={dateFilter}
            onChange={(event) => {
              setDateFilter(event.target.value)
              setCurrentPage(1)
            }}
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
            <Button variant="outline" size="sm" onClick={loadRequests}>
              Retry
            </Button>
          </div>
        </Card>
      )}

      {/* Requests Table */}
      <Card
        title="Monitored Food Requests"
        subtitle={`Showing ${requests.length} of ${pagination.total} request${
          pagination.total === 1 ? '' : 's'
        }`}
        padding="none"
      >
        {isLoading ? (
          <div className="py-12">
            <LoadingSpinner label="Loading platform food requests..." />
          </div>
        ) : requests.length === 0 ? (
          <div className="p-6">
            <EmptyState
              icon={<ClipboardList className="h-7 w-7 text-brand-primary" aria-hidden="true" />}
              title="No requests match your filters"
              description="Try clearing the date or status filters to inspect all recorded food requests."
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
              <table className="w-full min-w-[1040px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-brand-border bg-brand-cream/75 text-xs font-semibold text-brand-muted">
                    <th className="px-4 py-3.5">Food Donation</th>
                    <th className="px-4 py-3.5">Receiver Organization</th>
                    <th className="px-4 py-3.5">Requested / Approved</th>
                    <th className="px-4 py-3.5">Beneficiaries</th>
                    <th className="px-4 py-3.5">Preferred Pickup</th>
                    <th className="px-4 py-3.5">Status</th>
                    <th className="px-4 py-3.5">Pickup Progress</th>
                    <th className="px-4 py-3.5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-brand-border bg-white">
                  {requests.map((req) => {
                    const reqMeta = getRequestStatusMeta(req.status)
                    const pickupMeta = getPickupStatusMeta(req.pickupStatus)
                    const unit = req.donation?.unit || 'units'

                    return (
                      <tr
                        key={req.id}
                        className="transition-colors hover:bg-brand-cream/40"
                      >
                        <td className="px-4 py-3.5">
                          <p className="font-semibold text-brand-text">
                            {req.donation?.foodName || 'Food Donation'}
                          </p>
                          <p className="text-xs text-brand-muted">
                            Donor:{' '}
                            {req.donation?.donor?.organizationName ||
                              req.donation?.donor?.fullName ||
                              'Verified Donor'}
                          </p>
                        </td>
                        <td className="px-4 py-3.5">
                          <p className="font-semibold text-brand-text">
                            {req.receiver?.organizationName ||
                              req.receiver?.fullName ||
                              'Receiver'}
                          </p>
                          <p className="text-xs text-brand-muted">
                            {req.receiver?.organizationType || 'Organization'}
                          </p>
                        </td>
                        <td className="px-4 py-3.5 whitespace-nowrap text-xs font-semibold text-brand-forest tabular-nums sm:text-sm">
                          {req.requestedQuantity} {unit}{' '}
                          <span className="font-normal text-brand-muted">
                            ({req.approvedQuantity ?? 0} appr.)
                          </span>
                        </td>
                        <td className="px-4 py-3.5 whitespace-nowrap text-xs font-semibold text-brand-text tabular-nums sm:text-sm">
                          {req.beneficiaryCount} people
                        </td>
                        <td className="px-4 py-3.5 whitespace-nowrap text-xs text-brand-muted sm:text-sm">
                          {formatDateTimeLabel(req.preferredPickupTime)}
                        </td>
                        <td className="px-4 py-3.5">
                          <Badge variant={reqMeta.tone} size="sm" dot>
                            {reqMeta.label}
                          </Badge>
                        </td>
                        <td className="px-4 py-3.5">
                          <Badge variant={pickupMeta.tone} size="sm">
                            {pickupMeta.label}
                          </Badge>
                        </td>
                        <td className="px-4 py-3.5 text-right">
                          <Button
                            variant="ghost"
                            size="sm"
                            leftIcon={<Eye className="h-3.5 w-3.5" />}
                            onClick={() => setViewingRequest(req)}
                          >
                            Inspect
                          </Button>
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
                  {pagination.total} requests)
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

      <RequestMonitorDetailsModal
        request={viewingRequest}
        isOpen={Boolean(viewingRequest)}
        onClose={() => setViewingRequest(null)}
      />
    </div>
  )
}
