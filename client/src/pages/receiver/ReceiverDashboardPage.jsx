import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  AlertCircle,
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  ClipboardList,
  Clock,
  Compass,
  Heart,
  MapPin,
  PackageCheck,
  RefreshCw,
  Search,
  Sparkles,
  Truck,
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
  fetchMatchingNearbyDonations,
  fetchMyReceiverRequests,
  fetchNearbyDonationsRaw,
  fetchReceiverPickups,
  formatCategoryLabel,
  formatPickupWindow,
  formatUnitLabel,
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
 * Live FoodCircle Receiver Dashboard backed by requests, pickups, and nearby matching APIs.
 */
export default function ReceiverDashboardPage() {
  const navigate = useNavigate()

  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')

  const [requestSummary, setRequestSummary] = useState({
    total: 0,
    pending: 0,
    approved: 0,
    rejected: 0,
    cancelled: 0,
    expired: 0,
    completed: 0,
  })
  const [completedPickupsCount, setCompletedPickupsCount] = useState(0)
  const [recentRequests, setRecentRequests] = useState([])
  const [recentPickups, setRecentPickups] = useState([])

  const [nearbyState, setNearbyState] = useState({
    status: 'idle', // 'ready' | 'missing_requirements' | 'missing_location' | 'error'
    total: null,
    items: [],
    message: '',
  })

  const loadNearbyWithCoordinates = useCallback(async (coords = null) => {
    const matchParams = { page: 1, limit: 4 }
    if (coords) {
      matchParams.latitude = coords.latitude
      matchParams.longitude = coords.longitude
    }

    try {
      const matchRes = await fetchMatchingNearbyDonations(matchParams)
      const list = Array.isArray(matchRes?.matches) ? matchRes.matches : []
      setNearbyState({
        status: 'ready',
        total: matchRes?.pagination?.total ?? list.length,
        items: list.map((entry) => ({
          ...(entry.donation || entry),
          matchScore: entry.matchScore,
          distanceKm: entry.distanceKm,
        })),
        message: '',
      })
      return
    } catch (matchError) {
      if (matchError?.status === 404) {
        if (coords) {
          try {
            const rawRes = await fetchNearbyDonationsRaw({
              latitude: coords.latitude,
              longitude: coords.longitude,
              radiusKm: 15,
              page: 1,
              limit: 4,
            })
            const rawList = Array.isArray(rawRes?.donations)
              ? rawRes.donations
              : []
            setNearbyState({
              status: 'ready',
              total: rawRes?.pagination?.total ?? rawList.length,
              items: rawList,
              message: '',
            })
            return
          } catch {
            // fall through to missing_requirements state cleanly
          }
        }
        setNearbyState({
          status: 'missing_requirements',
          total: null,
          items: [],
          message:
            matchError.message ||
            'Configure your Food Requirements to view matched nearby donations.',
        })
        return
      }

      if (matchError?.status === 400) {
        setNearbyState({
          status: 'missing_location',
          total: null,
          items: [],
          message:
            matchError.message ||
            'Share your browser location to discover nearby available food.',
        })
        return
      }

      setNearbyState({
        status: 'error',
        total: null,
        items: [],
        message: matchError?.message || 'Unable to load nearby donations.',
      })
    }
  }, [])

  const loadDashboardData = useCallback(async () => {
    setIsLoading(true)
    setError('')

    const [requestsRes, pickupsRes, completedPickupsRes] =
      await Promise.allSettled([
        fetchMyReceiverRequests({ page: 1, limit: 5, sort: 'newest' }),
        fetchReceiverPickups({ page: 1, limit: 5, sort: 'newest' }),
        fetchReceiverPickups({ page: 1, limit: 1, status: 'handed_over' }),
      ])

    if (requestsRes.status === 'rejected') {
      setError(
        requestsRes.reason?.message ||
          'Unable to load your receiver dashboard data.',
      )
      setIsLoading(false)
      return
    }

    const reqData = requestsRes.value
    setRequestSummary(
      reqData?.summary || {
        total: reqData?.pagination?.total || 0,
        pending: 0,
        approved: 0,
        rejected: 0,
        cancelled: 0,
        expired: 0,
        completed: 0,
      },
    )
    setRecentRequests(Array.isArray(reqData?.requests) ? reqData.requests : [])

    if (pickupsRes.status === 'fulfilled') {
      setRecentPickups(
        Array.isArray(pickupsRes.value?.pickups) ? pickupsRes.value.pickups : [],
      )
    }

    if (completedPickupsRes.status === 'fulfilled') {
      setCompletedPickupsCount(
        completedPickupsRes.value?.pagination?.total || 0,
      )
    }

    await loadNearbyWithCoordinates(null)
    setIsLoading(false)
  }, [loadNearbyWithCoordinates])

  useEffect(() => {
    let active = true
    Promise.resolve().then(() => {
      if (active) loadDashboardData()
    })
    return () => {
      active = false
    }
  }, [loadDashboardData])

  const handleUseBrowserLocation = () => {
    if (!navigator.geolocation) {
      setNearbyState((prev) => ({
        ...prev,
        message: 'Geolocation is not supported by your browser.',
      }))
      return
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        loadNearbyWithCoordinates({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        })
      },
      () => {
        setNearbyState((prev) => ({
          ...prev,
          message:
            'Location permission was denied. Enable browser location to search nearby food.',
        }))
      },
    )
  }

  const summaryCards = [
    {
      id: 'total-requests',
      label: 'Total Requests',
      value: requestSummary.total,
      icon: ClipboardList,
      tint: 'bg-brand-cream border-brand-border',
    },
    {
      id: 'pending-requests',
      label: 'Pending Requests',
      value: requestSummary.pending,
      icon: Clock,
      tint: 'bg-brand-yellow/45 border-brand-forest/15',
    },
    {
      id: 'approved-requests',
      label: 'Approved Requests',
      value: requestSummary.approved,
      icon: CheckCircle2,
      tint: 'bg-brand-sage/60 border-brand-primary/20',
    },
    {
      id: 'rejected-cancelled',
      label: 'Rejected / Cancelled',
      value:
        (requestSummary.rejected || 0) +
        (requestSummary.cancelled || 0) +
        (requestSummary.expired || 0),
      icon: XCircle,
      tint: 'bg-white border-brand-border',
    },
    {
      id: 'completed-pickups',
      label: 'Completed Pickups',
      value: completedPickupsCount,
      icon: PackageCheck,
      tint: 'bg-brand-sage/45 border-brand-primary/20',
    },
    {
      id: 'nearby-food',
      label: 'Nearby Available',
      value: nearbyState.total !== null ? nearbyState.total : '—',
      icon: MapPin,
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
                Receiver Overview
              </Badge>
            </div>

            <h2 className="font-display-hand text-3xl font-bold text-brand-forest sm:text-4xl">
              Let&apos;s make every meal count.
            </h2>

            <p className="text-sm leading-6 text-brand-muted sm:text-base">
              Discover nearby food donations matched to your organization&apos;s requirements and track upcoming handovers.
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
              leftIcon={<Search className="h-4 w-4" />}
              onClick={() => navigate('/receiver/discover')}
            >
              Find Food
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
          <LoadingSpinner size="lg" label="Loading receiver overview..." />
          <p className="text-sm text-brand-muted">
            Fetching your requests, pickups, and nearby food availability...
          </p>
        </div>
      ) : (
        <>
          {/* Summary Cards */}
          <section className="space-y-3">
            <h3 className="text-sm font-semibold text-brand-muted">
              Receiver Activity Summary
            </h3>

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

          {/* Nearby Food Donations & Recent Requests */}
          <div className="grid gap-6 lg:grid-cols-2">
            <Card
              title="Available Nearby Food"
              subtitle="Donations matched to your active Food Requirements and distance radius"
              headerAction={
                <Button
                  variant="outline"
                  size="sm"
                  rightIcon={<ArrowRight className="h-3.5 w-3.5" />}
                  onClick={() => navigate('/receiver/discover')}
                >
                  Find Food
                </Button>
              }
            >
              {nearbyState.status === 'ready' && nearbyState.items.length > 0 ? (
                <div className="space-y-3">
                  {nearbyState.items.map((item) => (
                    <div
                      key={item.id}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-brand-border bg-brand-cream/40 px-4 py-3"
                    >
                      <div className="min-w-0 flex-1 space-y-0.5">
                        <p className="truncate text-sm font-bold text-brand-text">
                          {item.foodName}
                        </p>
                        <p className="truncate text-xs text-brand-muted">
                          {formatCategoryLabel(item.category)} ·{' '}
                          {item.remainingQuantity} {formatUnitLabel(item.unit)} ·{' '}
                          {item.approximateLocation}
                          {typeof item.distanceKm === 'number'
                            ? ` (${item.distanceKm} km away)`
                            : ''}
                        </p>
                      </div>
                      {typeof item.matchScore === 'number' ? (
                        <Badge variant="success" size="sm" icon={<Sparkles className="h-3 w-3" />}>
                          {Math.round(item.matchScore)}% match
                        </Badge>
                      ) : (
                        <Badge variant="primary" size="sm">
                          Available
                        </Badge>
                      )}
                    </div>
                  ))}
                </div>
              ) : nearbyState.status === 'ready' ? (
                <EmptyState
                  icon={<MapPin className="h-7 w-7 text-brand-primary" aria-hidden="true" />}
                  title="No matching donations nearby right now"
                  description="No active surplus food donations currently match your distance and dietary filters. Check back soon or review your distance limit."
                  action={
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => navigate('/receiver/requirements')}
                    >
                      Review Food Requirements
                    </Button>
                  }
                />
              ) : nearbyState.status === 'missing_requirements' ? (
                <EmptyState
                  icon={<Heart className="h-7 w-7 text-brand-primary" aria-hidden="true" />}
                  title="Set up your Food Requirements"
                  description={nearbyState.message}
                  action={
                    <div className="flex flex-wrap justify-center gap-2">
                      <Button
                        variant="primary"
                        size="sm"
                        onClick={() => navigate('/receiver/requirements')}
                      >
                        Configure Requirements
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        leftIcon={<Compass className="h-3.5 w-3.5" />}
                        onClick={handleUseBrowserLocation}
                      >
                        Use Location Anyway
                      </Button>
                    </div>
                  }
                />
              ) : nearbyState.status === 'missing_location' ? (
                <EmptyState
                  icon={<Compass className="h-7 w-7 text-brand-primary" aria-hidden="true" />}
                  title="Location needed for nearby matching"
                  description={nearbyState.message}
                  action={
                    <Button
                      variant="primary"
                      size="sm"
                      leftIcon={<Compass className="h-4 w-4" />}
                      onClick={handleUseBrowserLocation}
                    >
                      Share Current Location
                    </Button>
                  }
                />
              ) : (
                <EmptyState
                  icon={<AlertCircle className="h-7 w-7 text-amber-600" aria-hidden="true" />}
                  title="Could not check nearby matches"
                  description={nearbyState.message}
                  action={
                    <Button variant="outline" size="sm" onClick={loadDashboardData}>
                      Retry
                    </Button>
                  }
                />
              )}
            </Card>

            <Card
              title="Recent Requests"
              subtitle="Your organization's submitted food donation requests"
              headerAction={
                <Button
                  variant="outline"
                  size="sm"
                  rightIcon={<ArrowRight className="h-3.5 w-3.5" />}
                  onClick={() => navigate('/receiver/requests')}
                >
                  View Requests
                </Button>
              }
            >
              {recentRequests.length === 0 ? (
                <EmptyState
                  icon={<ClipboardList className="h-7 w-7 text-brand-primary" aria-hidden="true" />}
                  title="No requests submitted yet"
                  description="Requests your organization submits for surplus meals, bakery items, or produce will be tracked here."
                  action={
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => navigate('/receiver/discover')}
                    >
                      Find Food Near You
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
                          {reqItem.donation?.foodName || 'Food Donation'}
                        </p>
                        <p className="truncate text-xs text-brand-muted">
                          Requested {reqItem.requestedQuantity}{' '}
                          {formatUnitLabel(reqItem.donation?.unit)} · Preferred{' '}
                          {formatDateTimeLabel(reqItem.preferredPickupTime)}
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
            subtitle="Confirmed collection schedules and handover confirmations"
            headerAction={
              <div className="flex flex-wrap gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  leftIcon={<Truck className="h-4 w-4 text-brand-primary" />}
                  onClick={() => navigate('/receiver/pickups')}
                >
                  Pickup Management
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  leftIcon={<Heart className="h-4 w-4 text-brand-primary" />}
                  onClick={() => navigate('/receiver/requirements')}
                >
                  Food Requirements
                </Button>
              </div>
            }
          >
            {recentPickups.length === 0 ? (
              <div className="flex flex-col items-center justify-between gap-4 rounded-2xl border border-dashed border-brand-border bg-brand-cream/55 p-6 text-center sm:flex-row sm:text-left">
                <div className="flex flex-col items-center gap-3 sm:flex-row">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-brand-sage text-brand-forest">
                    <CalendarClock className="h-6 w-6" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-sm font-bold text-brand-text sm:text-base">
                      No scheduled pickups yet
                    </p>
                    <p className="mt-0.5 text-xs text-brand-muted sm:text-sm">
                      Confirmed collection times, transport arrangements, and handover confirmations will appear here once a request is approved and scheduled.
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
                        {pickup.donation?.foodName || 'Scheduled Pickup'}
                      </p>
                      <p className="truncate text-xs text-brand-muted">
                        Scheduled {formatDateTimeLabel(pickup.scheduledPickupTime)} ·{' '}
                        {formatPickupWindow(
                          pickup.donation?.pickupStartTime,
                          pickup.donation?.pickupEndTime,
                        )}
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
