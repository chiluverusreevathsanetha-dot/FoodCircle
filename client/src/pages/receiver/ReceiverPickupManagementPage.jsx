import { useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import {
  AlertTriangle,
  Building2,
  Calendar,
  CalendarCheck2,
  CheckCircle2,
  Clock,
  Eye,
  MapPin,
  Package,
  PackageCheck,
  Truck,
} from 'lucide-react'
import {
  Badge,
  Button,
  Card,
  EmptyState,
  PageHeading,
} from '../../components/common'
import {
  ReceiverPickupActionModal,
  ReceiverPickupDetailsModal,
} from '../../components/receiver'
import {
  DEMO_RECEIVER_PICKUPS,
  RECEIVER_PICKUP_STATUS_OPTIONS,
  RECEIVER_PICKUP_STATUS_VARIANT,
} from '../../data/receiverPickupsData.js'

const STATUS_TABS = ['All', ...RECEIVER_PICKUP_STATUS_OPTIONS]

/**
 * ShareBite Receiver Pickup Management page inside the Receiver Dashboard Layout.
 */
export default function ReceiverPickupManagementPage() {
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const requestFilter = searchParams.get('request') || ''

  // Only accepted and allocated requests appear in pickup management
  const [pickups, setPickups] = useState(() =>
    DEMO_RECEIVER_PICKUPS.filter(
      (item) =>
        item.requestStatus === 'Accepted' && item.allocatedQuantity > 0,
    ),
  )
  const [statusFilter, setStatusFilter] = useState('All')
  const [detailsPickup, setDetailsPickup] = useState(null)
  const [actionModal, setActionModal] = useState({
    pickup: null,
    actionType: null,
  })
  const [demoNotice, setDemoNotice] = useState('')

  const acceptedPickups = useMemo(
    () =>
      pickups.filter(
        (item) =>
          item.requestStatus === 'Accepted' && item.allocatedQuantity > 0,
      ),
    [pickups],
  )

  const summaryCards = useMemo(() => {
    const upcoming = acceptedPickups.filter(
      (item) => item.status === 'Scheduled' || item.status === 'Confirmed',
    ).length
    const awaiting = acceptedPickups.filter(
      (item) => item.status === 'Ready for Pickup',
    ).length
    const inProgress = acceptedPickups.filter(
      (item) => item.status === 'In Progress',
    ).length
    const completed = acceptedPickups.filter(
      (item) => item.status === 'Completed',
    ).length

    return [
      {
        id: 'upcoming',
        label: 'Upcoming Pickups',
        value: upcoming,
        icon: CalendarCheck2,
        tint: 'bg-brand-cream border-brand-border',
      },
      {
        id: 'awaiting',
        label: 'Awaiting Collection',
        value: awaiting,
        icon: Clock,
        tint: 'bg-brand-yellow/45 border-brand-forest/15',
      },
      {
        id: 'in-progress',
        label: 'In Progress',
        value: inProgress,
        icon: Truck,
        tint: 'bg-brand-sage/60 border-brand-primary/20',
      },
      {
        id: 'completed',
        label: 'Completed Handovers',
        value: completed,
        icon: CheckCircle2,
        tint: 'bg-white border-brand-border',
      },
    ]
  }, [acceptedPickups])

  const statusCounts = useMemo(() => {
    const counts = { All: acceptedPickups.length }
    RECEIVER_PICKUP_STATUS_OPTIONS.forEach((status) => {
      counts[status] = acceptedPickups.filter(
        (item) => item.status === status,
      ).length
    })
    return counts
  }, [acceptedPickups])

  const filteredPickups = useMemo(() => {
    return acceptedPickups.filter((item) => {
      if (requestFilter && item.requestId !== requestFilter) {
        return false
      }
      if (statusFilter !== 'All' && item.status !== statusFilter) {
        return false
      }
      return true
    })
  }, [acceptedPickups, requestFilter, statusFilter])

  const handleConfirmAction = (target, actionType, payload) => {
    // Guard: never allow cancelled or completed pickups to be marked completed
    if (
      target.status === 'Cancelled' ||
      target.status === 'Completed' ||
      target.requestStatus !== 'Accepted' ||
      target.allocatedQuantity <= 0
    ) {
      return
    }

    if (actionType === 'report-issue') {
      setPickups((prev) =>
        prev.map((item) =>
          item.id === target.id
            ? {
                ...item,
                reportedIssue: {
                  type: payload.issueType,
                  note: payload.note,
                },
              }
            : item,
        ),
      )
      setDemoNotice(
        `Demo issue logged for "${target.donationName}" (${payload.issueType}). Frontend preview only.`,
      )
      return
    }

    const nextStatusMap = {
      'confirm-schedule': 'Confirmed',
      'acknowledge-ready': 'In Progress',
      'confirm-collection': 'Completed',
    }
    const nextStatus = nextStatusMap[actionType]
    if (!nextStatus) return

    setPickups((prev) =>
      prev.map((item) =>
        item.id === target.id &&
        item.status !== 'Cancelled' &&
        item.status !== 'Completed'
          ? {
              ...item,
              status: nextStatus,
              collectionNote: payload.note || item.collectionNote,
            }
          : item,
      ),
    )

    setDemoNotice(
      nextStatus === 'Completed'
        ? `Demo collection confirmed for "${target.donationName}". No real food collection occurred (backend not connected).`
        : `Demo status updated to "${nextStatus}" for "${target.donationName}" (frontend preview only).`,
    )
  }

  return (
    <div className="space-y-6 pb-10">
      <PageHeading
        eyebrow="Receiver Collection Tracker"
        title="Pickup Management"
        subtitle="Keep track of your confirmed food collections and handovers."
        onBack={() => navigate('/receiver/dashboard')}
        backLabel="Back to Overview"
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="primary" size="sm">
              Accepted &amp; Allocated Only
            </Badge>
            <Badge variant="warning" size="sm">
              Demo Data
            </Badge>
          </div>
        }
      />

      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-brand-border bg-brand-cream/70 px-4 py-2.5 text-xs text-brand-muted">
        <span>
          Donor transportation arrangements are read-only and set by the donor. All actions below run in local demo state only.
        </span>
        {requestFilter && (
          <button
            type="button"
            onClick={() => setSearchParams({})}
            className="font-semibold text-brand-primary hover:underline cursor-pointer"
          >
            Showing filtered pickup · View all pickups
          </button>
        )}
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
            Collection Summary
          </h2>
          <span className="inline-flex items-center rounded-full bg-brand-yellow/75 px-3 py-1 text-xs font-semibold text-brand-forest ring-1 ring-brand-forest/15">
            Demo data — sample pickup counts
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
        aria-label="Filter pickups by status"
        className="flex flex-wrap items-center gap-2"
      >
        {STATUS_TABS.map((status) => {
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

      {/* Pickup List */}
      {filteredPickups.length === 0 ? (
        <EmptyState
          icon={<Truck className="h-7 w-7 text-brand-primary" aria-hidden="true" />}
          title="No pickups match this view"
          description="Accepted and allocated food requests will appear here for collection tracking."
          action={
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                setStatusFilter('All')
                setSearchParams({})
              }}
            >
              Show All Pickups
            </Button>
          }
        />
      ) : (
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {filteredPickups.map((item) => {
            const isCompleted = item.status === 'Completed'
            const isCancelled = item.status === 'Cancelled'
            const canConfirmCollection =
              !isCancelled &&
              !isCompleted &&
              (item.status === 'Confirmed' ||
                item.status === 'Ready for Pickup' ||
                item.status === 'In Progress')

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
                  <span className="absolute left-3 top-3 rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-semibold text-brand-forest shadow-xs">
                    {item.category}
                  </span>
                  <div className="absolute right-3 top-3">
                    <Badge
                      variant={
                        RECEIVER_PICKUP_STATUS_VARIANT[item.status] || 'neutral'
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

                    <ul className="space-y-2 rounded-2xl border border-brand-border bg-brand-cream/65 p-3.5 text-xs text-brand-muted">
                      <li className="flex items-center gap-2">
                        <Package className="h-3.5 w-3.5 shrink-0 text-brand-primary" aria-hidden="true" />
                        <span>
                          Allocated:{' '}
                          <strong className="text-brand-forest">
                            {item.allocatedQuantity} {item.quantityUnit}
                          </strong>
                        </span>
                      </li>
                      <li className="flex items-center gap-2">
                        <MapPin className="h-3.5 w-3.5 shrink-0 text-brand-primary" aria-hidden="true" />
                        <span className="truncate">{item.pickupLocation}</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <Calendar className="h-3.5 w-3.5 shrink-0 text-brand-primary" aria-hidden="true" />
                        <span>{item.pickupSchedule}</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <Truck className="h-3.5 w-3.5 shrink-0 text-brand-primary" aria-hidden="true" />
                        <span>
                          Donor arrangement:{' '}
                          <strong className="text-brand-text">
                            {item.transportationArrangement}
                          </strong>
                        </span>
                      </li>
                    </ul>

                    {item.reportedIssue && (
                      <div className="rounded-xl border border-amber-300 bg-brand-yellow/60 px-3 py-2 text-xs font-medium text-brand-forest">
                        Demo issue logged: {item.reportedIssue.type}
                      </div>
                    )}
                  </div>

                  {/* Receiver Actions */}
                  <div className="space-y-2 border-t border-brand-border pt-3.5">
                    <div className="flex flex-wrap gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        leftIcon={<Eye className="h-3.5 w-3.5" />}
                        onClick={() => setDetailsPickup(item)}
                      >
                        View Details
                      </Button>

                      {item.status === 'Scheduled' && (
                        <Button
                          variant="secondary"
                          size="sm"
                          leftIcon={<CalendarCheck2 className="h-3.5 w-3.5" />}
                          onClick={() =>
                            setActionModal({
                              pickup: item,
                              actionType: 'confirm-schedule',
                            })
                          }
                        >
                          Confirm Pickup Schedule
                        </Button>
                      )}

                      {item.status === 'Ready for Pickup' && (
                        <Button
                          variant="secondary"
                          size="sm"
                          leftIcon={<PackageCheck className="h-3.5 w-3.5" />}
                          onClick={() =>
                            setActionModal({
                              pickup: item,
                              actionType: 'acknowledge-ready',
                            })
                          }
                        >
                          Acknowledge Ready for Pickup
                        </Button>
                      )}

                      {canConfirmCollection && (
                        <Button
                          variant="primary"
                          size="sm"
                          leftIcon={<CheckCircle2 className="h-3.5 w-3.5" />}
                          onClick={() =>
                            setActionModal({
                              pickup: item,
                              actionType: 'confirm-collection',
                            })
                          }
                        >
                          Confirm Collection
                        </Button>
                      )}

                      {!isCompleted && !isCancelled && (
                        <Button
                          variant="outline"
                          size="sm"
                          leftIcon={<AlertTriangle className="h-3.5 w-3.5" />}
                          onClick={() =>
                            setActionModal({
                              pickup: item,
                              actionType: 'report-issue',
                            })
                          }
                          className="border-red-200 text-red-700 hover:bg-red-50 hover:border-red-300"
                        >
                          Report a Pickup Issue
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

      {/* Pickup Details Modal */}
      <ReceiverPickupDetailsModal
        pickup={detailsPickup}
        isOpen={Boolean(detailsPickup)}
        onClose={() => setDetailsPickup(null)}
        onAction={(target, actionType) =>
          setActionModal({ pickup: target, actionType })
        }
      />

      {/* Action / Handover Confirmation Modal */}
      <ReceiverPickupActionModal
        key={`${actionModal.actionType || 'none'}-${actionModal.pickup?.id || 'none'}`}
        pickup={actionModal.pickup}
        actionType={actionModal.actionType}
        isOpen={Boolean(actionModal.pickup && actionModal.actionType)}
        onClose={() => setActionModal({ pickup: null, actionType: null })}
        onConfirm={handleConfirmAction}
        onSwitchToIssue={() =>
          setActionModal((prev) => ({
            ...prev,
            actionType: 'report-issue',
          }))
        }
      />
    </div>
  )
}
