import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Building2,
  Calendar,
  CheckCircle2,
  ClipboardList,
  Clock,
  Eye,
  MapPin,
  Package,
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
  PageHeading,
} from '../../components/common'
import {
  CancelReceiverRequestModal,
  ReceiverRequestDetailsModal,
} from '../../components/receiver'
import {
  CANCELLABLE_REQUEST_STATUSES,
  DEMO_RECEIVER_REQUESTS,
  PICKUP_ELIGIBLE_REQUEST_STATUSES,
  RECEIVER_REQUEST_STATUS_OPTIONS,
  RECEIVER_REQUEST_STATUS_VARIANT,
} from '../../data/receiverRequestsData.js'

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

const FILTER_TABS = ['All', ...RECEIVER_REQUEST_STATUS_OPTIONS]

/**
 * ShareBite Receiver My Requests page inside the Receiver Dashboard Layout.
 */
export default function MyRequestsPage() {
  const navigate = useNavigate()

  const [requests, setRequests] = useState(DEMO_RECEIVER_REQUESTS)
  const [statusFilter, setStatusFilter] = useState('All')
  const [detailsRequest, setDetailsRequest] = useState(null)
  const [cancellingRequest, setCancellingRequest] = useState(null)
  const [demoNotice, setDemoNotice] = useState('')

  const summaryCards = useMemo(() => {
    const pending = requests.filter((item) => item.status === 'Pending').length
    const accepted = requests.filter(
      (item) =>
        item.status === 'Accepted' || item.status === 'Partially Allocated',
    ).length
    const completed = requests.filter(
      (item) => item.status === 'Completed',
    ).length

    return [
      {
        id: 'total-requests',
        label: 'Total Requests',
        value: requests.length,
        icon: ClipboardList,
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
        id: 'completed-handovers',
        label: 'Completed Handovers',
        value: completed,
        icon: Package,
        tint: 'bg-white border-brand-border',
      },
    ]
  }, [requests])

  const statusCounts = useMemo(() => {
    const counts = { All: requests.length }
    RECEIVER_REQUEST_STATUS_OPTIONS.forEach((status) => {
      counts[status] = requests.filter((item) => item.status === status).length
    })
    return counts
  }, [requests])

  const filteredRequests = useMemo(() => {
    if (statusFilter === 'All') return requests
    return requests.filter((item) => item.status === statusFilter)
  }, [requests, statusFilter])

  const handleConfirmCancel = (target, reason) => {
    // Guard: prevent cancelling completed, rejected, or already cancelled requests
    if (
      target.status === 'Completed' ||
      !CANCELLABLE_REQUEST_STATUSES.has(target.status)
    ) {
      return
    }

    setRequests((prev) =>
      prev.map((item) =>
        item.id === target.id &&
        item.status !== 'Completed' &&
        CANCELLABLE_REQUEST_STATUSES.has(item.status)
          ? {
              ...item,
              status: 'Cancelled',
              cancellationReason: reason || undefined,
            }
          : item,
      ),
    )

    setCancellingRequest(null)
    setDemoNotice(
      `Demo cancellation applied to "${target.donationName}". Status updated to Cancelled in frontend preview only (no real reservation existed).`,
    )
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
            <Badge variant="warning" size="sm">
              Demo Data
            </Badge>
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

      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-brand-border bg-brand-cream/70 px-4 py-2.5 text-xs text-brand-muted">
        <span>
          Frontend demo preview — sample requests shown without real backend reservations.
        </span>
        <span className="font-semibold text-brand-forest">
          100% Free Food Donations
        </span>
      </div>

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
            Demo data — sample counts for preview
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

      {/* Status Filter Tabs */}
      <div
        role="tablist"
        aria-label="Filter requests by status"
        className="flex flex-wrap items-center gap-2"
      >
        {FILTER_TABS.map((status) => {
          const selected = statusFilter === status
          return (
            <button
              key={status}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => setStatusFilter(status)}
              className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-secondary sm:text-sm ${
                selected
                  ? 'border-brand-primary bg-brand-primary text-white shadow-xs'
                  : 'border-brand-border bg-white text-brand-text hover:bg-brand-cream'
              }`}
            >
              <span>{status}</span>
              <span
                className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                  selected
                    ? 'bg-white/20 text-white'
                    : 'bg-brand-cream text-brand-muted'
                }`}
              >
                {statusCounts[status] ?? 0}
              </span>
            </button>
          )
        })}
      </div>

      {/* Request Cards */}
      {filteredRequests.length === 0 ? (
        <EmptyState
          icon={<ClipboardList className="h-7 w-7 text-brand-primary" aria-hidden="true" />}
          title={
            requests.length === 0
              ? 'No food requests yet'
              : `No ${statusFilter.toLowerCase()} requests`
          }
          description={
            requests.length === 0
              ? 'Explore nearby free food donations and submit a request when your community needs food.'
              : 'No requests currently have this status. Try viewing all requests or finding new donations.'
          }
          action={
            statusFilter !== 'All' ? (
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setStatusFilter('All')}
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
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {filteredRequests.map((item) => {
            const canCancel = CANCELLABLE_REQUEST_STATUSES.has(item.status)
            const canViewPickup = PICKUP_ELIGIBLE_REQUEST_STATUSES.has(
              item.status,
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
                    src={item.image}
                    alt={item.alt || item.donationName}
                    className="aspect-16/10 w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <span className="absolute left-3 top-3 rounded-full bg-brand-sage/95 px-2.5 py-1 text-[11px] font-bold tracking-wide text-brand-forest shadow-xs ring-1 ring-brand-forest/15">
                    FREE FOOD DONATION
                  </span>
                  <div className="absolute right-3 top-3">
                    <Badge
                      variant={
                        RECEIVER_REQUEST_STATUS_VARIANT[item.status] || 'neutral'
                      }
                      size="sm"
                      dot
                      className="shadow-xs"
                    >
                      {item.status}
                    </Badge>
                  </div>
                </div>

                <div className="flex flex-1 flex-col justify-between p-5 space-y-4">
                  <div className="space-y-3">
                    <div>
                      <h3 className="text-base font-bold leading-snug text-brand-text">
                        {item.donationName}
                      </h3>
                      <p className="mt-1 flex items-center gap-1.5 text-xs font-semibold text-brand-primary">
                        <Building2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span>{item.donorName}</span>
                      </p>
                    </div>

                    <ul className="space-y-1.5 rounded-2xl border border-brand-border bg-brand-cream/65 p-3.5 text-xs text-brand-muted">
                      <li className="flex items-center gap-2">
                        <Package className="h-3.5 w-3.5 shrink-0 text-brand-primary" aria-hidden="true" />
                        <span>
                          Requested:{' '}
                          <strong className="text-brand-text">
                            {item.requestedQuantity} {item.quantityUnit}
                          </strong>
                        </span>
                      </li>
                      {item.allocatedQuantity !== null && (
                        <li className="flex items-center gap-2">
                          <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-brand-primary" aria-hidden="true" />
                          <span>
                            Allocated:{' '}
                            <strong className="text-brand-forest">
                              {item.allocatedQuantity} {item.quantityUnit}
                            </strong>
                          </span>
                        </li>
                      )}
                      <li className="flex items-center gap-2">
                        <Users className="h-3.5 w-3.5 shrink-0 text-brand-primary" aria-hidden="true" />
                        <span>
                          Beneficiaries:{' '}
                          <strong className="text-brand-text">
                            {item.beneficiaries}
                          </strong>
                        </span>
                      </li>
                      <li className="flex items-center gap-2">
                        <MapPin className="h-3.5 w-3.5 shrink-0 text-brand-primary" aria-hidden="true" />
                        <span className="truncate">
                          {item.approximateLocation}
                        </span>
                      </li>
                      <li className="flex items-center gap-2">
                        <Clock className="h-3.5 w-3.5 shrink-0 text-brand-primary" aria-hidden="true" />
                        <span>Pickup: {item.preferredPickupTime}</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <Calendar className="h-3.5 w-3.5 shrink-0 text-brand-muted" aria-hidden="true" />
                        <span>Submitted {formatSubmittedDate(item.submittedAt)}</span>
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
                          View Pickup Details
                        </Button>
                      )}

                      {canCancel && (
                        <Button
                          variant="outline"
                          size="sm"
                          leftIcon={<XCircle className="h-3.5 w-3.5" />}
                          onClick={() => setCancellingRequest(item)}
                          className="border-red-200 text-red-700 hover:bg-red-50 hover:border-red-300"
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
      )}

      {/* Request Details Modal */}
      <ReceiverRequestDetailsModal
        request={detailsRequest}
        isOpen={Boolean(detailsRequest)}
        onClose={() => setDetailsRequest(null)}
        onCancelRequest={(target) => setCancellingRequest(target)}
        onViewPickup={(target) =>
          navigate(`/receiver/pickups?request=${target.id}`)
        }
      />

      {/* Cancel Request Confirmation Modal */}
      <CancelReceiverRequestModal
        request={cancellingRequest}
        isOpen={Boolean(cancellingRequest)}
        onClose={() => setCancellingRequest(null)}
        onConfirm={handleConfirmCancel}
      />
    </div>
  )
}
