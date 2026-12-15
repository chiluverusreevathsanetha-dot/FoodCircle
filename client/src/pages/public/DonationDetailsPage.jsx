import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  AlertCircle,
  AlertTriangle,
  ArrowLeft,
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  Info,
  MapPin,
  Package,
  ShieldAlert,
  ShieldCheck,
  Thermometer,
  Truck,
  UserCheck,
  Utensils,
} from 'lucide-react'
import { Badge, Button, Card, EmptyState } from '../../components/common'
import { RequestFoodModal } from '../../components/receiver'
import {
  findDonationDetailById,
  SAMPLE_DONATION_STATE_LINKS,
} from '../../data/donationDetailsData.js'
import {
  isDonationUnavailableOrExpired,
  isSafetyDeadlineExpired,
} from '../../utils'

function getStatusBadgeVariant(status, isUnavailable) {
  if (status === 'Expired' || status === 'Cancelled') return 'danger'
  if (status === 'Completed' || status === 'Fully Reserved' || isUnavailable) {
    return 'neutral'
  }
  if (status === 'Limited Portions' || status === 'Limited Window') {
    return 'warning'
  }
  return 'success'
}

/**
 * Public Food Donation Details page displaying safety, location, read-only donor transport,
 * unavailable/expired handling, and receiver request access.
 */
