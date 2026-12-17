import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Clock,
  Eye,
  MapPin,
  Package,
  RefreshCw,
  Search,
  Truck,
  Users,
  XCircle,
} from 'lucide-react'
import {
  Badge,
  Button,
  Card,
  EmptyState,
  LoadingSpinner,
  PageHeading,
} from '../../components/common'
import {
  CancelReceiverRequestModal,
  ReceiverRequestDetailsModal,
} from '../../components/receiver'
import {
  cancelMyFoodRequest,
  fetchMyReceiverRequests,
  formatUnitLabel,
  getDonationThumbnail,
  getRequestStatusMeta,
  REQUEST_STATUS_FILTER_OPTIONS,
} from '../../services'
import { formatDateTimeLabel } from '../../utils'

const PAGE_LIMIT = 9

/**
 * FoodCircle Receiver My Requests page connected to GET /api/v1/requests/my and PATCH /api/v1/requests/:id/cancel.
 */
export default function MyRequestsPage() {
  const navigate = useNavigate()

  const [requests, setRequests] = useState([])
  const [summary, setSummary] = useState({
    total: 0,
    pending: 0,
    approved: 0,
    rejected: 0,
    cancelled: 0,
    expired: 0,
    completed: 0,
  })
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    limit: PAGE_LIMIT,
    totalPages: 1,
    hasNextPage: false,
    hasPrevPage: false,
  })

  const [statusFilter, setStatusFilter] = useState('')
  const [page, setPage] = useState(1)
  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [actionNotice, setActionNotice] = useState('')

  const [detailsRequest, setDetailsRequest] = useState(null)
  const [cancelModal, setCancelModal] = useState({
    request: null,
    submitting: false,
    error: '',
  })

  const loadRequests = useCallback(async () => {
    setIsLoading(true)
    setLoadError('')
    try {
      const response = await fetchMyReceiverRequests({
        page,
        limit: PAGE_LIMIT,
        status: statusFilter,
        sort: 'newest',
      })
      setRequests(Array.isArray(response?.requests) ? response.requests : [])
      setSummary(
        response?.summary || {
          total: response?.pagination?.total || 0,
          pending: 0,
          approved: 0,
          rejected: 0,
          cancelled: 0,
          expired: 0,
          completed: 0,
        },
      )
      setPagination(
        response?.pagination || {
          total: 0,
          page,
          limit: PAGE_LIMIT,
          totalPages: 1,
          hasNextPage: false,
          hasPrevPage: false,
        },
      )
    } catch (error) {
      setLoadError(
        error?.message || 'Unable to load your food requests right now.',
      )
    } finally {
      setIsLoading(false)
    }
  }, [page, statusFilter])

  useEffect(() => {
    let active = true
    Promise.resolve().then(() => {
      if (active) loadRequests()
    })
    return () => {
      active = false
    }
  }, [loadRequests])

  const handleConfirmCancel = async (target) => {
    if (!target || cancelModal.submitting) return
    setCancelModal((prev) => ({ ...prev, submitting: true, error: '' }))

    try {
      await cancelMyFoodRequest(target.id)
      setCancelModal({ request: null, submitting: false, error: '' })
      setActionNotice(
        `Cancelled your request for "${target.donation?.foodName || 'donation'}".`,
      )
      loadRequests()
    } catch (error) {
      setCancelModal((prev) => ({
        ...prev,
        submitting: false,
        error:
          error?.message || 'Unable to cancel this request right now.',
      }))
      if (error?.status === 409 || error?.status === 400) {
        loadRequests()
      }
    }
  }

  const summaryCards = [
    {
      id: 'total-requests',
      label: 'Total Requests',
      value: summary.total || 0,
      icon: ClipboardList,
      tint: 'bg-brand-cream border-brand-border',
    },
    {
      id: 'pending-requests',
      label: 'Pending Requests',
      value: summary.pending || 0,
      icon: Clock,
      tint: 'bg-brand-yellow/45 border-brand-forest/15',
    },
    {
      id: 'approved-requests',
      label: 'Approved Requests',
      value: summary.approved || 0,
      icon: CheckCircle2,
      tint: 'bg-brand-sage/60 border-brand-primary/20',
    },
    {
      id: 'completed-handovers',
      label: 'Completed Handovers',
      value: summary.completed || 0,
      icon: Package,
      tint: 'bg-white border-brand-border',
    },
  ]

  const countForFilter = (statusVal) => {
    if (!statusVal) return summary.total || 0
    return summary[statusVal] ?? 0
  }

  return (
    <div className="space-y-6 pb-10">
      <PageHeading
        eyebrow="Receiver Request Tracker"
        title="My Food Requests"
        subtitle="Track your requests and stay updated on the donations you're hoping to receive."
        onBack={() => navigate('/receiver/dashboard')}
        backLabel="Back to Overview"
        actions={
          <div className="flex flex-wrap items-center gap-2.5">
            <Button
              variant="outline"
              size="sm"
              leftIcon={<RefreshCw className="h-4 w-4" />}
              onClick={loadRequests}
            >
              Refresh
            </Button>
            <Button
              variant="primary"
              size="sm"
              leftIcon={<Search className="h-4 w-4" />}
              onClick={() => navigate('/receiver/discover')}
            >
              Find Food
            </Button>
          </div>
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
            Request Summary
          </h2>
          <span className="text-xs font-medium text-brand-muted">
            100% Free Food Donations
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

      {/* Status Filter Tabs */}
      <div
        role="tablist"
        aria-label="Filter requests by status"
        className="flex flex-wrap items-center gap-2"
      >
        {REQUEST_STATUS_FILTER_OPTIONS.map((option) => {
          const selected = statusFilter === option.value
          return (
            <button
              key={option.value || 'all'}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => {
                setStatusFilter(option.value)
                setPage(1)
              }}
              className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-secondary sm:text-sm ${
                selected
                  ? 'border-brand-primary bg-brand-primary text-white shadow-xs'
                  : 'border-brand-border bg-white text-brand-text hover:bg-brand-cream'
              }`}
            >
              <span>{option.label}</span>
              <span
                className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                  selected
                    ? 'bg-white/20 text-white'
                    : 'bg-brand-cream text-brand-muted'
                }`}
              >
                {countForFilter(option.value)}
              </span>
            </button>
          )
        })}
      </div>

      {/* Main Content */}
      {isLoading ? (
        <Card className="bg-white py-14">
          <LoadingSpinner size="lg" label="Loading your food requests..." />
        </Card>
      ) : loadError ? (
        <EmptyState
          icon={<AlertCircle className="h-7 w-7 text-red-600" aria-hidden="true" />}
          title="Unable to load your food requests"
          description={loadError}
          action={
            <Button variant="primary" size="sm" onClick={loadRequests}>
              Retry
            </Button>
          }
        />
      ) : requests.length === 0 ? (
        <EmptyState
          icon={<ClipboardList className="h-7 w-7 text-brand-primary" aria-hidden="true" />}
          title={
            !statusFilter
              ? 'No food requests yet'
              : `No ${statusFilter} requests`
          }
          description={
            !statusFilter
              ? 'Explore nearby free food donations and submit a request when your community needs food.'
              : 'No requests currently have this status. Try viewing all requests or discovering new donations.'
          }
          action={
            statusFilter ? (
              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  setStatusFilter('')
                  setPage(1)
                }}
              >
                Show All Requests
              </Button>
            ) : (
              <Button
                variant="primary"
                size="sm"
                onClick={() => navigate('/receiver/discover')}
              >
                Find Food Near You
              </Button>
            )
          }
        />
      ) : (
        <>
          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {requests.map((item) => {
              const donation = item.donation || {}
              const unitLabel = formatUnitLabel(donation.unit)
              const statusMeta = getRequestStatusMeta(
                item.status,
                item.requestedQuantity,
                item.approvedQuantity,
              )
              const canCancel =
                ['pending', 'approved'].includes(item.status) &&
                !['in_progress', 'picked_up', 'handed_over'].includes(
                  item.pickupStatus,
                )
              const canViewPickup = ['approved', 'completed'].includes(
                item.status,
              )
              const hasExactPickup = Boolean(
                donation.pickupAddress && !donation.pickupAddressProtected,
              )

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
                    <span className="absolute left-3 top-3 rounded-full bg-brand-sage/95 px-2.5 py-1 text-[11px] font-bold tracking-wide text-brand-forest shadow-xs ring-1 ring-brand-forest/15">
                      FREE FOOD DONATION
                    </span>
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
                        {donation.status && (
                          <p className="mt-1 text-xs font-medium text-brand-muted">
                            Donation Status:{' '}
                            <span className="capitalize text-brand-forest">
                              {donation.status.replace('_', ' ')}
                            </span>
                          </p>
                        )}
                      </div>

                      <ul className="space-y-1.5 rounded-2xl border border-brand-border bg-brand-cream/65 p-3.5 text-xs text-brand-muted">
                        <li className="flex items-center gap-2">
                          <Package className="h-3.5 w-3.5 shrink-0 text-brand-primary" aria-hidden="true" />
                          <span>
                            Requested:{' '}
                            <strong className="text-brand-text">
                              {item.requestedQuantity} {unitLabel}
                            </strong>
                          </span>
                        </li>
                        {item.approvedQuantity > 0 && (
                          <li className="flex items-center gap-2">
                            <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-brand-primary" aria-hidden="true" />
                            <span>
                              Allocated:{' '}
                              <strong className="text-brand-forest">
                                {item.approvedQuantity} {unitLabel}
                              </strong>
                            </span>
                          </li>
                        )}
                        <li className="flex items-center gap-2">
                          <Users className="h-3.5 w-3.5 shrink-0 text-brand-primary" aria-hidden="true" />
                          <span>
                            Beneficiaries:{' '}
                            <strong className="text-brand-text">
                              {item.beneficiaryCount}
                            </strong>
                          </span>
                        </li>
                        <li className="flex items-center gap-2">
                          <MapPin className="h-3.5 w-3.5 shrink-0 text-brand-primary" aria-hidden="true" />
                          <span className="truncate">
                            {hasExactPickup
                              ? donation.pickupAddress
                              : donation.approximateLocation ||
                                'Approx. location'}
                          </span>
                        </li>
                        <li className="flex items-center gap-2">
                          <Clock className="h-3.5 w-3.5 shrink-0 text-brand-primary" aria-hidden="true" />
                          <span>
                            Preferred:{' '}
                            {formatDateTimeLabel(item.preferredPickupTime)}
                          </span>
                        </li>
                        <li className="flex items-center gap-2">
                          <Calendar className="h-3.5 w-3.5 shrink-0 text-brand-muted" aria-hidden="true" />
                          <span>
                            Submitted {formatDateTimeLabel(item.createdAt)}
                          </span>
                        </li>
                      </ul>
                    </div>

                    {/* Card Actions */}
                    <div className="space-y-2 border-t border-brand-border pt-3.5">
                      <div className="flex flex-wrap gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          leftIcon={<Eye className="h-3.5 w-3.5" />}
                          onClick={() => setDetailsRequest(item)}
                        >
                          View Details
                        </Button>

                        {canViewPickup && (
                          <Button
                            variant="primary"
                            size="sm"
                            leftIcon={<Truck className="h-3.5 w-3.5" />}
                            onClick={() =>
                              navigate(`/receiver/pickups?request=${item.id}`)
                            }
                          >
                            Pickup Management
                          </Button>
                        )}

                        {canCancel && (
                          <Button
                            variant="outline"
                            size="sm"
                            leftIcon={<XCircle className="h-3.5 w-3.5" />}
                            onClick={() =>
                              setCancelModal({
                                request: item,
                                submitting: false,
                                error: '',
                              })
                            }
                            className="border-red-200 text-red-700 hover:border-red-300 hover:bg-red-50"
                          >
                            Cancel Request
                          </Button>
                        )}
                      </div>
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
                {pagination.total} requests)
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

      {/* Request Details Modal */}
      <ReceiverRequestDetailsModal
        request={detailsRequest}
        isOpen={Boolean(detailsRequest)}
        onClose={() => setDetailsRequest(null)}
        onCancelRequest={(target) =>
          setCancelModal({ request: target, submitting: false, error: '' })
        }
        onViewPickup={(target) =>
          navigate(`/receiver/pickups?request=${target.id}`)
        }
      />

      {/* Cancel Request Confirmation Modal */}
      <CancelReceiverRequestModal
        request={cancelModal.request}
        isOpen={Boolean(cancelModal.request)}
        isSubmitting={cancelModal.submitting}
        error={cancelModal.error}
        onClose={() =>
          setCancelModal({ request: null, submitting: false, error: '' })
        }
        onConfirm={handleConfirmCancel}
      />
    </div>
  )
}
