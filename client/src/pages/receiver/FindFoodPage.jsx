import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  AlertCircle,
  AlertTriangle,
  Bookmark,
  Building2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Compass,
  Eye,
  Heart,
  MapPin,
  Package,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Truck,
} from 'lucide-react'
import {
  Badge,
  Button,
  Card,
  EmptyState,
  LoadingSpinner,
  PageHeading,
} from '../../components/common'
import { RequestFoodModal } from '../../components/receiver'
import { useSavedDonations } from '../../context'
import {
  fetchMatchingNearbyDonations,
  fetchMyFoodRequirement,
  fetchNearbyDonationsRaw,
  formatCategoryLabel,
  formatFoodTypeLabel,
  formatPickupWindow,
  formatTransportLabel,
  formatUnitLabel,
  getDonationStatusMeta,
  getDonationThumbnail,
} from '../../services'
import { formatDateTimeLabel, requestBrowserCoordinates } from '../../utils'

const PAGE_LIMIT = 12

function isEntryActiveAndSafe(entry) {
  const donation = entry?.donation || entry
  if (!donation) return false
  if (!['available', 'partially_reserved'].includes(donation.status)) {
    return false
  }
  if (typeof donation.remainingQuantity === 'number' && donation.remainingQuantity <= 0) {
    return false
  }
  const deadlineMs = Date.parse(donation.safetyDeadline || '')
  if (!Number.isFinite(deadlineMs) || deadlineMs <= Date.now()) {
    return false
  }
  return true
}

/**
 * FoodCircle Receiver Find Food page backed by GET /api/v1/matching/nearby and GET /api/v1/donations/nearby.
 */
