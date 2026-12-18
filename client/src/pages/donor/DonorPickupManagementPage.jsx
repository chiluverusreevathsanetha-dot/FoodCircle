import { useCallback, useEffect, useMemo, useState } from 'react'
import { useNavigate, useOutletContext } from 'react-router-dom'
import {
  AlertCircle,
  AlertTriangle,
  Building2,
  Calendar,
  CalendarCheck2,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Eye,
  MapPin,
  Package,
  PackageCheck,
  RefreshCw,
  Search,
  Star,
  Truck,
  XCircle,
} from 'lucide-react'
import {
  Badge,
  Button,
  Card,
  EmptyState,
  HandoverReviewsSection,
  Input,
  LoadingSpinner,
  PageHeading,
  ReviewModal,
  SchedulePickupModal,
  Select,
} from '../../components/common'
import {
  PickupActionModal,
  PickupDetailsModal,
} from '../../components/donor'
import {
  confirmPickupHandover,
  fetchIncomingRequestsForDonor,
  fetchMySubmittedReviews,
  fetchPickupById,
  fetchPickups,
  formatCategoryLabel,
  formatTransportLabel,
  formatUnitLabel,
  getDonationThumbnail,
  getPickupStatusMeta,
  PICKUP_STATUS_FILTER_OPTIONS,
  schedulePickupEvent,
  updatePickupLifecycleStatus,
} from '../../services'
import { formatDateTimeLabel } from '../../utils'

const PAGE_LIMIT = 9

/**
 * FoodCircle Donor Pickup Management page backed by /api/v1/pickups and /api/v1/requests/incoming.
 */
