import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Activity,
  AlertCircle,
  ArrowRight,
  BookmarkCheck,
  CheckCircle2,
  Clock,
  Inbox,
  Package,
  PlusCircle,
  RefreshCw,
  XCircle,
} from 'lucide-react'
import {
  Badge,
  Button,
  Card,
  EmptyState,
  LoadingSpinner,
} from '../../components/common'
import {
  fetchDonorDonations,
  fetchDonorPickups,
  fetchIncomingRequestsForDonor,
  formatPickupWindow,
  formatUnitLabel,
  getDonationStatusMeta,
} from '../../services'
import { formatDateTimeLabel } from '../../utils'

const REQUEST_STATUS_BADGE = {
  pending: 'warning',
  approved: 'primary',
  completed: 'success',
  rejected: 'danger',
  cancelled: 'neutral',
  expired: 'neutral',
}

const PICKUP_STATUS_BADGE = {
  scheduled: 'primary',
  in_progress: 'warning',
  picked_up: 'info',
  handed_over: 'success',
  failed: 'danger',
  cancelled: 'neutral',
}

/**
 * Live FoodCircle Donor Dashboard backed by Express/MongoDB donor donations, incoming requests, and pickups.
 */
export default function DonorDashboardPage() {
  const navigate = useNavigate()

  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [summary, setSummary] = useState({
    total: 0,
    draft: 0,
    available: 0,
    partially_reserved: 0,
    reserved: 0,
    completed: 0,
    expired: 0,
    cancelled: 0,
  })
  const [recentDonations, setRecentDonations] = useState([])
  const [recentRequests, setRecentRequests] = useState([])
  const [recentPickups, setRecentPickups] = useState([])

  const loadDashboardData = useCallback(async () => {
    setIsLoading(true)
    setError('')

    const [donationsResult, requestsResult, pickupsResult] =
      await Promise.allSettled([
        fetchDonorDonations({ page: 1, limit: 5, sort: 'newest' }),
        fetchIncomingRequestsForDonor({ page: 1, limit: 5, sort: 'newest' }),
        fetchDonorPickups({ page: 1, limit: 5, sort: 'newest' }),
      ])

    if (donationsResult.status === 'rejected') {
      setError(
        donationsResult.reason?.message ||
          'Unable to load your donor dashboard data.',
      )
      setIsLoading(false)
      return
    }

    const donData = donationsResult.value
    setSummary(
      donData.summary || {
        total: donData.pagination?.total || 0,
        draft: 0,
        available: 0,
        partially_reserved: 0,
        reserved: 0,
        completed: 0,
        expired: 0,
        cancelled: 0,
      },
    )
    setRecentDonations(Array.isArray(donData.donations) ? donData.donations : [])

    if (requestsResult.status === 'fulfilled') {
      setRecentRequests(
        Array.isArray(requestsResult.value?.requests)
          ? requestsResult.value.requests
          : [],
      )
    }

    if (pickupsResult.status === 'fulfilled') {
      setRecentPickups(
        Array.isArray(pickupsResult.value?.pickups)
          ? pickupsResult.value.pickups
          : [],
      )
    }

    setIsLoading(false)
  }, [])

  useEffect(() => {
    let active = true
    Promise.resolve().then(() => {
      if (active) loadDashboardData()
    })
    return () => {
      active = false
    }
  }, [loadDashboardData])

  const summaryCards = [
    {
      id: 'total-donations',
      label: 'Total Donations',
      value: summary.total,
      icon: Package,
      tint: 'bg-brand-cream border-brand-border',
    },
    {
      id: 'available-donations',
      label: 'Available',
      value: summary.available,
      icon: Clock,
      tint: 'bg-brand-sage/60 border-brand-primary/20',
    },
    {
      id: 'partially-reserved',
      label: 'Partially Reserved',
      value: summary.partially_reserved,
      icon: Inbox,
      tint: 'bg-brand-yellow/45 border-brand-forest/15',
    },
    {
      id: 'fully-reserved',
      label: 'Fully Reserved',
      value: summary.reserved,
      icon: BookmarkCheck,
      tint: 'bg-white border-brand-border',
    },
    {
      id: 'completed-donations',
      label: 'Completed',
      value: summary.completed,
      icon: CheckCircle2,
      tint: 'bg-brand-sage/45 border-brand-primary/20',
    },
    {
      id: 'expired-cancelled',
      label: 'Expired / Cancelled',
      value: (summary.expired || 0) + (summary.cancelled || 0),
      icon: XCircle,
      tint: 'bg-white border-brand-border',
    },
  ]

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <section className="relative overflow-hidden rounded-2xl border border-brand-border bg-brand-cream p-6 shadow-xs sm:p-8">
        <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-2.5 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="primary" dot>
                Donor Overview
              </Badge>
            </div>

            <h2 className="font-display-hand text-3xl font-bold text-brand-forest sm:text-4xl">
              Your generosity makes a difference.
            </h2>

            <p className="text-sm leading-6 text-brand-muted sm:text-base">
              Publish surplus meals, review incoming receiver requests, and coordinate smooth pickups from one place.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Button
              variant="outline"
              size="md"
              leftIcon={<RefreshCw className="h-4 w-4" />}
              onClick={loadDashboardData}
              disabled={isLoading}
            >
              Refresh
            </Button>
            <Button
              variant="primary"
              size="lg"
              leftIcon={<PlusCircle className="h-4 w-4" />}
              onClick={() => navigate('/donor/donate')}
            >
              Create Donation
            </Button>
          </div>
        </div>
      </section>

      {error && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
        >
          <span className="inline-flex items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0 text-red-600" aria-hidden="true" />
            <span>{error}</span>
          </span>
          <Button variant="outline" size="sm" onClick={loadDashboardData}>
            Retry
          </Button>
        </div>
      )}

      {isLoading ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-brand-border bg-white py-16 gap-3">
          <LoadingSpinner size="lg" label="Loading donor overview..." />
          <p className="text-sm text-brand-muted">
            Fetching your donations and incoming requests...
          </p>
        </div>
      ) : (
        <>
          {/* Donation Summary Cards */}
          <section className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-semibold text-brand-muted">
                Donation Summary
              </h3>
              {summary.draft > 0 && (
                <span className="text-xs font-medium text-brand-muted">
                  Includes {summary.draft} saved draft{summary.draft === 1 ? '' : 's'}
                </span>
              )}
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
              {summaryCards.map((card) => {
                const Icon = card.icon
                return (
                  <Card
                    key={card.id}
                    hoverable
                    padding="none"
                    className={`p-5 ${card.tint}`}
                  >
                    <div className="flex items-center gap-2 text-xs font-semibold text-brand-text sm:text-sm">
                      <Icon className="h-4 w-4 text-brand-muted shrink-0" aria-hidden="true" />
                      <span className="truncate">{card.label}</span>
                    </div>

                    <p className="mt-3 text-3xl font-bold tracking-tight text-brand-forest tabular-nums">
                      {card.value}
                    </p>
                  </Card>
                )
              })}
            </div>
          </section>

          {/* Recent Donations & Recent Incoming Requests */}
          <div className="grid gap-6 lg:grid-cols-2">
            <Card
              title="Recent Donations"
              subtitle="Your latest surplus food listings"
              headerAction={
                <Button
                  variant="outline"
                  size="sm"
                  rightIcon={<ArrowRight className="h-3.5 w-3.5" />}
                  onClick={() => navigate('/donor/donations')}
                >
                  View All
                </Button>
              }
            >
              {recentDonations.length === 0 ? (
                <EmptyState
                  icon={<Package className="h-7 w-7 text-brand-primary" aria-hidden="true" />}
                  title="No donations created yet"
                  description="Publish your first surplus food donation or save a draft to start sharing with verified community organizations."
                  action={
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => navigate('/donor/donate')}
                    >
                      Create Donation
                    </Button>
                  }
                />
              ) : (
                <div className="space-y-3">
                  {recentDonations.map((item) => {
                    const meta = getDonationStatusMeta(item.status)
                    return (
                      <div
                        key={item.id}
                        className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-brand-border bg-brand-cream/40 px-4 py-3"
                      >
                        <div className="min-w-0 flex-1 space-y-0.5">
                          <p className="truncate text-sm font-bold text-brand-text">
                            {item.foodName}
                          </p>
                          <p className="text-xs text-brand-muted">
                            {item.remainingQuantity} / {item.quantity}{' '}
                            {formatUnitLabel(item.unit)} ·{' '}
                            {formatPickupWindow(item.pickupStartTime, item.pickupEndTime)}
                          </p>
                        </div>
                        <Badge variant={meta.badgeVariant} size="sm" dot>
                          {meta.label}
                        </Badge>
                      </div>
                    )
                  })}
                </div>
              )}
            </Card>

            <Card
              title="Recent Requests"
              subtitle="Incoming requests from approved receivers"
              headerAction={
                <Button
                  variant="outline"
                  size="sm"
                  rightIcon={<ArrowRight className="h-3.5 w-3.5" />}
                  onClick={() => navigate('/donor/requests')}
                >
                  Manage Requests
                </Button>
              }
            >
              {recentRequests.length === 0 ? (
                <EmptyState
                  icon={<Inbox className="h-7 w-7 text-brand-primary" aria-hidden="true" />}
                  title="No incoming food requests yet"
                  description="When approved community organizations request your available donations, they will appear here for review."
                  action={
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => navigate('/donor/requests')}
                    >
                      Open Incoming Requests
                    </Button>
                  }
                />
              ) : (
                <div className="space-y-3">
                  {recentRequests.map((reqItem) => (
                    <div
                      key={reqItem.id}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-brand-border bg-brand-cream/40 px-4 py-3"
                    >
                      <div className="min-w-0 flex-1 space-y-0.5">
                        <p className="truncate text-sm font-bold text-brand-text">
                          {reqItem.receiver?.organizationName || 'Receiver Organization'}
                        </p>
                        <p className="truncate text-xs text-brand-muted">
                          Requested {reqItem.requestedQuantity}{' '}
                          {formatUnitLabel(reqItem.donation?.unit)} of{' '}
                          {reqItem.donation?.foodName || 'Donation'}
                        </p>
                      </div>
                      <Badge
                        variant={REQUEST_STATUS_BADGE[reqItem.status] || 'neutral'}
                        size="sm"
                      >
                        {reqItem.status}
                      </Badge>
                    </div>
                  ))}
                </div>
              )}
            </Card>
          </div>

          {/* Recent Pickup Activity */}
          <Card
            title="Recent Pickup Activity"
            subtitle="Scheduled food collections and handover confirmations"
            headerAction={
              <Button
                variant="outline"
                size="sm"
                onClick={() => navigate('/donor/pickups')}
              >
                Pickup Management
              </Button>
            }
          >
            {recentPickups.length === 0 ? (
              <div className="flex flex-col items-center justify-between gap-4 rounded-2xl border border-dashed border-brand-border bg-brand-cream/55 p-6 text-center sm:flex-row sm:text-left">
                <div className="flex flex-col items-center gap-3 sm:flex-row">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-brand-sage text-brand-forest">
                    <Activity className="h-6 w-6" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-sm font-bold text-brand-text sm:text-base">
                      No scheduled pickups yet
                    </p>
                    <p className="mt-0.5 text-xs text-brand-muted sm:text-sm">
                      Once a food request is approved and scheduled for pickup, its status and handover confirmation will appear here.
                    </p>
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                {recentPickups.map((pickup) => (
                  <div
                    key={pickup.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-brand-border bg-brand-cream/40 px-4 py-3"
                  >
                    <div className="min-w-0 flex-1 space-y-0.5">
                      <p className="truncate text-sm font-bold text-brand-text">
                        {pickup.donation?.foodName || 'Food Handover'}
                      </p>
                      <p className="truncate text-xs text-brand-muted">
                        Receiver:{' '}
                        {pickup.receiver?.organizationName ||
                          pickup.receiver?.fullName ||
                          'Approved Organization'}{' '}
                        · Scheduled {formatDateTimeLabel(pickup.scheduledPickupTime)}
                      </p>
                    </div>
                    <Badge
                      variant={PICKUP_STATUS_BADGE[pickup.status] || 'neutral'}
                      size="sm"
                    >
                      {String(pickup.status || '').replace('_', ' ')}
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </>
      )}
    </div>
  )
}