export default function FindFoodPage() {
  const navigate = useNavigate()
  const { supportMessage: saveUnsupportedMessage } = useSavedDonations()

  const [browserCoords, setBrowserCoords] = useState(null)
  const [geoFeedback, setGeoFeedback] = useState({ status: 'idle', message: '' })
  const [isLocating, setIsLocating] = useState(false)
  const [requestTarget, setRequestTarget] = useState(null)
  const [requestNotice, setRequestNotice] = useState('')

  const [page, setPage] = useState(1)
  const [activeRequirement, setActiveRequirement] = useState(null)
  const [viewState, setViewState] = useState({
    status: 'loading', // 'loading' | 'matched' | 'nearby_fallback' | 'needs_location' | 'needs_requirements_or_location' | 'error'
    entries: [],
    pagination: {
      total: 0,
      page: 1,
      limit: PAGE_LIMIT,
      totalPages: 1,
      hasNextPage: false,
      hasPrevPage: false,
    },
    message: '',
  })

  const loadDiscoveries = useCallback(
    async (coordsOverride = browserCoords, targetPage = page) => {
      setViewState((prev) => ({ ...prev, status: 'loading', message: '' }))

      const reqPromise = fetchMyFoodRequirement()
      const matchParams = { page: targetPage, limit: PAGE_LIMIT }
      if (coordsOverride) {
        matchParams.latitude = coordsOverride.latitude
        matchParams.longitude = coordsOverride.longitude
      }
      const matchPromise = fetchMatchingNearbyDonations(matchParams)

      const [reqResult, matchResult] = await Promise.allSettled([
        reqPromise,
        matchPromise,
      ])

      const loadedRequirement =
        reqResult.status === 'fulfilled'
          ? reqResult.value?.requirement || null
          : null
      setActiveRequirement(loadedRequirement)

      if (matchResult.status === 'fulfilled') {
        const data = matchResult.value
        const rawMatches = Array.isArray(data?.matches) ? data.matches : []
        const normalized = rawMatches
          .map((item) => ({
            donation: item.donation || item,
            distanceKm:
              typeof item.distanceKm === 'number'
                ? item.distanceKm
                : item.donation?.distanceKm,
            matchScore: item.matchScore,
            matchReasons: Array.isArray(item.matchReasons)
              ? item.matchReasons
              : [],
            allergenInfoStatus: item.allergenInfoStatus || '',
            allergenWarning: item.allergenWarning || '',
            dietaryInfoStatus: item.dietaryInfoStatus || '',
            dietaryWarning: item.dietaryWarning || '',
          }))
          .filter(isEntryActiveAndSafe)

        setViewState({
          status: 'matched',
          entries: normalized,
          pagination: data?.pagination || {
            total: normalized.length,
            page: targetPage,
            limit: PAGE_LIMIT,
            totalPages: 1,
            hasNextPage: false,
            hasPrevPage: false,
          },
          message: '',
        })
        return
      }

      const matchError = matchResult.reason

      // 404: No active FoodRequirement configured. If user supplied browser location, fall back to /donations/nearby.
      if (matchError?.status === 404) {
        if (coordsOverride) {
          try {
            const nearbyData = await fetchNearbyDonationsRaw({
              latitude: coordsOverride.latitude,
              longitude: coordsOverride.longitude,
              radiusKm: 25,
              page: targetPage,
              limit: PAGE_LIMIT,
            })
            const rawList = Array.isArray(nearbyData?.donations)
              ? nearbyData.donations
              : []
            const normalized = rawList
              .map((donation) => ({
                donation,
                distanceKm: donation.distanceKm,
                matchScore: null,
                matchReasons: [],
                allergenInfoStatus:
                  Array.isArray(donation.allergens) &&
                  donation.allergens.length > 0
                    ? 'declared'
                    : donation.ingredients?.trim()
                      ? 'partial'
                      : 'unknown',
                allergenWarning:
                  !Array.isArray(donation.allergens) ||
                  donation.allergens.length === 0
                    ? 'Allergen details were not explicitly listed by the donor. Verify before distribution.'
                    : '',
                dietaryInfoStatus: donation.foodType ? 'declared' : 'unknown',
                dietaryWarning: '',
              }))
              .filter(isEntryActiveAndSafe)

            setViewState({
              status: 'nearby_fallback',
              entries: normalized,
              pagination: nearbyData?.pagination || {
                total: normalized.length,
                page: targetPage,
                limit: PAGE_LIMIT,
                totalPages: 1,
                hasNextPage: false,
                hasPrevPage: false,
              },
              message:
                'Showing available nearby donations ordered nearest-first. Configure Food Requirements for personalized distance and dietary matching.',
            })
            return
          } catch (fallbackErr) {
            setViewState((prev) => ({
              ...prev,
              status: 'error',
              entries: [],
              message:
                fallbackErr?.message ||
                'Unable to load nearby food donations right now.',
            }))
            return
          }
        }

        setViewState((prev) => ({
          ...prev,
          status: 'needs_requirements_or_location',
          entries: [],
          message:
            matchError.message ||
            'Configure your Food Requirements for matched discovery, or share your browser location to view nearby available donations.',
        }))
        return
      }

      // 400: Active requirement exists, but user has no saved coordinates and has not shared location yet.
      if (matchError?.status === 400) {
        setViewState((prev) => ({
          ...prev,
          status: 'needs_location',
          entries: [],
          message:
            matchError.message ||
            'Share your browser location to discover eligible donations within your preferred distance.',
        }))
        return
      }

      setViewState((prev) => ({
        ...prev,
        status: 'error',
        entries: [],
        message:
          matchError?.message ||
          'Unable to load nearby matched food donations right now.',
      }))
    },
    [browserCoords, page],
  )

  useEffect(() => {
    let active = true
    Promise.resolve().then(() => {
      if (active) {
        loadDiscoveries(browserCoords, page)
      }
    })
    return () => {
      active = false
    }
  }, [loadDiscoveries, browserCoords, page])

  const handleUseBrowserLocation = async () => {
    if (isLocating) return
    setIsLocating(true)
    const outcome = await requestBrowserCoordinates()
    setIsLocating(false)

    if (outcome.status === 'ok' && outcome.coords) {
      setGeoFeedback({
        status: 'ok',
        message: 'Using your current browser location for distance matching.',
      })
      setPage(1)
      setBrowserCoords(outcome.coords)
      return
    }

    setGeoFeedback({
      status: outcome.status,
      message: outcome.message,
    })
  }

  const handleViewDetails = (entry) => {
    const donation = entry.donation
    navigate(`/donations/${donation.id}`, {
      state: {
        from: '/receiver/discover',
        distanceKm: entry.distanceKm,
        matchScore: entry.matchScore,
        allergenWarning: entry.allergenWarning,
        dietaryWarning: entry.dietaryWarning,
      },
    })
  }

  const hasResults =
    (viewState.status === 'matched' ||
      viewState.status === 'nearby_fallback') &&
    viewState.entries.length > 0

  return (
    <div className="space-y-6 pb-10">
      <PageHeading
        eyebrow="Free Food Discovery"
        title="Find Food Near You"
        subtitle="Discover available food donations from generous donors in your community."
        onBack={() => navigate('/receiver/dashboard')}
        backLabel="Back to Overview"
        actions={
          <div className="flex flex-wrap items-center gap-2.5">
            <Button
              variant="outline"
              size="sm"
              leftIcon={<Compass className="h-4 w-4" />}
              isLoading={isLocating}
              onClick={handleUseBrowserLocation}
            >
              {browserCoords ? 'Refresh Location' : 'Use My Location'}
            </Button>
            <Button
              variant="outline"
              size="sm"
              leftIcon={<RefreshCw className="h-4 w-4" />}
              onClick={() => loadDiscoveries(browserCoords, page)}
            >
              Refresh
            </Button>
            <Button
              variant="secondary"
              size="sm"
              leftIcon={<Bookmark className="h-4 w-4" />}
              onClick={() => navigate('/receiver/saved')}
            >
              Saved Donations
            </Button>
          </div>
        }
      />

      {/* Free Donation & Authoritative Matching Summary Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-brand-border bg-brand-cream/75 px-4 py-3 text-xs text-brand-muted sm:text-sm">
        <span>
          {viewState.status === 'matched' && activeRequirement?.maxDistanceKm
            ? `Ranked by your active Food Requirements within ${activeRequirement.maxDistanceKm} km. Exact donor addresses stay private until request approval.`
            : 'Ordered using verified server distance and safety deadlines. Exact donor addresses stay private until request approval.'}
        </span>
        <span className="font-semibold text-brand-forest">
          100% Free Food Donations
        </span>
      </div>

      {/* Browser Geolocation Feedback Banner */}
      {geoFeedback.message && (
        <div
          role={geoFeedback.status === 'ok' ? 'status' : 'alert'}
          className={`flex flex-wrap items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-xs font-medium sm:text-sm ${
            geoFeedback.status === 'ok'
              ? 'border-brand-primary/25 bg-brand-sage/65 text-brand-forest'
              : 'border-amber-300 bg-brand-yellow/60 text-brand-forest'
          }`}
        >
          <span className="flex items-center gap-2">
            {geoFeedback.status === 'ok' ? (
              <Compass className="h-4 w-4 shrink-0" aria-hidden="true" />
            ) : (
              <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
            )}
            <span>{geoFeedback.message}</span>
          </span>
          <button
            type="button"
            onClick={() => setGeoFeedback({ status: 'idle', message: '' })}
            className="shrink-0 text-xs font-bold underline hover:no-underline cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Fallback Notice when using /donations/nearby without active requirements */}
      {viewState.status === 'nearby_fallback' && (
        <div
          role="status"
          className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-brand-primary/25 bg-brand-sage/55 px-4 py-3 text-xs font-medium text-brand-forest sm:text-sm"
        >
          <span>{viewState.message}</span>
          <Button
            variant="primary"
            size="sm"
            onClick={() => navigate('/receiver/requirements')}
          >
            Set Food Requirements
          </Button>
        </div>
      )}

      {requestNotice && (
        <div
          role="status"
          className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-brand-primary/25 bg-brand-sage/65 px-4 py-3 text-xs font-medium text-brand-forest sm:text-sm"
        >
          <span>{requestNotice}</span>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => navigate('/receiver/requests')}
              className="text-xs font-bold underline hover:no-underline cursor-pointer"
            >
              View My Requests
            </button>
            <button
              type="button"
              onClick={() => setRequestNotice('')}
              className="text-xs font-bold underline hover:no-underline cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}

      {/* Main Content */}
      {viewState.status === 'loading' ? (
        <Card className="bg-white py-14">
          <LoadingSpinner
            size="lg"
            label="Finding eligible nearby food donations..."
          />
        </Card>
      ) : viewState.status === 'needs_location' ? (
        <EmptyState
          icon={<Compass className="h-7 w-7 text-brand-primary" aria-hidden="true" />}
          title="Share location to find nearby food"
          description={viewState.message}
          action={
            <div className="flex flex-wrap justify-center gap-2.5">
              <Button
                variant="primary"
                size="sm"
                leftIcon={<Compass className="h-4 w-4" />}
                isLoading={isLocating}
                onClick={handleUseBrowserLocation}
              >
                Use My Current Location
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => navigate('/receiver/requirements')}
              >
                Review Food Requirements
              </Button>
            </div>
          }
        />
      ) : viewState.status === 'needs_requirements_or_location' ? (
        <EmptyState
          icon={<Heart className="h-7 w-7 text-brand-primary" aria-hidden="true" />}
          title="Enable location or Food Requirements to browse"
          description={viewState.message}
          action={
            <div className="flex flex-wrap justify-center gap-2.5">
              <Button
                variant="primary"
                size="sm"
                leftIcon={<Compass className="h-4 w-4" />}
                isLoading={isLocating}
                onClick={handleUseBrowserLocation}
              >
                Use My Current Location
              </Button>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => navigate('/receiver/requirements')}
              >
                Configure Food Requirements
              </Button>
            </div>
          }
        />
      ) : viewState.status === 'error' ? (
        <EmptyState
          icon={<AlertCircle className="h-7 w-7 text-red-600" aria-hidden="true" />}
          title="Unable to load nearby donations"
          description={viewState.message}
          action={
            <Button
              variant="primary"
              size="sm"
              onClick={() => loadDiscoveries(browserCoords, page)}
            >
              Retry
            </Button>
          }
        />
      ) : !hasResults ? (
        <EmptyState
          icon={<Package className="h-7 w-7 text-brand-primary" aria-hidden="true" />}
          title="No eligible food donations available nearby"
          description={
            viewState.status === 'matched' && activeRequirement?.maxDistanceKm
              ? `No active surplus donations currently match your requirements within ${activeRequirement.maxDistanceKm} km. Try widening your distance limit or check back soon.`
              : 'No active surplus food donations were found near your location right now.'
          }
          action={
            <div className="flex flex-wrap justify-center gap-2.5">
              <Button
                variant="primary"
                size="sm"
                onClick={() => navigate('/receiver/requirements')}
              >
                Update Food Requirements
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => loadDiscoveries(browserCoords, page)}
              >
                Refresh Listings
              </Button>
            </div>
          }
        />
      ) : (
        <>
          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {viewState.entries.map((entry) => {
              const item = entry.donation
              const statusMeta = getDonationStatusMeta(item.status)
              const donorLabel =
                item.donor?.organizationName ||
                item.donor?.fullName ||
                'Community Donor'
              const donorType = item.donor?.organizationType || ''
              const hasDeclaredAllergens =
                Array.isArray(item.allergens) && item.allergens.length > 0

              return (
                <Card
                  key={item.id}
                  padding="none"
                  hoverable
                  className="group flex flex-col overflow-hidden bg-white"
                >
                  <div className="relative overflow-hidden">
                    <img
                      src={getDonationThumbnail(item)}
                      alt={item.foodName}
                      loading="lazy"
                      decoding="async"
                      className="aspect-4/3 w-full object-cover"
                    />
                    <span className="absolute left-3 top-3 rounded-full bg-brand-sage/95 px-2.5 py-1 text-[11px] font-bold tracking-wide text-brand-forest shadow-xs ring-1 ring-brand-forest/15">
                      FREE FOOD DONATION
                    </span>
                    <div className="absolute right-3 top-3 flex flex-col items-end gap-1.5">
                      <Badge
                        variant={statusMeta.badgeVariant}
                        size="sm"
                        dot
                        className="shadow-xs"
                      >
                        {statusMeta.label}
                      </Badge>
                      {typeof entry.matchScore === 'number' && (
                        <Badge
                          variant="success"
                          size="sm"
                          icon={<Sparkles className="h-3 w-3" />}
                          className="shadow-xs"
                        >
                          {Math.round(entry.matchScore)}% Match
                        </Badge>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-1 flex-col justify-between space-y-4 p-5">
                    <div className="space-y-3">
                      <div className="space-y-1.5">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <Badge variant="neutral" size="sm">
                            {formatCategoryLabel(item.category)}
                          </Badge>
                          {item.foodType && (
                            <Badge variant="primary" size="sm">
                              {formatFoodTypeLabel(item.foodType)}
                            </Badge>
                          )}
                        </div>
                        <h2 className="text-lg font-bold leading-snug text-brand-forest">
                          {item.foodName}
                        </h2>
                        <p className="flex items-center gap-1.5 text-xs font-semibold text-brand-primary">
                          <Building2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          <span>
                            {donorLabel}
                            {donorType ? ` · ${donorType}` : ''}
                          </span>
                        </p>
                      </div>

                      <ul className="space-y-2 rounded-2xl border border-brand-border bg-brand-cream/70 p-3.5 text-xs text-brand-muted">
                        <li className="flex items-center gap-2">
                          <Package className="h-4 w-4 shrink-0 text-brand-muted" aria-hidden="true" />
                          <span>
                            Available:{' '}
                            <strong className="text-brand-forest">
                              {item.remainingQuantity} {formatUnitLabel(item.unit)}
                            </strong>
                          </span>
                        </li>
                        <li className="flex items-center gap-2">
                          <MapPin className="h-4 w-4 shrink-0 text-brand-muted" aria-hidden="true" />
                          <span>
                            {item.approximateLocation}
                            {typeof entry.distanceKm === 'number' && (
                              <>
                                {' '}
                                ·{' '}
                                <strong className="text-brand-text">
                                  {entry.distanceKm} km away
                                </strong>
                              </>
                            )}
                          </span>
                        </li>
                        <li className="flex items-center gap-2">
                          <Clock className="h-4 w-4 shrink-0 text-brand-muted" aria-hidden="true" />
                          <span>
                            Pickup:{' '}
                            {formatPickupWindow(
                              item.pickupStartTime,
                              item.pickupEndTime,
                            )}
                          </span>
                        </li>
                        <li className="flex items-center gap-2">
                          <ShieldCheck className="h-4 w-4 shrink-0 text-brand-muted" aria-hidden="true" />
                          <span>
                            Safety Deadline:{' '}
                            <strong className="text-brand-text">
                              {formatDateTimeLabel(item.safetyDeadline)}
                            </strong>
                          </span>
                        </li>
                        <li className="flex items-center gap-2">
                          <Truck className="h-4 w-4 shrink-0 text-brand-muted" aria-hidden="true" />
                          <span>
                            Transport (Donor-set):{' '}
                            <strong className="text-brand-text">
                              {formatTransportLabel(
                                item.transportationPreference,
                              )}
                            </strong>
                          </span>
                        </li>
                      </ul>

                      {/* Allergen & Food Safety Transparency */}
                      {hasDeclaredAllergens ? (
                        <div className="rounded-xl border border-brand-border bg-white px-3 py-2 text-xs text-brand-text">
                          <span className="font-semibold text-brand-forest">
                            Declared Allergens:
                          </span>{' '}
                          {item.allergens.join(', ')}
                        </div>
                      ) : entry.allergenInfoStatus === 'unknown' ||
                        entry.allergenWarning ? (
                        <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-brand-yellow/45 px-3 py-2 text-xs text-brand-forest">
                          <AlertTriangle
                            className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-700"
                            aria-hidden="true"
                          />
                          <span>
                            {entry.allergenWarning ||
                              'Allergens not specified by donor — verify before distribution.'}
                          </span>
                        </div>
                      ) : null}
                    </div>

                    {/* Card Actions */}
                    <div className="space-y-2 border-t border-brand-border pt-3.5">
                      <div className="grid grid-cols-2 gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          leftIcon={<Eye className="h-3.5 w-3.5" />}
                          onClick={() => handleViewDetails(entry)}
                        >
                          View Donation
                        </Button>

                        <Button
                          variant="outline"
                          size="sm"
                          disabled
                          title={saveUnsupportedMessage}
                          leftIcon={<Bookmark className="h-3.5 w-3.5" />}
                        >
                          Save Soon
                        </Button>
                      </div>

                      <Button
                        variant="primary"
                        size="sm"
                        fullWidth
                        leftIcon={<Heart className="h-3.5 w-3.5" />}
                        onClick={() =>
                          setRequestTarget({
                            donation: item,
                            allergenWarning: entry.allergenWarning || '',
                          })
                        }
                      >
                        Request Food
                      </Button>
                    </div>
                  </div>
                </Card>
              )
            })}
          </div>

          {viewState.pagination.totalPages > 1 && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-brand-border bg-white px-4 py-3 text-xs text-brand-muted sm:text-sm">
              <span>
                Page {viewState.pagination.page} of{' '}
                {viewState.pagination.totalPages} ({viewState.pagination.total}{' '}
                available donations)
              </span>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={!viewState.pagination.hasPrevPage}
                  leftIcon={<ChevronLeft className="h-4 w-4" />}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  Previous
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={!viewState.pagination.hasNextPage}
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

      <RequestFoodModal
        key={requestTarget?.donation?.id || 'find-food-request-modal'}
        donation={requestTarget?.donation || null}
        allergenWarning={requestTarget?.allergenWarning || ''}
        isOpen={Boolean(requestTarget)}
        onClose={() => setRequestTarget(null)}
        onSubmitted={(response) => {
          const reqDoc = response?.request
          setRequestNotice(
            `Pending food request submitted for "${reqDoc?.donation?.foodName || 'donation'}". Reservation occurs only after donor approval.`,
          )
          loadDiscoveries(browserCoords, page)
        }}
      />
    </div>
  )
}