export default function DonorPickupManagementPage() {
  const navigate = useNavigate()
  const { headerSearch = '', setHeaderSearch } = useOutletContext() || {}
  const [evaluatedAt] = useState(() => Date.now())

  const [pickups, setPickups] = useState([])
  const [summary, setSummary] = useState({
    total: 0,
    scheduled: 0,
    in_progress: 0,
    picked_up: 0,
    handed_over: 0,
    failed: 0,
    cancelled: 0,
  })
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    limit: PAGE_LIMIT,
    totalPages: 1,
    hasNextPage: false,
    hasPrevPage: false,
  })
  const [unscheduledApproved, setUnscheduledApproved] = useState([])

  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [page, setPage] = useState(1)

  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [actionNotice, setActionNotice] = useState('')

  const [detailsPickup, setDetailsPickup] = useState(null)
  const [submittedReviewsMap, setSubmittedReviewsMap] = useState({})
  const [reviewTarget, setReviewTarget] = useState(null)
  const [reviewsRefreshKey, setReviewsRefreshKey] = useState(0)
  const [scheduleModal, setScheduleModal] = useState({
    request: null,
    submitting: false,
    error: '',
  })
  const [actionModal, setActionModal] = useState({
    pickup: null,
    actionType: null,
    submitting: false,
    error: '',
    handoverResult: null,
  })

  const loadData = useCallback(async () => {
    setIsLoading(true)
    setLoadError('')
    try {
      const [pickupsRes, approvedReqRes, submittedRevRes] = await Promise.all([
        fetchPickups({
          page,
          limit: PAGE_LIMIT,
          status: statusFilter,
          sort: 'newest',
        }),
        fetchIncomingRequestsForDonor({
          status: 'approved',
          page: 1,
          limit: 50,
          sort: 'newest',
        }),
        fetchMySubmittedReviews({ page: 1, limit: 50 }).catch(() => null),
      ])

      const nextReviewMap = {}
      const submittedList = Array.isArray(submittedRevRes?.reviews)
        ? submittedRevRes.reviews
        : []
      for (const rev of submittedList) {
        if (rev?.requestId) {
          nextReviewMap[rev.requestId] = rev
        }
      }
      setSubmittedReviewsMap(nextReviewMap)

      const pickupList = Array.isArray(pickupsRes?.pickups)
        ? pickupsRes.pickups
        : []
      const reqList = Array.isArray(approvedReqRes?.requests)
        ? approvedReqRes.requests
        : []

      const scheduledRequestIds = new Set(
        pickupList
          .filter((p) => !['failed', 'cancelled'].includes(p.status))
          .map((p) => p.request?.id)
          .filter(Boolean),
      )

      const readyToSchedule = reqList.filter(
        (reqItem) =>
          reqItem.pickupStatus === 'not_scheduled' &&
          !scheduledRequestIds.has(reqItem.id) &&
          ['available', 'partially_reserved', 'reserved'].includes(
            reqItem.donation?.status,
          ),
      )

      setPickups(pickupList)
      setSummary(
        pickupsRes?.summary || {
          total: pickupsRes?.pagination?.total || pickupList.length,
          scheduled: 0,
          in_progress: 0,
          picked_up: 0,
          handed_over: 0,
          failed: 0,
          cancelled: 0,
        },
      )
      setPagination(
        pickupsRes?.pagination || {
          total: pickupList.length,
          page,
          limit: PAGE_LIMIT,
          totalPages: 1,
          hasNextPage: false,
          hasPrevPage: false,
        },
      )
      setUnscheduledApproved(readyToSchedule)
    } catch (error) {
      setLoadError(
        error?.message || 'Unable to load donor pickup schedules right now.',
      )
    } finally {
      setIsLoading(false)
    }
  }, [page, statusFilter])

  useEffect(() => {
    let active = true
    Promise.resolve().then(() => {
      if (active) loadData()
    })
    return () => {
      active = false
    }
  }, [loadData])

  const openPickupDetails = async (item) => {
    setDetailsPickup(item)
    try {
      const fresh = await fetchPickupById(item.id)
      if (fresh?.pickup) {
        setDetailsPickup(fresh.pickup)
      }
    } catch {
      // Keep initial item if background refresh fails
    }
  }

  const handleScheduleSubmit = async (payload) => {
    if (scheduleModal.submitting) return
    setScheduleModal((prev) => ({ ...prev, submitting: true, error: '' }))
    try {
      const response = await schedulePickupEvent(payload)
      setScheduleModal({ request: null, submitting: false, error: '' })
      setActionNotice(
        `Pickup scheduled for "${response?.pickup?.donation?.foodName || 'donation'}".`,
      )
      loadData()
    } catch (error) {
      setScheduleModal((prev) => ({
        ...prev,
        submitting: false,
        error:
          error?.message || 'Unable to schedule pickup with current details.',
      }))
      if (error?.status === 409) {
        loadData()
      }
    }
  }

  const handleConfirmAction = async (target, actionType, payload) => {
    if (!target || actionModal.submitting) return
    setActionModal((prev) => ({ ...prev, submitting: true, error: '' }))

    try {
      if (actionType === 'handover') {
        const res = await confirmPickupHandover(target.id, {
          ...(payload.notes ? { notes: payload.notes } : {}),
        })
        setActionModal((prev) => ({
          ...prev,
          submitting: false,
          handoverResult: {
            completed: Boolean(res?.completed),
            message: res?.message || 'Donor handover confirmation recorded.',
          },
        }))
        setActionNotice(
          res?.message || 'Donor handover confirmation recorded.',
        )
        loadData()
        return
      }

      const targetStatus = actionType === 'cancel' ? 'cancelled' : actionType
      await updatePickupLifecycleStatus(target.id, {
        status: targetStatus,
        ...(payload.notes ? { notes: payload.notes } : {}),
        ...(payload.actualPickupTime
          ? { actualPickupTime: payload.actualPickupTime }
          : {}),
      })

      setActionModal({
        pickup: null,
        actionType: null,
        submitting: false,
        error: '',
        handoverResult: null,
      })
      setActionNotice(
        `Updated pickup status for "${target.donation?.foodName || 'donation'}" to "${getPickupStatusMeta(targetStatus).label}".`,
      )
      loadData()
    } catch (error) {
      setActionModal((prev) => ({
        ...prev,
        submitting: false,
        error:
          error?.message || 'Unable to update pickup status right now.',
      }))
      loadData()
    }
  }

  const effectiveSearch = (searchQuery.trim() || headerSearch.trim()).toLowerCase()

  const visiblePickups = useMemo(() => {
    if (!effectiveSearch) return pickups
    return pickups.filter((item) => {
      const foodName = (item.donation?.foodName || '').toLowerCase()
      const orgName = (item.receiver?.organizationName || '').toLowerCase()
      return (
        foodName.includes(effectiveSearch) || orgName.includes(effectiveSearch)
      )
    })
  }, [pickups, effectiveSearch])

  const summaryCards = [
    {
      id: 'scheduled',
      label: 'Scheduled Pickups',
      value: summary.scheduled || 0,
      icon: CalendarCheck2,
      tint: 'bg-brand-cream border-brand-border',
    },
    {
      id: 'active-transit',
      label: 'In Progress / Picked Up',
      value: (summary.in_progress || 0) + (summary.picked_up || 0),
      icon: Clock,
      tint: 'bg-brand-yellow/45 border-brand-forest/15',
    },
    {
      id: 'handed-over',
      label: 'Completed Handovers',
      value: summary.handed_over || 0,
      icon: CheckCircle2,
      tint: 'bg-brand-sage/60 border-brand-primary/20',
    },
    {
      id: 'cancelled-failed',
      label: 'Cancelled / Failed',
      value: (summary.cancelled || 0) + (summary.failed || 0),
      icon: XCircle,
      tint: 'bg-white border-brand-border',
    },
  ]

  const hasActiveFilters =
    Boolean(searchQuery.trim()) ||
    Boolean(headerSearch.trim()) ||
    Boolean(statusFilter)

  const handleResetFilters = () => {
    setSearchQuery('')
    setHeaderSearch?.('')
    setStatusFilter('')
    setPage(1)
  }

  return (
    <div className="space-y-6 pb-10">
      <PageHeading
        eyebrow="Approved Allocations"
        title="Pickup Management"
        subtitle="Schedule approved collections, track transit status, and confirm physical handovers."
        onBack={() => navigate('/donor/dashboard')}
        backLabel="Back to Overview"
        actions={
          <Button
            variant="outline"
            size="sm"
            leftIcon={<RefreshCw className="h-4 w-4" />}
            onClick={loadData}
          >
            Refresh
          </Button>
        }
      />

      {actionNotice && (
        <div
          role="status"
          className="flex items-center justify-between gap-3 rounded-2xl border border-brand-primary/25 bg-brand-sage/65 px-4 py-3 text-xs font-medium text-brand-forest sm:text-sm"
        >
          <span>{actionNotice}</span>
          <button
            type="button"
            onClick={() => setActionNotice('')}
            className="shrink-0 text-xs font-bold underline hover:no-underline cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Summary Cards */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-semibold text-brand-muted">
            Pickup Summary
          </h2>
          <span className="text-xs text-brand-muted">
            Two-party confirmation completes handover
          </span>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {summaryCards.map((card) => {
            const Icon = card.icon
            return (
              <Card
                key={card.id}
                padding="none"
                hoverable
                className={`p-5 ${card.tint}`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-2 text-sm font-medium text-brand-text">
                    <Icon className="h-4 w-4 shrink-0 text-brand-muted" aria-hidden="true" />
                    <span>{card.label}</span>
                  </span>
                </div>
                <p className="mt-3 text-3xl font-bold tracking-tight tabular-nums text-brand-forest">
                  {card.value}
                </p>
              </Card>
            )
          })}
        </div>
      </section>

      {/* Approved Requests Awaiting Pickup Scheduling */}
      {unscheduledApproved.length > 0 && (
        <Card
          title="Approved Requests Ready to Schedule"
          subtitle="Coordinate pickup timing for approved food requests that do not yet have a PickupEvent"
          className="border-brand-primary/25 bg-brand-cream/55"
        >
          <div className="grid gap-3 md:grid-cols-2">
            {unscheduledApproved.map((reqItem) => {
              const donation = reqItem.donation || {}
              const unitLabel = formatUnitLabel(donation.unit)
              const deadlineMs = Date.parse(donation.safetyDeadline || '')
              const expired =
                !Number.isFinite(deadlineMs) || deadlineMs <= evaluatedAt

              return (
                <div
                  key={reqItem.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-brand-border bg-white p-4"
                >
                  <div className="min-w-0 flex-1 space-y-1">
                    <p className="truncate text-sm font-bold text-brand-forest">
                      {donation.foodName || 'Approved Donation'}
                    </p>
                    <p className="truncate text-xs text-brand-muted">
                      Receiver:{' '}
                      <strong className="text-brand-text">
                        {reqItem.receiver?.organizationName || 'Organization'}
                      </strong>{' '}
                      · Allocated {reqItem.approvedQuantity} {unitLabel}
                    </p>
                    <p className="text-xs text-brand-muted">
                      Preferred: {formatDateTimeLabel(reqItem.preferredPickupTime)}
                    </p>
                  </div>
                  <Button
                    variant="primary"
                    size="sm"
                    disabled={expired}
                    leftIcon={<CalendarCheck2 className="h-3.5 w-3.5" />}
                    onClick={() =>
                      setScheduleModal({
                        request: reqItem,
                        submitting: false,
                        error: '',
                      })
                    }
                  >
                    {expired ? 'Safety Deadline Passed' : 'Schedule Pickup'}
                  </Button>
                </div>
              )
            })}
          </div>
        </Card>
      )}

      {/* Filters */}
      <Card padding="sm" className="bg-brand-cream/40">
        <div className="grid gap-3 md:grid-cols-12">
          <div className="md:col-span-7">
            <Input
              aria-label="Filter visible pickups by donation or organization"
              placeholder="Filter current page by food donation or receiver..."
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              leftIcon={<Search className="h-4 w-4" aria-hidden="true" />}
            />
          </div>

          <div className="md:col-span-5">
            <Select
              aria-label="Filter by pickup status"
              value={statusFilter}
              onChange={(event) => {
                setStatusFilter(event.target.value)
                setPage(1)
              }}
              options={PICKUP_STATUS_FILTER_OPTIONS}
            />
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-brand-muted">
          <span>
            Showing <strong>{visiblePickups.length}</strong> on this page (
            {pagination.total} total pickups)
          </span>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={handleResetFilters}
              className="font-semibold text-brand-primary hover:underline cursor-pointer"
            >
              Clear filters
            </button>
          )}
        </div>
      </Card>

      {/* Main Content */}
      {isLoading ? (
        <Card className="bg-white py-14">
          <LoadingSpinner size="lg" label="Loading pickup schedules..." />
        </Card>
      ) : loadError ? (
        <EmptyState
          icon={<AlertCircle className="h-7 w-7 text-red-600" aria-hidden="true" />}
          title="Unable to load pickups"
          description={loadError}
          action={
            <Button variant="primary" size="sm" onClick={loadData}>
              Retry
            </Button>
          }
        />
      ) : visiblePickups.length === 0 ? (
        <EmptyState
          icon={<Truck className="h-7 w-7 text-brand-primary" aria-hidden="true" />}
          title={
            hasActiveFilters
              ? 'No pickups match your filters'
              : 'No pickups scheduled yet'
          }
          description={
            hasActiveFilters
              ? 'Try clearing your filter or selecting a different pickup status.'
              : 'Approve incoming requests and schedule pickups to coordinate handovers here.'
          }
          action={
            hasActiveFilters ? (
              <Button variant="secondary" size="sm" onClick={handleResetFilters}>
                Reset Filters
              </Button>
            ) : (
              <Button
                variant="primary"
                size="sm"
                onClick={() => navigate('/donor/requests')}
              >
                View Incoming Requests
              </Button>
            )
          }
        />
      ) : (
        <>
          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {visiblePickups.map((item) => {
              const donation = item.donation || {}
              const request = item.request || {}
              const receiver = item.receiver || {}
              const confirmation = item.handoverConfirmation || {}
              const unitLabel = formatUnitLabel(donation.unit)
              const statusMeta = getPickupStatusMeta(item.status)

              const isTerminal = ['handed_over', 'cancelled', 'failed'].includes(
                item.status,
              )
              const canMarkInProgress = item.status === 'scheduled'
              const canMarkPickedUp = ['scheduled', 'in_progress'].includes(
                item.status,
              )
              const canDonorConfirmHandover =
                !isTerminal && !confirmation.donorConfirmed
              const canCancel = ['scheduled', 'in_progress'].includes(
                item.status,
              )
              const existingReview = request.id
                ? submittedReviewsMap[request.id] || null
                : null
              const canLeaveReview =
                item.status === 'handed_over' &&
                request.status === 'completed' &&
                !existingReview

              return (
                <Card
                  key={item.id}
                  padding="none"
                  hoverable
                  className="group flex flex-col overflow-hidden bg-white"
                >
                  <div className="relative overflow-hidden">
                    <img
                      src={getDonationThumbnail(donation)}
                      alt={donation.foodName || 'Food donation'}
                      loading="lazy"
                      decoding="async"
                      className="aspect-16/10 w-full object-cover"
                    />
                    {donation.category && (
                      <span className="absolute left-3 top-3 rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-semibold text-brand-forest shadow-xs">
                        {formatCategoryLabel(donation.category)}
                      </span>
                    )}
                    <div className="absolute right-3 top-3">
                      <Badge
                        variant={statusMeta.badgeVariant}
                        size="sm"
                        dot
                        className="shadow-xs"
                      >
                        {statusMeta.label}
                      </Badge>
                    </div>
                  </div>

                  <div className="flex flex-1 flex-col justify-between space-y-4 p-5">
                    <div className="space-y-3">
                      <div>
                        <h3 className="text-base font-bold leading-snug text-brand-text">
                          {donation.foodName || 'Food Donation'}
                        </h3>
                        <p className="mt-1 flex items-center gap-1.5 text-xs font-semibold text-brand-primary">
                          <Building2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          <span className="truncate">
                            {receiver.organizationName ||
                              receiver.fullName ||
                              'Receiving Organization'}
                          </span>
                        </p>
                      </div>

                      <ul className="space-y-2 rounded-2xl border border-brand-border bg-brand-cream/65 p-3.5 text-xs text-brand-muted">
                        <li className="flex items-center gap-2">
                          <Package className="h-3.5 w-3.5 shrink-0 text-brand-primary" aria-hidden="true" />
                          <span>
                            Allocated:{' '}
                            <strong className="text-brand-text">
                              {request.approvedQuantity ?? 0} {unitLabel}
                            </strong>
                          </span>
                        </li>
                        <li className="flex items-center gap-2">
                          <MapPin className="h-3.5 w-3.5 shrink-0 text-brand-primary" aria-hidden="true" />
                          <span className="truncate">
                            {donation.pickupAddress || 'Address configured'}
                          </span>
                        </li>
                        <li className="flex items-center gap-2">
                          <Calendar className="h-3.5 w-3.5 shrink-0 text-brand-primary" aria-hidden="true" />
                          <span>
                            Scheduled:{' '}
                            {formatDateTimeLabel(item.scheduledPickupTime)}
                          </span>
                        </li>
                        <li className="flex items-center gap-2">
                          <Truck className="h-3.5 w-3.5 shrink-0 text-brand-primary" aria-hidden="true" />
                          <span>
                            {formatTransportLabel(item.transportationMethod)}
                          </span>
                        </li>
                      </ul>

                      {/* Two-Party Confirmation Indicators */}
                      <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                        <Badge
                          variant={
                            confirmation.donorConfirmed ? 'success' : 'neutral'
                          }
                          size="sm"
                        >
                          Donor:{' '}
                          {confirmation.donorConfirmed ? 'Confirmed' : 'Pending'}
                        </Badge>
                        <Badge
                          variant={
                            confirmation.receiverConfirmed
                              ? 'success'
                              : 'neutral'
                          }
                          size="sm"
                        >
                          Receiver:{' '}
                          {confirmation.receiverConfirmed
                            ? 'Confirmed'
                            : 'Pending'}
                        </Badge>
                      </div>
                    </div>

                    {/* Lifecycle Actions */}
                    <div className="space-y-2 border-t border-brand-border pt-3.5">
                      <div className="flex flex-wrap gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          leftIcon={<Eye className="h-3.5 w-3.5" />}
                          onClick={() => openPickupDetails(item)}
                        >
                          View Details
                        </Button>

                        {canMarkInProgress && (
                          <Button
                            variant="secondary"
                            size="sm"
                            leftIcon={<CalendarCheck2 className="h-3.5 w-3.5" />}
                            onClick={() =>
                              setActionModal({
                                pickup: item,
                                actionType: 'in_progress',
                                submitting: false,
                                error: '',
                                handoverResult: null,
                              })
                            }
                          >
                            Mark In Progress
                          </Button>
                        )}

                        {canMarkPickedUp && (
                          <Button
                            variant="secondary"
                            size="sm"
                            leftIcon={<PackageCheck className="h-3.5 w-3.5" />}
                            onClick={() =>
                              setActionModal({
                                pickup: item,
                                actionType: 'picked_up',
                                submitting: false,
                                error: '',
                                handoverResult: null,
                              })
                            }
                          >
                            Mark Picked Up
                          </Button>
                        )}

                        {canDonorConfirmHandover && (
                          <Button
                            variant="primary"
                            size="sm"
                            leftIcon={<CheckCircle2 className="h-3.5 w-3.5" />}
                            onClick={() =>
                              setActionModal({
                                pickup: item,
                                actionType: 'handover',
                                submitting: false,
                                error: '',
                                handoverResult: null,
                              })
                            }
                          >
                            Confirm Handover
                          </Button>
                        )}

                        {!isTerminal && (
                          <Button
                            variant="outline"
                            size="sm"
                            leftIcon={<AlertTriangle className="h-3.5 w-3.5" />}
                            onClick={() =>
                              setActionModal({
                                pickup: item,
                                actionType: 'failed',
                                submitting: false,
                                error: '',
                                handoverResult: null,
                              })
                            }
                            className="border-amber-200 text-amber-800 hover:bg-amber-50"
                          >
                            Report Failed
                          </Button>
                        )}

                        {canCancel && (
                          <Button
                            variant="outline"
                            size="sm"
                            leftIcon={<XCircle className="h-3.5 w-3.5" />}
                            onClick={() =>
                              setActionModal({
                                pickup: item,
                                actionType: 'cancel',
                                submitting: false,
                                error: '',
                                handoverResult: null,
                              })
                            }
                            className="border-red-200 text-red-700 hover:border-red-300 hover:bg-red-50"
                          >
                            Cancel Pickup
                          </Button>
                        )}

                        {canLeaveReview && (
                          <Button
                            variant="primary"
                            size="sm"
                            leftIcon={<Star className="h-3.5 w-3.5" />}
                            onClick={() =>
                              setReviewTarget({
                                requestId: request.id,
                                donationName: donation.foodName,
                                counterpartName:
                                  receiver.organizationName ||
                                  receiver.fullName ||
                                  'Receiving Organization',
                              })
                            }
                          >
                            Leave Review
                          </Button>
                        )}

                        {existingReview && (
                          <Badge variant="success" size="sm">
                            Reviewed ({existingReview.rating}/5 ★)
                          </Badge>
                        )}
                      </div>

                      {!isTerminal && (
                        <p className="text-[11px] text-brand-muted">
                          Review opens once two-party handover completes.
                        </p>
                      )}
                    </div>
                  </div>
                </Card>
              )
            })}
          </div>

          {pagination.totalPages > 1 && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-brand-border bg-white px-4 py-3 text-xs text-brand-muted sm:text-sm">
              <span>
                Page {pagination.page} of {pagination.totalPages} (
                {pagination.total} pickups)
              </span>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={!pagination.hasPrevPage}
                  leftIcon={<ChevronLeft className="h-4 w-4" />}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  Previous
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={!pagination.hasNextPage}
                  rightIcon={<ChevronRight className="h-4 w-4" />}
                  onClick={() => setPage((p) => p + 1)}
                >
                  Next
                </Button>
              </div>
            </div>
          )}
        </>
      )}

      {/* Handover Ratings & Reviews */}
      <HandoverReviewsSection key={`donor-reviews-${reviewsRefreshKey}`} />

      {/* Review Handover Modal */}
      <ReviewModal
        key={reviewTarget?.requestId || 'donor-review-modal'}
        requestId={reviewTarget?.requestId || null}
        donationName={reviewTarget?.donationName || ''}
        counterpartName={reviewTarget?.counterpartName || ''}
        role="donor"
        isOpen={Boolean(reviewTarget)}
        onClose={() => setReviewTarget(null)}
        onSubmitted={(res) => {
          setActionNotice(
            `Submitted ${res?.review?.rating || ''}/5 handover review for ${reviewTarget?.counterpartName || 'receiver'}.`,
          )
          setReviewsRefreshKey((k) => k + 1)
          loadData()
        }}
      />

      {/* Pickup Details Modal */}
      <PickupDetailsModal
        pickup={detailsPickup}
        isOpen={Boolean(detailsPickup)}
        onClose={() => setDetailsPickup(null)}
        onAction={(target, actionType) =>
          setActionModal({
            pickup: target,
            actionType,
            submitting: false,
            error: '',
            handoverResult: null,
          })
        }
      />

      {/* Schedule Approved Request Modal */}
      <SchedulePickupModal
        key={scheduleModal.request?.id || 'donor-schedule-modal'}
        request={scheduleModal.request}
        role="donor"
        isOpen={Boolean(scheduleModal.request)}
        isSubmitting={scheduleModal.submitting}
        serverError={scheduleModal.error}
        onClose={() =>
          setScheduleModal({ request: null, submitting: false, error: '' })
        }
        onSubmit={handleScheduleSubmit}
      />

      {/* Lifecycle / Handover Confirmation Modal */}
      <PickupActionModal
        key={`${actionModal.actionType || 'none'}-${actionModal.pickup?.id || 'none'}`}
        pickup={actionModal.pickup}
        actionType={actionModal.actionType}
        isOpen={Boolean(actionModal.pickup && actionModal.actionType)}
        isSubmitting={actionModal.submitting}
        serverError={actionModal.error}
        handoverResult={actionModal.handoverResult}
        onClose={() =>
          setActionModal({
            pickup: null,
            actionType: null,
            submitting: false,
            error: '',
            handoverResult: null,
          })
        }
        onConfirm={handleConfirmAction}
      />
    </div>
  )
}
