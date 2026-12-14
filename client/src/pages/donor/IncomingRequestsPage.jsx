import { useMemo, useState } from 'react'
import { useNavigate, useOutletContext, useSearchParams } from 'react-router-dom'
import {
  AlertCircle,
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  Eye,
  Inbox,
  MapPin,
  Package,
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
  PageHeading,
  Select,
} from '../../components/common'
import {
  RequestDecisionModal,
  RequestDetailsModal,
} from '../../components/donor'
import {
  DEMO_DONATION_INVENTORY,
  DEMO_INCOMING_REQUESTS,
  REQUEST_STATUS_OPTIONS,
  REQUEST_STATUS_VARIANT,
} from '../../data/donorRequestsData.js'

function formatSubmittedDate(iso) {
  if (!iso) return 'Unknown'
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return iso
  return date.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  })
}

/**
 * ShareBite Incoming Requests page inside the Donor Dashboard Layout.
 */
export default function IncomingRequestsPage() {
  const navigate = useNavigate()
  const { headerSearch = '', setHeaderSearch } = useOutletContext() || {}
  const [searchParams] = useSearchParams()
  const initialDonationFilter = searchParams.get('donation') || 'All'

  const [requests, setRequests] = useState(DEMO_INCOMING_REQUESTS)
  const [inventory, setInventory] = useState(DEMO_DONATION_INVENTORY)
  const [searchQuery, setSearchQuery] = useState('')
  const [donationFilter, setDonationFilter] = useState(() =>
    DEMO_DONATION_INVENTORY[initialDonationFilter]
      ? initialDonationFilter
      : 'All',
  )
  const [statusFilter, setStatusFilter] = useState('All')
  const [sortOrder, setSortOrder] = useState('newest')

  const [detailsRequest, setDetailsRequest] = useState(null)
  const [decisionState, setDecisionState] = useState({
    request: null,
    mode: null,
  })
  const [demoNotice, setDemoNotice] = useState('')

  const donationOptions = useMemo(() => {
    return Object.values(inventory).map((item) => ({
      value: item.id,
      label: `${item.foodName} (${item.remainingQuantity} ${item.quantityUnit} left)`,
    }))
  }, [inventory])

  const summaryCards = useMemo(() => {
    const pending = requests.filter((item) => item.status === 'Pending').length
    const accepted = requests.filter((item) => item.status === 'Accepted').length
    const rejected = requests.filter((item) => item.status === 'Rejected').length

    return [
      {
        id: 'total-requests',
        label: 'Total Requests',
        value: requests.length,
        icon: Inbox,
        tint: 'bg-brand-cream border-brand-border',
      },
      {
        id: 'pending-requests',
        label: 'Pending Requests',
        value: pending,
        icon: Clock,
        tint: 'bg-brand-yellow/45 border-brand-forest/15',
      },
      {
        id: 'accepted-requests',
        label: 'Accepted Requests',
        value: accepted,
        icon: CheckCircle2,
        tint: 'bg-brand-sage/60 border-brand-primary/20',
      },
      {
        id: 'rejected-requests',
        label: 'Rejected Requests',
        value: rejected,
        icon: XCircle,
        tint: 'bg-white border-brand-border',
      },
    ]
  }, [requests])

  const filteredRequests = useMemo(() => {
    const query = (searchQuery.trim() || headerSearch.trim()).toLowerCase()

    return requests
      .filter((item) => {
        if (
          query &&
          !item.organizationName.toLowerCase().includes(query) &&
          !item.donationName.toLowerCase().includes(query)
        ) {
          return false
        }
        if (donationFilter !== 'All' && item.donationId !== donationFilter) {
          return false
        }
        if (statusFilter !== 'All' && item.status !== statusFilter) {
          return false
        }
        return true
      })
      .sort((a, b) => {
        const timeA = new Date(a.submittedAt).getTime()
        const timeB = new Date(b.submittedAt).getTime()
        return sortOrder === 'newest' ? timeB - timeA : timeA - timeB
      })
  }, [requests, searchQuery, headerSearch, donationFilter, statusFilter, sortOrder])

  const hasActiveFilters =
    Boolean(searchQuery.trim()) ||
    Boolean(headerSearch.trim()) ||
    donationFilter !== 'All' ||
    statusFilter !== 'All'

  const handleResetFilters = () => {
    setSearchQuery('')
    setHeaderSearch?.('')
    setDonationFilter('All')
    setStatusFilter('All')
    setSortOrder('newest')
  }

  const handleConfirmAccept = (target, allocatedQty, note) => {
    if (target.status !== 'Pending') return

    const donationStock = inventory[target.donationId]
    const currentRemaining = donationStock?.remainingQuantity ?? 0

    if (
      !Number.isInteger(allocatedQty) ||
      allocatedQty <= 0 ||
      allocatedQty > currentRemaining ||
      allocatedQty > target.requestedQuantity
    ) {
      return
    }

    setInventory((prev) => {
      const existing = prev[target.donationId]
      const baseRemaining = existing?.remainingQuantity ?? 0
      return {
        ...prev,
        [target.donationId]: {
          ...existing,
          remainingQuantity: Math.max(0, baseRemaining - allocatedQty),
        },
      }
    })

    setRequests((prev) =>
      prev.map((item) =>
        item.id === target.id && item.status === 'Pending'
          ? {
              ...item,
              status: 'Accepted',
              allocatedQuantity: allocatedQty,
              decisionNote: note || undefined,
            }
          : item,
      ),
    )

    setDecisionState({ request: null, mode: null })
    setDemoNotice(
      `Demo allocation recorded: ${allocatedQty} ${target.quantityUnit} to ${target.organizationName}. No real reservation was created (backend not connected).`,
    )
  }

  const handleConfirmReject = (target, note) => {
    if (target.status !== 'Pending') return

    setRequests((prev) =>
      prev.map((item) =>
        item.id === target.id && item.status === 'Pending'
          ? {
              ...item,
              status: 'Rejected',
              decisionNote: note || undefined,
            }
          : item,
      ),
    )

    setDecisionState({ request: null, mode: null })
    setDemoNotice(
      `Demo rejection recorded for ${target.organizationName}. Changes exist in frontend preview state only.`,
    )
  }

  return (
    <div className="space-y-6 pb-10">
      <PageHeading
        eyebrow="Donor Request Management"
        title="Incoming Requests"
        subtitle="Review food requests from organizations and decide how to share your donations."
        onBack={() => navigate('/donor/dashboard')}
        backLabel="Back to Overview"
        actions={
          <Badge variant="warning" size="sm">
            Demo Data Only
          </Badge>
        }
      />

      {demoNotice && (
        <div
          role="status"
          className="flex items-center justify-between gap-3 rounded-2xl border border-brand-primary/25 bg-brand-sage/65 px-4 py-3 text-xs font-medium text-brand-forest sm:text-sm"
        >
          <span>{demoNotice}</span>
          <button
            type="button"
            onClick={() => setDemoNotice('')}
            className="text-xs font-bold underline hover:no-underline cursor-pointer shrink-0"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Summary Cards */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-xs font-bold uppercase tracking-wider text-brand-muted">
            Request Summary
          </h2>
          <span className="inline-flex items-center rounded-full bg-brand-yellow/75 px-3 py-1 text-xs font-semibold text-brand-forest ring-1 ring-brand-forest/15">
            Demo data — actions update local session only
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
                <div className="flex items-center justify-between">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-brand-forest shadow-xs ring-1 ring-brand-forest/10">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span className="rounded-full bg-white/90 px-2.5 py-0.5 text-[11px] font-semibold text-brand-muted ring-1 ring-brand-border">
                    Demo data
                  </span>
                </div>
                <p className="mt-3.5 text-3xl font-extrabold tracking-tight text-brand-forest">
                  {card.value}
                </p>
                <p className="mt-0.5 text-sm font-semibold text-brand-text">
                  {card.label}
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
              aria-label="Search by organization name"
              placeholder="Search by organization name..."
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              leftIcon={<Search className="h-4 w-4" aria-hidden="true" />}
            />
          </div>

          <div className="lg:col-span-4">
            <Select
              aria-label="Filter by donation"
              value={donationFilter}
              onChange={(event) => setDonationFilter(event.target.value)}
              options={[
                { value: 'All', label: 'All Donations' },
                ...donationOptions,
              ]}
            />
          </div>

          <div className="lg:col-span-2">
            <Select
              aria-label="Filter by request status"
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
              options={[
                { value: 'All', label: 'All Statuses' },
                ...REQUEST_STATUS_OPTIONS.map((status) => ({
                  value: status,
                  label: status,
                })),
              ]}
            />
          </div>

          <div className="lg:col-span-2">
            <Select
              aria-label="Sort requests"
              value={sortOrder}
              onChange={(event) => setSortOrder(event.target.value)}
              options={[
                { value: 'newest', label: 'Sort: Newest' },
                { value: 'oldest', label: 'Sort: Oldest' },
              ]}
            />
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-brand-muted">
          <span>
            Showing <strong>{filteredRequests.length}</strong> of{' '}
            <strong>{requests.length}</strong> demo requests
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

      {/* Request Cards */}
      {filteredRequests.length === 0 ? (
        <EmptyState
          icon={<Inbox className="h-7 w-7 text-brand-primary" aria-hidden="true" />}
          title="No requests match your filters"
          description="Try clearing your organization search or selecting a different donation or status."
          action={
            <Button variant="secondary" size="sm" onClick={handleResetFilters}>
              Reset Filters
            </Button>
          }
        />
      ) : (
        <div className="grid gap-5 lg:grid-cols-2">
          {filteredRequests.map((item) => {
            const isPending = item.status === 'Pending'
            const donationStock = inventory[item.donationId]
            const remainingQty = donationStock?.remainingQuantity ?? 0
            const insufficientRemaining = isPending && remainingQty <= 0
            const partialOnly =
              isPending &&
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
                        <Badge variant="neutral" size="sm">
                          {item.organizationType}
                        </Badge>
                        <Badge
                          variant={REQUEST_STATUS_VARIANT[item.status] || 'neutral'}
                          size="sm"
                          dot
                        >
                          {item.status}
                        </Badge>
                      </div>
                      <h3 className="pt-1 text-lg font-bold text-brand-text">
                        {item.organizationName}
                      </h3>
                      <p className="flex items-center gap-1.5 text-xs text-brand-muted">
                        <MapPin className="h-3.5 w-3.5 shrink-0 text-brand-primary" aria-hidden="true" />
                        <span>{item.organizationLocation}</span>
                      </p>
                    </div>
                  </div>

                  {/* Requested Donation & Remaining Quantity */}
                  <div className="rounded-2xl border border-brand-border bg-brand-cream/65 p-3.5 space-y-2 text-xs sm:text-sm">
                    <div className="flex items-start justify-between gap-2">
                      <span className="inline-flex items-center gap-2 font-semibold text-brand-forest">
                        <Package className="h-4 w-4 shrink-0 text-brand-primary" aria-hidden="true" />
                        <span>{item.donationName}</span>
                      </span>
                      <span className="shrink-0 rounded-full bg-white px-2.5 py-0.5 text-[11px] font-semibold text-brand-text ring-1 ring-brand-border">
                        {remainingQty} {item.quantityUnit} left
                      </span>
                    </div>

                    <div className="grid gap-2 pt-1 text-xs text-brand-muted sm:grid-cols-2">
                      <span className="inline-flex items-center gap-1.5">
                        <Building2 className="h-3.5 w-3.5 text-brand-primary" aria-hidden="true" />
                        <span>
                          Requested:{' '}
                          <strong className="text-brand-text">
                            {item.requestedQuantity} {item.quantityUnit}
                          </strong>
                        </span>
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Users className="h-3.5 w-3.5 text-brand-primary" aria-hidden="true" />
                        <span>
                          Beneficiaries:{' '}
                          <strong className="text-brand-text">
                            {item.beneficiaries}
                          </strong>
                        </span>
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Clock className="h-3.5 w-3.5 text-brand-primary" aria-hidden="true" />
                        <span>Pickup: {item.requestedPickupTime}</span>
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Calendar className="h-3.5 w-3.5 text-brand-muted" aria-hidden="true" />
                        <span>{formatSubmittedDate(item.submittedAt)}</span>
                      </span>
                    </div>

                    {item.status === 'Accepted' &&
                      item.allocatedQuantity !== null && (
                        <p className="pt-1 text-xs font-semibold text-brand-forest">
                          Demo allocated quantity: {item.allocatedQuantity}{' '}
                          {item.quantityUnit}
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
                        Insufficient remaining quantity ({remainingQty}{' '}
                        {item.quantityUnit} left) on this donation.
                      </span>
                    </div>
                  )}

                  {partialOnly && (
                    <div className="rounded-xl border border-brand-forest/15 bg-brand-yellow/65 px-3 py-2 text-xs font-medium text-brand-forest">
                      Partial allocation available: up to {remainingQty}{' '}
                      {item.quantityUnit} remaining.
                    </div>
                  )}
                </div>

                {/* Card Actions */}
                <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-brand-border pt-4">
                  <Button
                    variant="outline"
                    size="sm"
                    leftIcon={<Eye className="h-3.5 w-3.5" />}
                    onClick={() => setDetailsRequest(item)}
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
                            ? 'Insufficient remaining quantity'
                            : 'Accept request'
                        }
                        leftIcon={<CheckCircle2 className="h-3.5 w-3.5" />}
                        onClick={() =>
                          setDecisionState({ request: item, mode: 'accept' })
                        }
                      >
                        Accept Request
                      </Button>

                      <Button
                        variant="outline"
                        size="sm"
                        leftIcon={<XCircle className="h-3.5 w-3.5" />}
                        onClick={() =>
                          setDecisionState({ request: item, mode: 'reject' })
                        }
                        className="border-red-200 text-red-700 hover:bg-red-50 hover:border-red-300"
                      >
                        Reject Request
                      </Button>
                    </>
                  )}
                </div>
              </Card>
            )
          })}
        </div>
      )}

      {/* Request Details Modal */}
      <RequestDetailsModal
        request={detailsRequest}
        remainingQuantity={
          detailsRequest
            ? inventory[detailsRequest.donationId]?.remainingQuantity ?? 0
            : 0
        }
        isOpen={Boolean(detailsRequest)}
        onClose={() => setDetailsRequest(null)}
        onAccept={(target) =>
          setDecisionState({ request: target, mode: 'accept' })
        }
        onReject={(target) =>
          setDecisionState({ request: target, mode: 'reject' })
        }
      />

      {/* Accept / Reject Confirmation Modal */}
      <RequestDecisionModal
        key={`${decisionState.mode || 'none'}-${decisionState.request?.id || 'none'}`}
        request={decisionState.request}
        mode={decisionState.mode}
        remainingQuantity={
          decisionState.request
            ? inventory[decisionState.request.donationId]?.remainingQuantity ?? 0
            : 0
        }
        isOpen={Boolean(decisionState.request && decisionState.mode)}
        onClose={() => setDecisionState({ request: null, mode: null })}
        onConfirmAccept={handleConfirmAccept}
        onConfirmReject={handleConfirmReject}
      />
    </div>
  )
}
