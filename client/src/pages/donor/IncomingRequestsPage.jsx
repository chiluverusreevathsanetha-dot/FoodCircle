import { useCallback, useEffect, useMemo, useState } from 'react'
import { useNavigate, useOutletContext, useSearchParams } from 'react-router-dom'
import {
  AlertCircle,
  Building2,
  Calendar,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Eye,
  Inbox,
  MapPin,
  Package,
  RefreshCw,
  Search,
  Users,
  XCircle,
} from 'lucide-react'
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
  RequestDecisionModal,
  RequestDetailsModal,
} from '../../components/donor'
import {
  decideIncomingRequest,
  fetchDonationById,
  fetchDonorDonations,
  fetchIncomingRequestsForDonor,
  formatUnitLabel,
  getRequestStatusMeta,
  REQUEST_STATUS_FILTER_OPTIONS,
} from '../../services'
import { formatDateTimeLabel } from '../../utils'

const PAGE_LIMIT = 10

/**
 * FoodCircle Donor Incoming Requests page connected to GET /api/v1/requests/incoming
 * and atomic PATCH /api/v1/requests/:id/decision (supporting full & split allocations).
 */
export default function IncomingRequestsPage() {
  const navigate = useNavigate()
  const { headerSearch = '', setHeaderSearch } = useOutletContext() || {}
  const [searchParams] = useSearchParams()
  const initialDonationId = searchParams.get('donation') || ''

  const [requests, setRequests] = useState([])
  const [donationsMap, setDonationsMap] = useState({})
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

  const [searchQuery, setSearchQuery] = useState('')
  const [donationFilter, setDonationFilter] = useState(initialDonationId)
  const [statusFilter, setStatusFilter] = useState('')
  const [sortOrder, setSortOrder] = useState('newest')
  const [page, setPage] = useState(1)

  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [actionNotice, setActionNotice] = useState('')

  const [detailsState, setDetailsState] = useState({
    request: null,
    liveDonation: null,
  })
  const [decisionState, setDecisionState] = useState({
    request: null,
    liveDonation: null,
    mode: null,
    submitting: false,
    error: '',
  })

  const loadData = useCallback(async () => {
    setIsLoading(true)
    setLoadError('')
    try {
      const [reqRes, donationsRes] = await Promise.all([
        fetchIncomingRequestsForDonor({
          page,
          limit: PAGE_LIMIT,
          status: statusFilter,
          donationId: donationFilter,
          sort: sortOrder,
        }),
        fetchDonorDonations({ page: 1, limit: 50, sort: 'newest' }),
      ])

      const reqList = Array.isArray(reqRes?.requests) ? reqRes.requests : []
      const ownedList = Array.isArray(donationsRes?.donations)
        ? donationsRes.donations
        : []

      const nextMap = {}
      for (const don of ownedList) {
        if (don?.id) nextMap[don.id] = don
      }
      for (const reqItem of reqList) {
        if (reqItem?.donation?.id && !nextMap[reqItem.donation.id]) {
          nextMap[reqItem.donation.id] = reqItem.donation
        }
      }

      setRequests(reqList)
      setDonationsMap(nextMap)
      setSummary(
        reqRes?.summary || {
          total: reqRes?.pagination?.total || reqList.length,
          pending: 0,
          approved: 0,
          rejected: 0,
          cancelled: 0,
          expired: 0,
          completed: 0,
        },
      )
      setPagination(
        reqRes?.pagination || {
          total: reqList.length,
          page,
          limit: PAGE_LIMIT,
          totalPages: 1,
          hasNextPage: false,
          hasPrevPage: false,
        },
      )
    } catch (error) {
      setLoadError(
        error?.message || 'Unable to load incoming requests right now.',
      )
    } finally {
      setIsLoading(false)
    }
  }, [page, statusFilter, donationFilter, sortOrder])

  useEffect(() => {
    let active = true
    Promise.resolve().then(() => {
      if (active) loadData()
    })
    return () => {
      active = false
    }
  }, [loadData])

  const openDetailsWithFreshDonation = async (reqItem) => {
    const initialDonation =
      donationsMap[reqItem.donation?.id] || reqItem.donation || null
    setDetailsState({ request: reqItem, liveDonation: initialDonation })
    if (!reqItem.donation?.id) return
    try {
      const fresh = await fetchDonationById(reqItem.donation.id)
      if (fresh?.donation) {
        setDonationsMap((prev) => ({
          ...prev,
          [fresh.donation.id]: fresh.donation,
        }))
        setDetailsState((prev) =>
          prev.request?.id === reqItem.id
            ? { ...prev, liveDonation: fresh.donation }
            : prev,
        )
      }
    } catch {
      // Keep snapshot if background refresh fails
    }
  }

  const openDecisionWithFreshDonation = async (reqItem, mode) => {
    const initialDonation =
      donationsMap[reqItem.donation?.id] || reqItem.donation || null
    setDecisionState({
      request: reqItem,
      liveDonation: initialDonation,
      mode,
      submitting: false,
      error: '',
    })

    if (!reqItem.donation?.id) return
    try {
      const fresh = await fetchDonationById(reqItem.donation.id)
      if (fresh?.donation) {
        setDonationsMap((prev) => ({
          ...prev,
          [fresh.donation.id]: fresh.donation,
        }))
        setDecisionState((prev) =>
          prev.request?.id === reqItem.id
            ? { ...prev, liveDonation: fresh.donation }
            : prev,
        )
      }
    } catch {
      // Backend will still enforce authoritative concurrency/deadline rules on submit
    }
  }

  const handleConfirmAccept = async (target, approvedQty, note) => {
    if (decisionState.submitting) return
    setDecisionState((prev) => ({ ...prev, submitting: true, error: '' }))

    try {
      const response = await decideIncomingRequest(target.id, {
        action: 'approve',
        approvedQuantity: approvedQty,
        ...(note ? { pickupNotes: note } : {}),
      })
      const updatedReq = response?.request
      const isPartial =
        typeof approvedQty === 'number' &&
        approvedQty < target.requestedQuantity - 1e-9
      const unitLabel = formatUnitLabel(target.donation?.unit)
      const orgName =
        target.receiver?.organizationName || 'Receiving Organization'

      setDecisionState({
        request: null,
        liveDonation: null,
        mode: null,
        submitting: false,
        error: '',
      })
      setActionNotice(
        isPartial
          ? `Split allocation confirmed: approved ${approvedQty} of ${target.requestedQuantity} ${unitLabel} for ${orgName}. Remaining portions stay available for other organizations.`
          : `Approved ${updatedReq?.approvedQuantity ?? approvedQty} ${unitLabel} for ${orgName}.`,
      )
      loadData()
    } catch (error) {
      setDecisionState((prev) => ({
        ...prev,
        submitting: false,
        error:
          error?.message ||
          'Unable to approve this request due to changed availability.',
      }))
      // Immediately refresh server inventory & request state on concurrency/stale errors
      loadData()
      if (target.donation?.id) {
        fetchDonationById(target.donation.id)
          .then((fresh) => {
            if (fresh?.donation) {
              setDecisionState((prev) =>
                prev.request?.id === target.id
                  ? { ...prev, liveDonation: fresh.donation }
                  : prev,
              )
            }
          })
          .catch(() => {})
      }
    }
  }

  const handleConfirmReject = async (target, note) => {
    if (decisionState.submitting) return
    setDecisionState((prev) => ({ ...prev, submitting: true, error: '' }))

    try {
      await decideIncomingRequest(target.id, {
        action: 'reject',
        ...(note ? { pickupNotes: note } : {}),
      })
      const orgName =
        target.receiver?.organizationName || 'Receiving Organization'
      setDecisionState({
        request: null,
        liveDonation: null,
        mode: null,
        submitting: false,
        error: '',
      })
      setActionNotice(`Declined request from ${orgName}.`)
      loadData()
    } catch (error) {
      setDecisionState((prev) => ({
        ...prev,
        submitting: false,
        error:
          error?.message || 'Unable to reject this request right now.',
      }))
      loadData()
    }
  }

  const effectiveSearch = (searchQuery.trim() || headerSearch.trim()).toLowerCase()

  const visibleRequests = useMemo(() => {
    if (!effectiveSearch) return requests
    return requests.filter((item) => {
      const orgName = (item.receiver?.organizationName || '').toLowerCase()
      const foodName = (item.donation?.foodName || '').toLowerCase()
      return (
        orgName.includes(effectiveSearch) || foodName.includes(effectiveSearch)
      )
    })
  }, [requests, effectiveSearch])

  const donationOptions = useMemo(() => {
    return Object.values(donationsMap).map((don) => ({
      value: don.id,
      label: `${don.foodName} (${don.remainingQuantity} ${formatUnitLabel(don.unit)} left)`,
    }))
  }, [donationsMap])

  const summaryCards = [
    {
      id: 'total-requests',
      label: 'Total Requests',
      value: summary.total || 0,
      icon: Inbox,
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
      id: 'rejected-requests',
      label: 'Rejected Requests',
      value: summary.rejected || 0,
      icon: XCircle,
      tint: 'bg-white border-brand-border',
    },
  ]

  const hasActiveFilters =
    Boolean(searchQuery.trim()) ||
    Boolean(headerSearch.trim()) ||
    Boolean(donationFilter) ||
    Boolean(statusFilter)

  const handleResetFilters = () => {
    setSearchQuery('')
    setHeaderSearch?.('')
    setDonationFilter('')
    setStatusFilter('')
    setSortOrder('newest')
    setPage(1)
  }

  return (
    <div className="space-y-6 pb-10">
      <PageHeading
        eyebrow="Donor Request Management"
        title="Incoming Requests"
        subtitle="Review food requests from verified organizations and allocate portions singly or across multiple receivers."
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
            Request Summary
          </h2>
          <span className="text-xs text-brand-muted">
            Supports single and partial split allocations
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

      {/* Filters & Search */}
      <Card padding="sm" className="bg-brand-cream/40">
        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <Input
              aria-label="Filter visible requests by organization or food name"
              placeholder="Filter current page by organization or food..."
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              leftIcon={<Search className="h-4 w-4" aria-hidden="true" />}
            />
          </div>

          <div className="lg:col-span-4">
            <Select
              aria-label="Filter by donation"
              value={donationFilter}
              onChange={(event) => {
                setDonationFilter(event.target.value)
                setPage(1)
              }}
              options={[
                { value: '', label: 'All My Donations' },
                ...donationOptions,
              ]}
            />
          </div>

          <div className="lg:col-span-2">
            <Select
              aria-label="Filter by request status"
              value={statusFilter}
              onChange={(event) => {
                setStatusFilter(event.target.value)
                setPage(1)
              }}
              options={REQUEST_STATUS_FILTER_OPTIONS}
            />
          </div>

          <div className="lg:col-span-2">
            <Select
              aria-label="Sort requests"
              value={sortOrder}
              onChange={(event) => {
                setSortOrder(event.target.value)
                setPage(1)
              }}
              options={[
                { value: 'newest', label: 'Sort: Newest' },
                { value: 'oldest', label: 'Sort: Oldest' },
              ]}
            />
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-brand-muted">
          <span>
            Showing <strong>{visibleRequests.length}</strong> on this page ({pagination.total} total matching requests)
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
          <LoadingSpinner size="lg" label="Loading incoming requests..." />
        </Card>
      ) : loadError ? (
        <EmptyState
          icon={<AlertCircle className="h-7 w-7 text-red-600" aria-hidden="true" />}
          title="Unable to load incoming requests"
          description={loadError}
          action={
            <Button variant="primary" size="sm" onClick={loadData}>
              Retry
            </Button>
          }
        />
      ) : visibleRequests.length === 0 ? (
        <EmptyState
          icon={<Inbox className="h-7 w-7 text-brand-primary" aria-hidden="true" />}
          title={
            hasActiveFilters
              ? 'No requests match your filters'
              : 'No incoming food requests yet'
          }
          description={
            hasActiveFilters
              ? 'Try clearing your organization filter or selecting a different donation or status.'
              : 'Requests from verified organizations for your published donations will appear here.'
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
                onClick={() => navigate('/donor/donations')}
              >
                View My Donations
              </Button>
            )
          }
        />
      ) : (
        <>
          <div className="grid gap-5 lg:grid-cols-2">
            {visibleRequests.map((item) => {
              const donation =
                donationsMap[item.donation?.id] || item.donation || {}
              const receiver = item.receiver || {}
              const unitLabel = formatUnitLabel(donation.unit)
              const remainingQty =
                typeof donation.remainingQuantity === 'number'
                  ? donation.remainingQuantity
                  : 0
              const statusMeta = getRequestStatusMeta(
                item.status,
                item.requestedQuantity,
                item.approvedQuantity,
              )

              const isPending = item.status === 'pending'
              const isOpenDonation = ['available', 'partially_reserved'].includes(
                donation.status,
              )
              const insufficientRemaining =
                isPending && (!isOpenDonation || remainingQty <= 0)
              const partialOnly =
                isPending &&
                isOpenDonation &&
                remainingQty > 0 &&
                remainingQty < item.requestedQuantity

              return (
                <Card
                  key={item.id}
                  hoverable
                  className="flex flex-col justify-between bg-white"
                >
                  <div className="space-y-4">
                    {/* Top Header */}
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          {receiver.organizationType && (
                            <Badge variant="neutral" size="sm">
                              {receiver.organizationType}
                            </Badge>
                          )}
                          <Badge
                            variant={statusMeta.badgeVariant}
                            size="sm"
                            dot
                          >
                            {statusMeta.label}
                          </Badge>
                        </div>
                        <h3 className="pt-1 text-lg font-bold text-brand-text">
                          {receiver.organizationName || 'Receiving Organization'}
                        </h3>
                        <p className="flex items-center gap-1.5 text-xs text-brand-muted">
                          <MapPin className="h-3.5 w-3.5 shrink-0 text-brand-primary" aria-hidden="true" />
                          <span>
                            {receiver.approximateLocation || 'Verified area'}
                          </span>
                        </p>
                      </div>
                    </div>

                    {/* Requested Donation & Remaining Quantity */}
                    <div className="space-y-2 rounded-2xl border border-brand-border bg-brand-cream/65 p-3.5 text-xs sm:text-sm">
                      <div className="flex items-start justify-between gap-2">
                        <span className="inline-flex items-center gap-2 font-semibold text-brand-forest">
                          <Package className="h-4 w-4 shrink-0 text-brand-primary" aria-hidden="true" />
                          <span>{donation.foodName || 'Food Donation'}</span>
                        </span>
                        <span className="shrink-0 rounded-full bg-white px-2.5 py-0.5 text-[11px] font-semibold text-brand-text ring-1 ring-brand-border">
                          {remainingQty} {unitLabel} left
                        </span>
                      </div>

                      <div className="grid gap-2 pt-1 text-xs text-brand-muted sm:grid-cols-2">
                        <span className="inline-flex items-center gap-1.5">
                          <Building2 className="h-3.5 w-3.5 text-brand-primary" aria-hidden="true" />
                          <span>
                            Requested:{' '}
                            <strong className="text-brand-text">
                              {item.requestedQuantity} {unitLabel}
                            </strong>
                          </span>
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <Users className="h-3.5 w-3.5 text-brand-primary" aria-hidden="true" />
                          <span>
                            Beneficiaries:{' '}
                            <strong className="text-brand-text">
                              {item.beneficiaryCount}
                            </strong>
                          </span>
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <Clock className="h-3.5 w-3.5 text-brand-primary" aria-hidden="true" />
                          <span>
                            Preferred: {formatDateTimeLabel(item.preferredPickupTime)}
                          </span>
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <Calendar className="h-3.5 w-3.5 text-brand-muted" aria-hidden="true" />
                          <span>{formatDateTimeLabel(item.createdAt)}</span>
                        </span>
                      </div>

                      {item.approvedQuantity > 0 && (
                        <p className="pt-1 text-xs font-semibold text-brand-forest">
                          Allocated Quantity: {item.approvedQuantity} {unitLabel}
                          {item.approvedQuantity < item.requestedQuantity - 1e-9
                            ? ` (Split from ${item.requestedQuantity} requested)`
                            : ''}
                        </p>
                      )}
                    </div>

                    {insufficientRemaining && (
                      <div
                        role="alert"
                        className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-800"
                      >
                        <AlertCircle className="h-4 w-4 shrink-0 text-red-600" aria-hidden="true" />
                        <span>
                          {!isOpenDonation
                            ? `Donation status is "${donation.status}" (${remainingQty} ${unitLabel} left).`
                            : `Insufficient remaining quantity (${remainingQty} ${unitLabel} left).`}
                        </span>
                      </div>
                    )}

                    {partialOnly && (
                      <div className="rounded-xl border border-brand-forest/15 bg-brand-yellow/65 px-3 py-2 text-xs font-medium text-brand-forest">
                        Partial split allocation available: up to {remainingQty}{' '}
                        {unitLabel} remaining.
                      </div>
                    )}
                  </div>

                  {/* Card Actions */}
                  <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-brand-border pt-4">
                    <Button
                      variant="outline"
                      size="sm"
                      leftIcon={<Eye className="h-3.5 w-3.5" />}
                      onClick={() => openDetailsWithFreshDonation(item)}
                    >
                      View Details
                    </Button>

                    {isPending && (
                      <>
                        <Button
                          variant="primary"
                          size="sm"
                          disabled={insufficientRemaining}
                          title={
                            insufficientRemaining
                              ? 'Donation closed or insufficient remaining quantity'
                              : 'Approve full or partial quantity'
                          }
                          leftIcon={<CheckCircle2 className="h-3.5 w-3.5" />}
                          onClick={() =>
                            openDecisionWithFreshDonation(item, 'accept')
                          }
                        >
                          Approve
                        </Button>

                        <Button
                          variant="outline"
                          size="sm"
                          leftIcon={<XCircle className="h-3.5 w-3.5" />}
                          onClick={() =>
                            openDecisionWithFreshDonation(item, 'reject')
                          }
                          className="border-red-200 text-red-700 hover:border-red-300 hover:bg-red-50"
                        >
                          Reject
                        </Button>
                      </>
                    )}
                  </div>
                </Card>
              )
            })}
          </div>

          {pagination.totalPages > 1 && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-brand-border bg-white px-4 py-3 text-xs text-brand-muted sm:text-sm">
              <span>
                Page {pagination.page} of {pagination.totalPages} (
                {pagination.total} incoming requests)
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
      <RequestDetailsModal
        request={detailsState.request}
        liveDonation={detailsState.liveDonation}
        isOpen={Boolean(detailsState.request)}
        onClose={() => setDetailsState({ request: null, liveDonation: null })}
        onAccept={(target) => openDecisionWithFreshDonation(target, 'accept')}
        onReject={(target) => openDecisionWithFreshDonation(target, 'reject')}
      />

      {/* Approve / Reject Confirmation Modal */}
      <RequestDecisionModal
        key={`${decisionState.mode || 'none'}-${decisionState.request?.id || 'none'}`}
        request={decisionState.request}
        liveDonation={decisionState.liveDonation}
        mode={decisionState.mode}
        isOpen={Boolean(decisionState.request && decisionState.mode)}
        isSubmitting={decisionState.submitting}
        serverError={decisionState.error}
        onClose={() =>
          setDecisionState({
            request: null,
            liveDonation: null,
            mode: null,
            submitting: false,
            error: '',
          })
        }
        onConfirmAccept={handleConfirmAccept}
        onConfirmReject={handleConfirmReject}
      />
    </div>
  )
}
