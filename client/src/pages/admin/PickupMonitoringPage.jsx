import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  AlertTriangle,
  CalendarClock,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Eye,
  RotateCcw,
  ShieldCheck,
  Truck,
} from 'lucide-react'
import {
  AdminSummaryCard,
  PickupMonitorDetailsModal,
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
  fetchAdminPickupDetails,
  fetchAdminPickups,
  formatTransportLabel,
  getPickupStatusMeta,
} from '../../services'
import { formatDateTimeLabel } from '../../utils'

const PAGE_SIZE = 10

/**
 * FoodCircle Admin Pickup Monitoring page backed by GET /api/v1/admin/pickups endpoints.
 */
export default function PickupMonitoringPage() {
  const navigate = useNavigate()

  const [pickups, setPickups] = useState([])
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
    scheduled: 0,
    inProgress: 0,
    handedOver: 0,
    failed: 0,
  })

  const [statusFilter, setStatusFilter] = useState('')
  const [dateField, setDateField] = useState('scheduledPickupTime')
  const [dateFilter, setDateFilter] = useState('')
  const [currentPage, setCurrentPage] = useState(1)

  const [isLoading, setIsLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState('')
  const [viewingPickup, setViewingPickup] = useState(null)

  const loadPickups = useCallback(async () => {
    setIsLoading(true)
    setErrorMessage('')
    try {
      const [listRes, totalRes, scheduledRes, inProgressRes, handedOverRes, failedRes] =
        await Promise.all([
          fetchAdminPickups({
            page: currentPage,
            limit: PAGE_SIZE,
            status: statusFilter,
            dateField,
            date: dateFilter,
          }),
          fetchAdminPickups({ page: 1, limit: 1 }),
          fetchAdminPickups({ page: 1, limit: 1, status: 'scheduled' }),
          fetchAdminPickups({ page: 1, limit: 1, status: 'in_progress' }),
          fetchAdminPickups({ page: 1, limit: 1, status: 'handed_over' }),
          fetchAdminPickups({ page: 1, limit: 1, status: 'failed' }),
        ])

      setPickups(Array.isArray(listRes?.pickups) ? listRes.pickups : [])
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
        scheduled: scheduledRes?.pagination?.total ?? 0,
        inProgress: inProgressRes?.pagination?.total ?? 0,
        handedOver: handedOverRes?.pagination?.total ?? 0,
        failed: failedRes?.pagination?.total ?? 0,
      })
    } catch (error) {
      setErrorMessage(
        error?.message || 'Unable to load pickup events from the server.',
      )
    } finally {
      setIsLoading(false)
    }
  }, [currentPage, statusFilter, dateField, dateFilter])

  useEffect(() => {
    let active = true
    Promise.resolve().then(() => {
      if (active) loadPickups()
    })
    return () => {
      active = false
    }
  }, [loadPickups])

  const hasActiveFilters = Boolean(statusFilter) || Boolean(dateFilter)

  const handleResetFilters = () => {
    setStatusFilter('')
    setDateField('scheduledPickupTime')
    setDateFilter('')
    setCurrentPage(1)
  }

  const handleInspectPickup = async (row) => {
    setViewingPickup(row)
    try {
      const res = await fetchAdminPickupDetails(row.id)
      if (res?.pickup) setViewingPickup(res.pickup)
    } catch {
      // Keep row state open if detail fetch fails
    }
  }

  return (
    <div className="space-y-6 pb-10">
      <PageHeading
        eyebrow="Admin Workspace"
        title="Pickup Monitoring"
        subtitle="Monitor scheduled collections, active food handovers, and confirmation status."
        onBack={() => navigate('/admin/dashboard')}
        backLabel="Back to Admin Overview"
      />

      {/* Governance Notice */}
      <div className="flex items-start gap-3 rounded-2xl border border-brand-primary/25 bg-brand-sage/45 px-4 py-3 text-xs text-brand-forest sm:text-sm">
        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-brand-primary" aria-hidden="true" />
        <p>
          <strong>Read-Only Handover Oversight:</strong> Exact pickup addresses remain privacy
          masked to locality level, donor transport choices cannot be altered, and admins cannot
          confirm handovers on behalf of donors or receivers.
        </p>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <AdminSummaryCard
          icon={Truck}
          label="Total Pickups"
          value={summaryCounts.total}
          note="All pickup events"
          tint="bg-brand-cream border-brand-border"
        />
        <AdminSummaryCard
          icon={CalendarClock}
          label="Scheduled"
          value={summaryCounts.scheduled}
          note="Planned collections"
          tint="bg-white border-brand-border"
        />
        <AdminSummaryCard
          icon={Clock}
          label="In Progress"
          value={summaryCounts.inProgress}
          note="Active transit"
          tint="bg-brand-yellow/45 border-brand-yellow"
        />
        <AdminSummaryCard
          icon={CheckCircle2}
          label="Handed Over"
          value={summaryCounts.handedOver}
          note="Two-party verified"
          tint="bg-brand-sage/55 border-brand-primary/20"
        />
        <AdminSummaryCard
          icon={AlertTriangle}
          label="Failed / Disputed"
          value={summaryCounts.failed}
          note="Requires review"
          tint="bg-red-50/75 border-red-200"
        />
      </div>

      {/* Filters Card */}
      <Card
        title="Filter Pickups"
        subtitle="Filter pickup events by lifecycle status or date."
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
            label="Pickup Status"
            value={statusFilter}
            onChange={(event) => {
              setStatusFilter(event.target.value)
              setCurrentPage(1)
            }}
            options={ADMIN_PICKUP_STATUS_FILTER_OPTIONS}
          />
          <Select
            label="Date Field"
            value={dateField}
            onChange={(event) => {
              setDateField(event.target.value)
              setCurrentPage(1)
            }}
            options={[
              { value: 'scheduledPickupTime', label: 'Scheduled Pickup Time' },
              { value: 'createdAt', label: 'Event Created Date' },
            ]}
          />
          <Input
            label="Date"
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
            <Button variant="outline" size="sm" onClick={loadPickups}>
              Retry
            </Button>
          </div>
        </Card>
      )}

      {/* Pickups Table */}
      <Card
        title="Pickup Events"
        subtitle={`Showing ${pickups.length} of ${pagination.total} pickup${
          pagination.total === 1 ? '' : 's'
        }`}
        padding="none"
      >
        {isLoading ? (
          <div className="py-12">
            <LoadingSpinner label="Loading pickup monitoring events..." />
          </div>
        ) : pickups.length === 0 ? (
          <div className="p-6">
            <EmptyState
              icon={<Truck className="h-7 w-7 text-brand-primary" aria-hidden="true" />}
              title="No pickup events match your filters"
              description="Try clearing the date or status filters to inspect all scheduled pickups."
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
                    <th className="px-4 py-3.5">Donation</th>
                    <th className="px-4 py-3.5">Donor</th>
                    <th className="px-4 py-3.5">Receiver Org</th>
                    <th className="px-4 py-3.5">Allocated Qty</th>
                    <th className="px-4 py-3.5">Scheduled Time</th>
                    <th className="px-4 py-3.5">Transportation</th>
                    <th className="px-4 py-3.5">Handover Confirmations</th>
                    <th className="px-4 py-3.5">Status</th>
                    <th className="px-4 py-3.5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-brand-border bg-white">
                  {pickups.map((item) => {
                    const statusMeta = getPickupStatusMeta(item.status)
                    const unit = item.donation?.unit || 'units'
                    const donorName =
                      item.donor?.organizationName || item.donor?.fullName || 'Donor'
                    const receiverName =
                      item.receiver?.organizationName ||
                      item.receiver?.fullName ||
                      'Receiver'
                    const donorOk = Boolean(item.handoverConfirmation?.donorConfirmed)
                    const receiverOk = Boolean(
                      item.handoverConfirmation?.receiverConfirmed,
                    )

                    return (
                      <tr
                        key={item.id}
                        className="transition-colors hover:bg-brand-cream/40"
                      >
                        <td className="px-4 py-3.5 font-semibold text-brand-text">
                          {item.donation?.foodName || 'Food Donation'}
                        </td>
                        <td className="px-4 py-3.5 text-xs font-medium text-brand-text sm:text-sm">
                          {donorName}
                        </td>
                        <td className="px-4 py-3.5 text-xs font-medium text-brand-text sm:text-sm">
                          {receiverName}
                        </td>
                        <td className="px-4 py-3.5 whitespace-nowrap text-xs font-semibold text-brand-forest tabular-nums sm:text-sm">
                          {item.request?.approvedQuantity ??
                            item.donation?.reservedQuantity ??
                            0}{' '}
                          {unit}
                        </td>
                        <td className="px-4 py-3.5 whitespace-nowrap text-xs text-brand-muted sm:text-sm">
                          {formatDateTimeLabel(item.scheduledPickupTime)}
                        </td>
                        <td className="px-4 py-3.5 text-xs text-brand-muted sm:text-sm">
                          {formatTransportLabel(item.transportationMethod)}
                        </td>
                        <td className="px-4 py-3.5 text-xs text-brand-muted">
                          Donor: <strong>{donorOk ? 'Yes' : 'No'}</strong> · Receiver:{' '}
                          <strong>{receiverOk ? 'Yes' : 'No'}</strong>
                        </td>
                        <td className="px-4 py-3.5">
                          <Badge variant={statusMeta.tone} size="sm" dot>
                            {statusMeta.label}
                          </Badge>
                        </td>
                        <td className="px-4 py-3.5 text-right">
                          <Button
                            variant="ghost"
                            size="sm"
                            leftIcon={<Eye className="h-3.5 w-3.5" />}
                            onClick={() => handleInspectPickup(item)}
                          >
                            View Details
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
                  {pagination.total} pickups)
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

      <PickupMonitorDetailsModal
        pickup={viewingPickup}
        isOpen={Boolean(viewingPickup)}
        onClose={() => setViewingPickup(null)}
      />
    </div>
  )
}