export default function DonationDetailsPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const donation = findDonationDetailById(id)

  const [receiverEligibleDemo, setReceiverEligibleDemo] = useState(true)
  const [requestModalOpen, setRequestModalOpen] = useState(false)
  const [demoRequestFeedback, setDemoRequestFeedback] = useState('')
  const [evaluatedAt] = useState(() => Date.now())

  if (!donation) {
    return (
      <section className="mx-auto max-w-4xl px-4 py-12 sm:px-6 sm:py-16">
        <EmptyState
          icon={<Package className="h-7 w-7 text-brand-primary" aria-hidden="true" />}
          title="Donation Listing Not Found"
          description={`No sample food donation matched "${id || 'unknown'}". It may have been removed or the listing link may be outdated.`}
          action={
            <div className="flex flex-wrap justify-center gap-3">
              <Button variant="primary" onClick={() => navigate('/browse')}>
                Browse Available Food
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

  const isExpired =
    donation.availabilityStatus === 'Expired' ||
    isSafetyDeadlineExpired(donation, evaluatedAt)
  const isCancelled = donation.availabilityStatus === 'Cancelled'
  const isUnavailable = isDonationUnavailableOrExpired(donation, evaluatedAt)
  const effectiveStatus =
    isExpired && !isCancelled ? 'Expired' : donation.availabilityStatus

  const canRequestFood = !isUnavailable && receiverEligibleDemo

  const transportDescription =
    donation.transportationPreference === 'Donor will deliver'
      ? 'The donor has selected to deliver this food batch to the confirmed receiver.'
      : donation.transportationPreference === 'Receiver will collect'
        ? 'Confirmed receivers coordinate collection directly from the donor’s approximate area.'
        : 'Transportation arrangement will be finalized directly between donor and receiver after request acceptance.'

  return (
    <section className="bg-brand-cream/45 px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      <div className="mx-auto max-w-6xl space-y-6">
        {/* Top Back Navigation & Demo Context */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => navigate('/browse')}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-primary hover:text-brand-forest transition-colors cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Back to Available Food</span>
          </button>

          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="warning" size="sm">
              Demo Listing Preview
            </Badge>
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
                  : `Donation Currently ${effectiveStatus}`}
              </p>
              <p className="text-xs leading-5 sm:text-sm">
                {donation.unavailableReason ||
                  'This food batch is no longer available for new receiver requests.'}{' '}
                You can browse other active food donations nearby instead.
              </p>
            </div>
          </div>
        )}

        {demoRequestFeedback && (
          <div
            role="status"
            className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-brand-primary/30 bg-brand-sage/65 px-5 py-3.5 text-sm font-medium text-brand-forest"
          >
            <span className="inline-flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-brand-primary" aria-hidden="true" />
              {demoRequestFeedback}
            </span>
            <Link
              to="/receiver/requests"
              className="text-xs font-bold underline hover:no-underline sm:text-sm"
            >
              Open Receiver My Requests →
            </Link>
          </div>
        )}

        {/* Main Two-Column Content */}
        <div className="grid gap-8 lg:grid-cols-12">
          {/* Left Column: Food Photo + Comprehensive Details */}
          <div className="space-y-6 lg:col-span-7">
            <Card padding="none" className="overflow-hidden bg-white">
              <div className="relative overflow-hidden">
                <img
                  src={donation.image}
                  alt={donation.alt || donation.foodName}
                  className={`aspect-16/10 w-full object-cover ${
                    isUnavailable ? 'opacity-75 grayscale-[25%]' : ''
                  }`}
                />
                <span className="absolute left-4 top-4 rounded-full bg-brand-sage/95 px-3 py-1 text-xs font-bold tracking-wide text-brand-forest shadow-xs ring-1 ring-brand-forest/15">
                  FREE FOOD DONATION
                </span>
                <div className="absolute right-4 top-4">
                  <Badge
                    variant={getStatusBadgeVariant(
                      effectiveStatus,
                      isUnavailable,
                    )}
                    dot
                    className="shadow-xs"
                  >
                    {effectiveStatus}
                  </Badge>
                </div>
              </div>

              <div className="space-y-4 p-6">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="neutral" size="sm">
                    {donation.category}
                  </Badge>
                  {donation.dietaryType && (
                    <Badge variant="primary" size="sm">
                      {donation.dietaryType}
                    </Badge>
                  )}
                </div>

                <div className="space-y-2">
                  <h1 className="text-2xl font-bold tracking-tight text-brand-forest sm:text-3xl">
                    {donation.foodName}
                  </h1>
                  <p className="text-sm leading-6 text-brand-muted sm:text-base">
                    {donation.description}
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
                <div className="rounded-xl border border-brand-border bg-brand-cream/45 p-4 space-y-1">
                  <p className="text-xs font-bold uppercase tracking-wider text-brand-muted">
                    Ingredients
                  </p>
                  <p className="text-sm leading-6 text-brand-text">
                    {donation.ingredients}
                  </p>
                </div>

                <div className="rounded-xl border border-brand-border bg-brand-cream/45 p-4 space-y-1">
                  <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-brand-muted">
                    <AlertCircle className="h-3.5 w-3.5 text-amber-600" aria-hidden="true" />
                    Allergens
                  </p>
                  <p className="text-sm leading-6 text-brand-text">
                    {donation.allergens}
                  </p>
                </div>

                <div className="rounded-xl border border-brand-border bg-brand-cream/45 p-4 space-y-1">
                  <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-brand-muted">
                    <Thermometer className="h-3.5 w-3.5 text-brand-primary" aria-hidden="true" />
                    Storage Instructions
                  </p>
                  <p className="text-sm font-medium text-brand-text">
                    {donation.storageConditions}
                  </p>
                </div>

                <div
                  className={`rounded-xl border p-4 space-y-1 ${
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
                    {donation.safetyDeadline}
                  </p>
                </div>
              </div>

              {donation.preparationDate && (
                <p className="flex items-center gap-2 text-xs text-brand-muted sm:text-sm">
                  <Calendar className="h-4 w-4 shrink-0 text-brand-muted" aria-hidden="true" />
                  <span>
                    <strong className="text-brand-text">Prepared / Packed:</strong>{' '}
                    {donation.preparationDate}
                  </span>
                </p>
              )}
            </Card>
          </div>

          {/* Right Column: Pickup Logistics, Donor Info & Request Action */}
          <div className="space-y-6 lg:col-span-5">
            <Card className="space-y-5 bg-white">
              <h2 className="text-lg font-bold text-brand-forest border-b border-brand-border pb-3">
                Availability &amp; Pickup Coordination
              </h2>

              <dl className="space-y-3.5 text-sm">
                <div className="flex items-start gap-3">
                  <Package className="mt-0.5 h-4 w-4 shrink-0 text-brand-muted" aria-hidden="true" />
                  <div>
                    <dt className="text-xs font-medium text-brand-muted">
                      Available Quantity
                    </dt>
                    <dd className="font-bold text-brand-forest tabular-nums">
                      {donation.availableQuantity} {donation.quantityUnit}
                      {typeof donation.totalQuantity === 'number' &&
                        donation.totalQuantity > 0 && (
                          <span className="font-normal text-brand-muted">
                            {' '}
                            (of {donation.totalQuantity} {donation.quantityUnit} total)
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
                      {donation.donorName} · {donation.donorType}
                    </dd>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brand-muted" aria-hidden="true" />
                  <div>
                    <dt className="text-xs font-medium text-brand-muted">
                      Approximate Location
                    </dt>
                    <dd className="font-medium text-brand-text">
                      {donation.approximateLocation}
                      {typeof donation.distanceKm === 'number' && (
                        <span className="text-brand-primary font-semibold">
                          {' '}
                          · ~{donation.distanceKm} km away (demo)
                        </span>
                      )}
                    </dd>
                    <p className="mt-0.5 text-xs text-brand-muted">
                      Exact donor address and contact remain private until pickup confirmation.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Clock className="mt-0.5 h-4 w-4 shrink-0 text-brand-muted" aria-hidden="true" />
                  <div>
                    <dt className="text-xs font-medium text-brand-muted">
                      Pickup Window
                    </dt>
                    <dd className="font-medium text-brand-text">
                      {donation.pickupAvailability}
                    </dd>
                  </div>
                </div>
              </dl>

              {/* Read-Only Donor Transportation Arrangement */}
              <div className="rounded-2xl border border-brand-primary/25 bg-brand-sage/45 p-4 space-y-1.5">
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
                  {donation.transportationPreference}
                </p>
                <p className="text-xs leading-5 text-brand-muted">
                  {transportDescription}
                </p>
              </div>

              {/* Eligible Receiver Request Gate */}
              <div className="space-y-3 border-t border-brand-border pt-4">
                <div className="rounded-xl border border-brand-border bg-brand-cream/60 p-3.5 text-xs space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 font-semibold text-brand-forest">
                      <UserCheck className="h-4 w-4 text-brand-primary" aria-hidden="true" />
                      Receiver Eligibility Check (Demo)
                    </span>
                    <button
                      type="button"
                      onClick={() => setReceiverEligibleDemo((prev) => !prev)}
                      className="font-semibold text-brand-primary underline hover:no-underline cursor-pointer"
                    >
                      {receiverEligibleDemo
                        ? 'Preview Unapproved State'
                        : 'Preview Eligible Receiver'}
                    </button>
                  </div>
                  <p className="text-brand-muted leading-5">
                    {receiverEligibleDemo
                      ? 'Demo state: viewing as an email-verified and admin-approved receiving organization.'
                      : 'Restricted view: only verified and approved receiving organizations can request food. Donors and unapproved accounts cannot submit requests.'}
                  </p>
                </div>

                {canRequestFood ? (
                  <Button
                    variant="primary"
                    size="lg"
                    fullWidth
                    onClick={() => setRequestModalOpen(true)}
                  >
                    Request Food (Free Donation)
                  </Button>
                ) : (
                  <Button variant="primary" size="lg" fullWidth disabled>
                    {isUnavailable
                      ? `Unavailable (${effectiveStatus})`
                      : 'Eligible Approved Receiver Required'}
                  </Button>
                )}

                {!receiverEligibleDemo && !isUnavailable && (
                  <div className="flex flex-wrap gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      fullWidth
                      onClick={() => navigate('/register?role=receiver')}
                    >
                      Register Receiving Organization
                    </Button>
                    <Button
                      variant="secondary"
                      size="sm"
                      fullWidth
                      onClick={() => navigate('/login?role=receiver')}
                    >
                      Receiver Login
                    </Button>
                  </div>
                )}

                {isUnavailable && (
                  <Button
                    variant="outline"
                    size="md"
                    fullWidth
                    onClick={() => navigate('/browse')}
                  >
                    Discover Other Active Donations
                  </Button>
                )}
              </div>
            </Card>

            {/* Quick State Showcase Links for Frontend Inspection */}
            <Card className="bg-white space-y-3">
              <p className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-forest">
                <Info className="h-4 w-4 text-brand-primary" aria-hidden="true" />
                Inspect Sample Listing States
              </p>
              <div className="flex flex-wrap gap-2">
                {SAMPLE_DONATION_STATE_LINKS.map((sample) => (
                  <Link
                    key={sample.id}
                    to={`/donations/${sample.id}`}
                    className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors ring-1 ${
                      id === sample.id
                        ? 'bg-brand-primary text-white ring-brand-primary'
                        : 'bg-brand-cream text-brand-forest ring-brand-border hover:bg-brand-sage'
                    }`}
                  >
                    {sample.label}
                  </Link>
                ))}
              </div>
            </Card>
          </div>
        </div>
      </div>

      <RequestFoodModal
        key={donation.id}
        donation={donation}
        isOpen={requestModalOpen}
        onClose={() => setRequestModalOpen(false)}
        onSubmitted={({ requestedQuantity, quantityUnit }) => {
          setDemoRequestFeedback(
            `Demo food request for ${requestedQuantity} ${quantityUnit} passed frontend validation. No backend reservation was created.`,
          )
        }}
      />
    </section>
  )
}
