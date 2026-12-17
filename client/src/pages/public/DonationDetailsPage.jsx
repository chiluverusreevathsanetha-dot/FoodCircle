import { useCallback, useEffect, useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import {
  AlertCircle,
  AlertTriangle,
  ArrowLeft,
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  MapPin,
  Package,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Thermometer,
  Truck,
  UserCheck,
  Utensils,
} from 'lucide-react'
import {
  Badge,
  Button,
  Card,
  EmptyState,
  LoadingSpinner,
} from '../../components/common'
import { RequestFoodModal } from '../../components/receiver'
import { useAuth } from '../../context'
import {
  fetchDonationById,
  formatCategoryLabel,
  formatFoodTypeLabel,
  formatPickupWindow,
  formatTransportLabel,
  formatUnitLabel,
  getDonationStatusMeta,
  getDonationThumbnail,
} from '../../services'
import { formatDateTimeLabel } from '../../utils'

function getTransportDescription(pref) {
  if (pref === 'donor_delivery') {
    return 'The donor has selected to deliver this food batch to the confirmed receiver.'
  }
  if (pref === 'receiver_collection') {
    return 'Confirmed receivers coordinate collection directly from the donor’s pickup area.'
  }
  return 'Transportation arrangement will be finalized directly between donor and receiver after request acceptance.'
}

/**
 * Live Food Donation Details page backed by GET /api/v1/donations/:id.
 * Protects exact pickup addresses for unauthorized viewers and validates real availability.
 */
export default function DonationDetailsPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const location = useLocation()
  const { user, isAuthenticated } = useAuth()

  const navContext = location.state || {}
  const backPath =
    typeof navContext.from === 'string' && navContext.from.startsWith('/')
      ? navContext.from
      : '/browse'
  const backLabel =
    backPath === '/receiver/discover'
      ? 'Back to Find Food'
      : backPath === '/receiver/dashboard'
        ? 'Back to Receiver Overview'
        : 'Back to Available Food'

  const [donation, setDonation] = useState(null)
  const [evaluatedAt, setEvaluatedAt] = useState(() => Date.now())
  const [isLoading, setIsLoading] = useState(true)
  const [errorState, setErrorState] = useState({ status: null, message: '' })
  const [requestModalOpen, setRequestModalOpen] = useState(false)
  const [requestFeedback, setRequestFeedback] = useState('')

  const loadDonationDetails = useCallback(async () => {
    if (!id) {
      setErrorState({ status: 404, message: 'No donation identifier provided.' })
      setIsLoading(false)
      return
    }
    setIsLoading(true)
    setErrorState({ status: null, message: '' })
    try {
      const response = await fetchDonationById(id)
      setEvaluatedAt(Date.now())
      setDonation(response?.donation || null)
    } catch (err) {
      setDonation(null)
      setErrorState({
        status: err?.status || 500,
        message: err?.message || 'Unable to load this donation right now.',
      })
    } finally {
      setIsLoading(false)
    }
  }, [id])

  useEffect(() => {
    let active = true
    Promise.resolve().then(() => {
      if (active) loadDonationDetails()
    })
    return () => {
      active = false
    }
  }, [loadDonationDetails])

  if (isLoading) {
    return (
      <section className="mx-auto max-w-4xl px-4 py-16 sm:px-6">
        <LoadingSpinner size="lg" label="Loading current donation details..." />
      </section>
    )
  }

  if (!donation) {
    const isNotFound =
      errorState.status === 404 || errorState.status === 400
    return (
      <section className="mx-auto max-w-4xl px-4 py-12 sm:px-6 sm:py-16">
        <EmptyState
          icon={<Package className="h-7 w-7 text-brand-primary" aria-hidden="true" />}
          title={
            isNotFound
              ? 'Donation Listing Not Found'
              : 'Unable to Load Donation Details'
          }
          description={
            errorState.message ||
            'This donation may have been removed or is no longer accessible.'
          }
          action={
            <div className="flex flex-wrap justify-center gap-3">
              {!isNotFound && (
                <Button
                  variant="primary"
                  leftIcon={<RefreshCw className="h-4 w-4" />}
                  onClick={loadDonationDetails}
                >
                  Retry
                </Button>
              )}
              <Button variant="secondary" onClick={() => navigate(backPath)}>
                {backLabel}
              </Button>
              <Button variant="outline" onClick={() => navigate('/')}>
                Back to Home
              </Button>
            </div>
          }
        />
      </section>
    )
  }

  const deadlineMs = Date.parse(donation.safetyDeadline || '')
  const deadlinePassed = !Number.isFinite(deadlineMs) || deadlineMs <= evaluatedAt
  const isExpired = donation.status === 'expired' || deadlinePassed
  const isCancelled = donation.status === 'cancelled'
  const isDepleted =
    typeof donation.remainingQuantity === 'number' &&
    donation.remainingQuantity <= 0
  const isOpenStatus = ['available', 'partially_reserved'].includes(
    donation.status,
  )
  const isUnavailable = isExpired || isCancelled || isDepleted || !isOpenStatus

  const effectiveStatusMeta = isExpired && !isCancelled
    ? getDonationStatusMeta('expired')
    : getDonationStatusMeta(donation.status)

  const donorName =
    donation.donor?.organizationName ||
    donation.donor?.fullName ||
    'Community Donor'
  const donorType = donation.donor?.organizationType || ''
  const unitLabel = formatUnitLabel(donation.unit)
  const hasDeclaredAllergens =
    Array.isArray(donation.allergens) && donation.allergens.length > 0

  const isEligibleReceiver =
    isAuthenticated &&
    user?.role === 'receiver' &&
    user?.isEmailVerified &&
    user?.organizationApprovalStatus === 'approved' &&
    user?.accountStatus === 'active'

  const resolvedDistanceKm =
    typeof donation.distanceKm === 'number'
      ? donation.distanceKm
      : typeof navContext.distanceKm === 'number'
        ? navContext.distanceKm
        : null

  return (
    <section className="bg-brand-cream/45 px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      <div className="mx-auto max-w-6xl space-y-6">
        {/* Top Back Navigation */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => navigate(backPath)}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-primary transition-colors hover:text-brand-forest cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>{backLabel}</span>
          </button>

          <div className="flex flex-wrap items-center gap-2">
            {typeof navContext.matchScore === 'number' && (
              <Badge
                variant="success"
                size="sm"
                icon={<Sparkles className="h-3 w-3" />}
              >
                {Math.round(navContext.matchScore)}% Match
              </Badge>
            )}
            <Badge variant="primary" size="sm">
              100% Free Food Donation
            </Badge>
          </div>
        </div>

        {/* Expired / Unavailable Banner */}
        {isUnavailable && (
          <div
            role="alert"
            className={`flex items-start gap-3 rounded-2xl border px-5 py-4 text-sm ${
              isExpired || isCancelled
                ? 'border-red-200 bg-red-50 text-red-900'
                : 'border-brand-yellow bg-brand-yellow/55 text-brand-forest'
            }`}
          >
            {isExpired ? (
              <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-red-600" aria-hidden="true" />
            ) : (
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" aria-hidden="true" />
            )}
            <div className="space-y-1">
              <p className="font-bold">
                {isExpired
                  ? 'Listing Expired — Food Safety Deadline Passed'
                  : `Donation Currently ${effectiveStatusMeta.label}`}
              </p>
              <p className="text-xs leading-5 sm:text-sm">
                {donation.cancellationReason
                  ? `Cancellation reason: ${donation.cancellationReason}. `
                  : ''}
                This food batch is no longer available for new receiver requests. You can return to discover other active food donations nearby.
              </p>
            </div>
          </div>
        )}

        {/* Main Two-Column Content */}
        <div className="grid gap-8 lg:grid-cols-12">
          {/* Left Column: Food Photo + Safety Details */}
          <div className="space-y-6 lg:col-span-7">
            <Card padding="none" className="overflow-hidden bg-white">
              <div className="relative overflow-hidden">
                <img
                  src={getDonationThumbnail(donation)}
                  alt={donation.foodName}
                  className={`aspect-16/10 w-full object-cover ${
                    isUnavailable ? 'opacity-75 grayscale-[25%]' : ''
                  }`}
                />
                <span className="absolute left-4 top-4 rounded-full bg-brand-sage/95 px-3 py-1 text-xs font-bold tracking-wide text-brand-forest shadow-xs ring-1 ring-brand-forest/15">
                  FREE FOOD DONATION
                </span>
                <div className="absolute right-4 top-4">
                  <Badge
                    variant={effectiveStatusMeta.badgeVariant}
                    dot
                    className="shadow-xs"
                  >
                    {effectiveStatusMeta.label}
                  </Badge>
                </div>
              </div>

              <div className="space-y-4 p-6">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="neutral" size="sm">
                    {formatCategoryLabel(donation.category)}
                  </Badge>
                  {donation.foodType && (
                    <Badge variant="primary" size="sm">
                      {formatFoodTypeLabel(donation.foodType)}
                    </Badge>
                  )}
                </div>

                <div className="space-y-2">
                  <h1 className="text-2xl font-bold tracking-tight text-brand-forest sm:text-3xl">
                    {donation.foodName}
                  </h1>
                  <p className="text-sm leading-6 text-brand-muted sm:text-base">
                    {donation.description ||
                      'Free community food rescue donation listed on FoodCircle.'}
                  </p>
                </div>
              </div>
            </Card>

            {/* Food Safety, Ingredients, Allergens & Storage */}
            <Card className="space-y-5 bg-white">
              <div className="flex items-center gap-2 border-b border-brand-border pb-3">
                <Utensils className="h-4 w-4 text-brand-primary" aria-hidden="true" />
                <h2 className="text-lg font-bold text-brand-forest">
                  Ingredients, Allergens &amp; Food Safety
                </h2>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1 rounded-xl border border-brand-border bg-brand-cream/45 p-4">
                  <p className="text-xs font-bold uppercase tracking-wider text-brand-muted">
                    Ingredients
                  </p>
                  <p className="text-sm leading-6 text-brand-text">
                    {donation.ingredients || 'Not explicitly specified by donor.'}
                  </p>
                </div>

                <div
                  className={`space-y-1 rounded-xl border p-4 ${
                    hasDeclaredAllergens
                      ? 'border-brand-border bg-brand-cream/45'
                      : 'border-amber-200 bg-brand-yellow/40'
                  }`}
                >
                  <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-brand-muted">
                    <AlertCircle className="h-3.5 w-3.5 text-amber-600" aria-hidden="true" />
                    Allergens
                  </p>
                  <p className="text-sm leading-6 text-brand-text">
                    {hasDeclaredAllergens
                      ? donation.allergens.join(', ')
                      : navContext.allergenWarning ||
                        'No allergens explicitly specified by donor. Verify directly before distribution.'}
                  </p>
                </div>

                <div className="space-y-1 rounded-xl border border-brand-border bg-brand-cream/45 p-4">
                  <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-brand-muted">
                    <Thermometer className="h-3.5 w-3.5 text-brand-primary" aria-hidden="true" />
                    Storage Instructions
                  </p>
                  <p className="text-sm font-medium text-brand-text">
                    {donation.storageInstructions ||
                      'Follow safe food handling and temperature storage guidelines.'}
                  </p>
                </div>

                <div
                  className={`space-y-1 rounded-xl border p-4 ${
                    isExpired
                      ? 'border-red-200 bg-red-50/75'
                      : 'border-brand-primary/20 bg-brand-sage/35'
                  }`}
                >
                  <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-brand-forest">
                    <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                    Food Safety Deadline
                  </p>
                  <p
                    className={`text-sm font-bold ${
                      isExpired ? 'text-red-800' : 'text-brand-forest'
                    }`}
                  >
                    {formatDateTimeLabel(donation.safetyDeadline)}
                  </p>
                </div>
              </div>

              {donation.preparedAt && (
                <p className="flex items-center gap-2 text-xs text-brand-muted sm:text-sm">
                  <Calendar className="h-4 w-4 shrink-0 text-brand-muted" aria-hidden="true" />
                  <span>
                    <strong className="text-brand-text">Prepared / Packed:</strong>{' '}
                    {formatDateTimeLabel(donation.preparedAt)}
                  </span>
                </p>
              )}
            </Card>
          </div>

          {/* Right Column: Pickup Logistics, Privacy & Request Handoff */}
          <div className="space-y-6 lg:col-span-5">
            <Card className="space-y-5 bg-white">
              <h2 className="border-b border-brand-border pb-3 text-lg font-bold text-brand-forest">
                Availability &amp; Pickup Coordination
              </h2>

              <dl className="space-y-3.5 text-sm">
                <div className="flex items-start gap-3">
                  <Package className="mt-0.5 h-4 w-4 shrink-0 text-brand-muted" aria-hidden="true" />
                  <div>
                    <dt className="text-xs font-medium text-brand-muted">
                      Available Quantity
                    </dt>
                    <dd className="font-bold tabular-nums text-brand-forest">
                      {donation.remainingQuantity} {unitLabel}
                      {typeof donation.quantity === 'number' &&
                        donation.quantity > 0 && (
                          <span className="font-normal text-brand-muted">
                            {' '}
                            (of {donation.quantity} {unitLabel} total)
                          </span>
                        )}
                    </dd>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Building2 className="mt-0.5 h-4 w-4 shrink-0 text-brand-muted" aria-hidden="true" />
                  <div>
                    <dt className="text-xs font-medium text-brand-muted">
                      Shared By
                    </dt>
                    <dd className="font-semibold text-brand-text">
                      {donorName}
                      {donorType ? ` · ${donorType}` : ''}
                    </dd>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brand-muted" aria-hidden="true" />
                  <div>
                    <dt className="text-xs font-medium text-brand-muted">
                      {donation.pickupAddress && !donation.pickupAddressProtected
                        ? 'Confirmed Pickup Address'
                        : 'Approximate Location'}
                    </dt>
                    <dd className="font-medium text-brand-text">
                      {donation.pickupAddress && !donation.pickupAddressProtected
                        ? donation.pickupAddress
                        : donation.approximateLocation}
                      {resolvedDistanceKm !== null && (
                        <span className="font-semibold text-brand-primary">
                          {' '}
                          · ~{resolvedDistanceKm} km away
                        </span>
                      )}
                    </dd>
                    {donation.pickupAddressProtected !== false && (
                      <p className="mt-0.5 text-xs text-brand-muted">
                        Exact donor address and contact remain private until request approval.
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Clock className="mt-0.5 h-4 w-4 shrink-0 text-brand-muted" aria-hidden="true" />
                  <div>
                    <dt className="text-xs font-medium text-brand-muted">
                      Pickup Window
                    </dt>
                    <dd className="font-medium text-brand-text">
                      {formatPickupWindow(
                        donation.pickupStartTime,
                        donation.pickupEndTime,
                      )}
                    </dd>
                  </div>
                </div>
              </dl>

              {/* Read-Only Donor Transportation Arrangement */}
              <div className="space-y-1.5 rounded-2xl border border-brand-primary/25 bg-brand-sage/45 p-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-forest">
                    <Truck className="h-4 w-4" aria-hidden="true" />
                    Transportation Arrangement
                  </span>
                  <Badge variant="info" size="sm">
                    Donor Set · Read-Only
                  </Badge>
                </div>
                <p className="text-sm font-bold text-brand-forest">
                  {formatTransportLabel(donation.transportationPreference)}
                </p>
                <p className="text-xs leading-5 text-brand-muted">
                  {getTransportDescription(donation.transportationPreference)}
                </p>
              </div>

              {/* Role & Eligibility Gate */}
              <div className="space-y-3 border-t border-brand-border pt-4">
                {isUnavailable ? (
                  <div className="space-y-3">
                    <Button variant="primary" size="lg" fullWidth disabled>
                      Unavailable ({effectiveStatusMeta.label})
                    </Button>
                    <Button
                      variant="outline"
                      size="md"
                      fullWidth
                      onClick={() => navigate(backPath)}
                    >
                      Discover Other Active Donations
                    </Button>
                  </div>
                ) : !isAuthenticated ? (
                  <div className="space-y-3 rounded-xl border border-brand-border bg-brand-cream/60 p-4 text-xs">
                    <p className="flex items-center gap-1.5 font-semibold text-brand-forest">
                      <UserCheck className="h-4 w-4 text-brand-primary" aria-hidden="true" />
                      Verified Receiver Account Required
                    </p>
                    <p className="leading-5 text-brand-muted">
                      Only email-verified, organization-approved receivers can request free donations.
                    </p>
                    <div className="flex flex-wrap gap-2">
                      <Button
                        variant="primary"
                        size="sm"
                        fullWidth
                        onClick={() => navigate('/login')}
                      >
                        Receiver Login
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        fullWidth
                        onClick={() => navigate('/register?role=receiver')}
                      >
                        Register Organization
                      </Button>
                    </div>
                  </div>
                ) : !isEligibleReceiver ? (
                  <div className="space-y-2 rounded-xl border border-amber-200 bg-brand-yellow/40 p-4 text-xs text-brand-forest">
                    <p className="flex items-center gap-1.5 font-semibold">
                      <UserCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
                      Receiver Request Eligibility
                    </p>
                    <p className="leading-5 text-brand-muted">
                      {user?.role !== 'receiver'
                        ? `Signed in as ${user?.role}. Only approved receiving organizations can request food donations.`
                        : 'Your receiving organization must complete email verification and admin approval before requesting food donations.'}
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {requestFeedback && (
                      <div
                        role="status"
                        className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-brand-primary/30 bg-brand-sage/60 px-3.5 py-2.5 text-xs font-medium text-brand-forest"
                      >
                        <span className="inline-flex items-center gap-1.5">
                          <CheckCircle2 className="h-4 w-4 shrink-0 text-brand-primary" aria-hidden="true" />
                          <span>{requestFeedback}</span>
                        </span>
                        <Link
                          to="/receiver/requests"
                          className="font-bold underline hover:no-underline"
                        >
                          View My Requests →
                        </Link>
                      </div>
                    )}

                    <Button
                      variant="primary"
                      size="lg"
                      fullWidth
                      onClick={() => setRequestModalOpen(true)}
                    >
                      Request Food (Free Donation)
                    </Button>
                    <p className="text-center text-xs leading-5 text-brand-muted">
                      Submitting sends a pending request to the donor. Portions are only reserved once approved.
                    </p>
                  </div>
                )}

                <p className="text-center text-[11px] text-brand-muted">
                  Direct API check:{' '}
                  <Link
                    to="/receiver/requirements"
                    className="font-semibold text-brand-primary underline hover:no-underline"
                  >
                    Manage Food Requirements
                  </Link>
                </p>
              </div>
            </Card>
          </div>
        </div>
      </div>

      <RequestFoodModal
        key={donation.id}
        donation={donation}
        allergenWarning={navContext.allergenWarning || ''}
        isOpen={requestModalOpen}
        onClose={() => setRequestModalOpen(false)}
        onSubmitted={(response) => {
          const reqDoc = response?.request
          setRequestFeedback(
            `Pending request submitted for ${reqDoc?.requestedQuantity || ''} ${unitLabel}.`,
          )
          loadDonationDetails()
        }}
      />
    </section>
  )
}
