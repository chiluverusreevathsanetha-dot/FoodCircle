import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  AlertCircle,
  Bookmark,
  Building2,
  Clock,
  Eye,
  Heart,
  MapPin,
  Package,
  Search,
  ShieldCheck,
  Trash2,
} from 'lucide-react'
import {
  Badge,
  Button,
  Card,
  EmptyState,
  PageHeading,
} from '../../components/common'
import {
  ReceiverDonationDetailsModal,
  RequestFoodModal,
} from '../../components/receiver'
import { useSavedDonations } from '../../context'
import { ALL_DEMO_DONATION_RECORDS } from '../../data/receiverDonationsData.js'
import {
  isDonationUnavailableOrExpired,
  isSafetyDeadlineExpired,
  sortDonationsByDistance,
} from '../../utils'

function getAvailabilityBadgeVariant(status) {
  if (status === 'Available') return 'success'
  if (status === 'Limited Portions') return 'warning'
  if (status === 'Expired' || status === 'Cancelled') return 'danger'
  return 'neutral'
}

/**
 * ShareBite Receiver Saved Donations page synchronized with Find Food via SavedDonationsContext.
 */
export default function SavedDonationsPage() {
  const navigate = useNavigate()
  const { savedIds, toggleSaveDonation, removeSavedDonation } =
    useSavedDonations()

  const [detailsDonation, setDetailsDonation] = useState(null)
  const [requestDonation, setRequestDonation] = useState(null)
  const [demoNotice, setDemoNotice] = useState('')
  const [evaluatedAt] = useState(() => Date.now())

  const savedDonations = useMemo(() => {
    const matched = ALL_DEMO_DONATION_RECORDS.filter((item) =>
      savedIds.includes(item.id),
    )
    return sortDonationsByDistance(matched)
  }, [savedIds])

  const unavailableCount = useMemo(
    () =>
      savedDonations.filter((item) =>
        isDonationUnavailableOrExpired(item, evaluatedAt),
      ).length,
    [savedDonations, evaluatedAt],
  )

  const handleRemove = (item) => {
    removeSavedDonation(item.id)
    setDemoNotice(
      `Removed "${item.foodName}" from saved donations (local demo state).`,
    )
  }

  return (
    <div className="space-y-6 pb-10">
      <PageHeading
        eyebrow="Receiver Bookmarks"
        title="Saved Donations"
        subtitle="Keep track of nearby food donations you'd like to explore."
        onBack={() => navigate('/receiver/dashboard')}
        backLabel="Back to Overview"
        actions={
          <div className="flex flex-wrap items-center gap-2.5">
            <Badge variant="warning" size="sm">
              Demo Saved List ({savedDonations.length})
            </Badge>
            <Button
              variant="secondary"
              size="sm"
              leftIcon={<Search className="h-4 w-4" />}
              onClick={() => navigate('/receiver/discover')}
            >
              Find Food
            </Button>
          </div>
        }
      />

      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-brand-border bg-brand-cream/75 px-4 py-3 text-xs text-brand-muted sm:text-sm">
        <span>
          Ordered nearest to farthest using demo distances and synchronized with Find Food in this session.
        </span>
        <span className="font-semibold text-brand-forest">
          100% Free Food Donations
        </span>
      </div>

      {unavailableCount > 0 && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-2xl border border-amber-300 bg-brand-yellow/60 px-4 py-3 text-xs font-medium text-brand-forest sm:text-sm"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>
            {unavailableCount} saved{' '}
            {unavailableCount === 1 ? 'donation is' : 'donations are'} no longer available (expired, cancelled, or out of portions) and cannot be requested.
          </span>
        </div>
      )}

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

      {savedDonations.length === 0 ? (
        <EmptyState
          icon={<Bookmark className="h-7 w-7 text-brand-primary" aria-hidden="true" />}
          title="No saved donations yet"
          description="Save free food donations from Find Food Near You to keep track of them here."
          action={
            <Button
              variant="primary"
              size="sm"
              leftIcon={<Search className="h-4 w-4" />}
              onClick={() => navigate('/receiver/discover')}
            >
              Find Food Near You
            </Button>
          }
        />
      ) : (
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {savedDonations.map((item) => {
            const deadlineExpired = isSafetyDeadlineExpired(item, evaluatedAt)
            const unavailable = isDonationUnavailableOrExpired(item, evaluatedAt)
            const effectiveStatus =
              deadlineExpired && item.availabilityStatus !== 'Cancelled'
                ? 'Expired'
                : item.availabilityStatus

            return (
              <Card
                key={item.id}
                padding="none"
                hoverable
                className={`group flex flex-col overflow-hidden ${
                  unavailable ? 'bg-brand-cream/40 opacity-90' : 'bg-white'
                }`}
              >
                <div className="relative overflow-hidden">
                  <img
                    src={item.image}
                    alt={item.alt || item.foodName}
                    loading="lazy"
                    decoding="async"
                    className={`aspect-4/3 w-full object-cover ${
                      unavailable ? 'grayscale-[35%]' : ''
                    }`}
                  />
                  <span className="absolute left-3 top-3 rounded-full bg-brand-sage/95 px-2.5 py-1 text-[11px] font-bold tracking-wide text-brand-forest shadow-xs ring-1 ring-brand-forest/15">
                    FREE FOOD DONATION
                  </span>
                  <div className="absolute right-3 top-3">
                    <Badge
                      variant={getAvailabilityBadgeVariant(effectiveStatus)}
                      size="sm"
                      dot
                      className="shadow-xs"
                    >
                      {effectiveStatus}
                    </Badge>
                  </div>
                </div>

                <div className="flex flex-1 flex-col justify-between p-5 space-y-4">
                  <div className="space-y-3">
                    <div className="space-y-1.5">
                      <Badge variant="neutral" size="sm">
                        {item.category}
                      </Badge>
                      <h2 className="text-lg font-bold leading-snug text-brand-forest">
                        {item.foodName}
                      </h2>
                      <p className="flex items-center gap-1.5 text-xs font-semibold text-brand-primary">
                        <Building2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span>
                          {item.donorName} · {item.donorType}
                        </span>
                      </p>
                    </div>

                    {unavailable && (
                      <div
                        role="alert"
                        className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-800"
                      >
                        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" aria-hidden="true" />
                        <span>
                          No longer available ({effectiveStatus}).{' '}
                          {item.unavailableReason ||
                            (deadlineExpired
                              ? 'Food safety deadline has passed.'
                              : 'This donation can no longer be requested.')}
                        </span>
                      </div>
                    )}

                    <ul className="space-y-2 rounded-2xl border border-brand-border bg-brand-cream/70 p-3.5 text-xs text-brand-muted">
                      <li className="flex items-center gap-2">
                        <Package className="h-4 w-4 shrink-0 text-brand-muted" aria-hidden="true" />
                        <span>
                          Available:{' '}
                          <strong className="text-brand-forest">
                            {item.availableQuantity} {item.quantityUnit}
                          </strong>
                        </span>
                      </li>
                      <li className="flex items-center gap-2">
                        <MapPin className="h-4 w-4 shrink-0 text-brand-muted" aria-hidden="true" />
                        <span>
                          {item.approximateLocation} ·{' '}
                          <strong className="text-brand-text">
                            {item.resolvedDistanceKm} km (Demo)
                          </strong>
                        </span>
                      </li>
                      <li className="flex items-center gap-2">
                        <Clock className="h-4 w-4 shrink-0 text-brand-muted" aria-hidden="true" />
                        <span>Pickup: {item.pickupAvailability}</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <ShieldCheck className="h-4 w-4 shrink-0 text-brand-muted" aria-hidden="true" />
                        <span>
                          Safety Deadline:{' '}
                          <strong className="text-brand-text">
                            {item.safetyDeadline}
                          </strong>
                        </span>
                      </li>
                    </ul>
                  </div>

                  {/* Card Actions */}
                  <div className="space-y-2 border-t border-brand-border pt-3.5">
                    <div className="grid grid-cols-2 gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        leftIcon={<Eye className="h-3.5 w-3.5" />}
                        onClick={() => setDetailsDonation(item)}
                      >
                        View Donation
                      </Button>

                      <Button
                        variant="outline"
                        size="sm"
                        leftIcon={<Trash2 className="h-3.5 w-3.5" />}
                        onClick={() => handleRemove(item)}
                        className="border-red-200 text-red-700 hover:bg-red-50 hover:border-red-300"
                      >
                        Remove from Saved
                      </Button>
                    </div>

                    <Button
                      variant="primary"
                      size="sm"
                      fullWidth
                      disabled={unavailable}
                      title={
                        unavailable
                          ? 'Unavailable or expired donations cannot be requested'
                          : 'Request Food'
                      }
                      leftIcon={<Heart className="h-3.5 w-3.5" />}
                      onClick={() => {
                        if (!unavailable) setRequestDonation(item)
                      }}
                    >
                      {unavailable ? 'No Longer Available' : 'Request Food'}
                    </Button>
                  </div>
                </div>
              </Card>
            )
          })}
        </div>
      )}

      {/* View Donation Details Modal */}
      <ReceiverDonationDetailsModal
        donation={detailsDonation}
        isSaved={detailsDonation ? savedIds.includes(detailsDonation.id) : false}
        isOpen={Boolean(detailsDonation)}
        onClose={() => setDetailsDonation(null)}
        onToggleSave={(id) => {
          toggleSaveDonation(id)
          setDemoNotice('Updated saved donations (local demo state).')
        }}
        onRequestFood={(target) => {
          if (!isDonationUnavailable(target)) {
            setRequestDonation(target)
          }
        }}
      />

      {/* Request Food Modal (only for available, safe donations) */}
      <RequestFoodModal
        key={requestDonation?.id || 'saved-request-modal'}
        donation={requestDonation}
        isOpen={Boolean(requestDonation)}
        onClose={() => setRequestDonation(null)}
        onSubmitted={(summary) =>
          setDemoNotice(
            `Demo request submitted for ${summary.requestedQuantity} ${summary.quantityUnit} of "${summary.donationName}". Backend matching is not connected yet.`,
          )
        }
      />
    </div>
  )
}
