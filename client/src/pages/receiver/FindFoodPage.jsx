import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Bookmark,
  BookmarkCheck,
  Building2,
  Clock,
  Eye,
  Heart,
  MapPin,
  Package,
  ShieldCheck,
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
import { DEMO_AVAILABLE_DONATIONS } from '../../data/receiverDonationsData.js'
import { sortDonationsByDistance } from '../../utils'

/**
 * ShareBite Receiver Find Food page displaying safe free food donations sorted nearest-first.
 */
export default function FindFoodPage() {
  const navigate = useNavigate()
  const { savedIds, toggleSaveDonation: toggleSharedSave } = useSavedDonations()

  const [detailsDonation, setDetailsDonation] = useState(null)
  const [requestDonation, setRequestDonation] = useState(null)
  const [demoNotice, setDemoNotice] = useState('')
  const [evaluatedAt] = useState(() => Date.now())

  // Safety guard + ascending distance order (nearest first, farthest last; coordinate-ready)
  const sortedDonations = useMemo(() => {
    const safeActive = DEMO_AVAILABLE_DONATIONS.filter((item) => {
      if (
        !item.isSafeAndActive ||
        item.availableQuantity <= 0 ||
        item.availabilityStatus === 'Expired' ||
        item.availabilityStatus === 'Cancelled' ||
        item.availabilityStatus === 'Unavailable'
      ) {
        return false
      }
      if (item.safetyDeadlineIso) {
        return new Date(item.safetyDeadlineIso).getTime() > evaluatedAt
      }
      return true
    })
    return sortDonationsByDistance(safeActive)
  }, [evaluatedAt])

  const toggleSaveDonation = (donationId) => {
    const alreadySaved = savedIds.includes(donationId)
    toggleSharedSave(donationId)
    setDemoNotice(
      alreadySaved
        ? 'Removed from saved donations (local demo state).'
        : 'Saved donation for quick access in this session (local demo state).',
    )
  }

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
            <Badge variant="warning" size="sm">
              Demo Listings &amp; Distances
            </Badge>
            <Button
              variant="secondary"
              size="sm"
              leftIcon={<BookmarkCheck className="h-4 w-4" />}
              onClick={() => navigate('/receiver/saved')}
            >
              Saved ({savedIds.length})
            </Button>
          </div>
        }
      />

      {/* Free Donation & Nearest-First Ordering Note */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-brand-border bg-brand-cream/75 px-4 py-3 text-xs text-brand-muted sm:text-sm">
        <span>
          Ordered nearest to farthest using clearly labelled demo distances. Exact donor addresses stay private until pickup confirmation.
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

      {/* Donations Grid Directly Below Heading */}
      {sortedDonations.length === 0 ? (
        <EmptyState
          icon={<Package className="h-7 w-7 text-brand-primary" aria-hidden="true" />}
          title="No food donations available right now"
          description="Check back soon as local donors publish surplus meals, produce, and baked goods."
        />
      ) : (
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {sortedDonations.map((item) => {
            const isSaved = savedIds.includes(item.id)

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
                    alt={item.alt || item.foodName}
                    className="aspect-4/3 w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <span className="absolute left-3 top-3 rounded-full bg-brand-sage/95 px-2.5 py-1 text-[11px] font-bold tracking-wide text-brand-forest shadow-xs ring-1 ring-brand-forest/15">
                    FREE FOOD DONATION
                  </span>
                  <div className="absolute right-3 top-3">
                    <Badge
                      variant={
                        item.availabilityStatus === 'Available'
                          ? 'success'
                          : 'warning'
                      }
                      size="sm"
                      dot
                      className="shadow-xs"
                    >
                      {item.availabilityStatus}
                    </Badge>
                  </div>
                </div>

                <div className="flex flex-1 flex-col justify-between p-5 space-y-4">
                  <div className="space-y-3">
                    <div className="space-y-1">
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

                    <ul className="space-y-2 rounded-2xl border border-brand-border bg-brand-cream/70 p-3.5 text-xs text-brand-muted">
                      <li className="flex items-center gap-2">
                        <Package className="h-3.5 w-3.5 shrink-0 text-brand-primary" aria-hidden="true" />
                        <span>
                          Available:{' '}
                          <strong className="text-brand-forest">
                            {item.availableQuantity} {item.quantityUnit}
                          </strong>
                        </span>
                      </li>
                      <li className="flex items-center gap-2">
                        <MapPin className="h-3.5 w-3.5 shrink-0 text-brand-primary" aria-hidden="true" />
                        <span>
                          {item.approximateLocation} ·{' '}
                          <strong className="text-brand-text">
                            {item.resolvedDistanceKm} km (Demo)
                          </strong>
                        </span>
                      </li>
                      <li className="flex items-center gap-2">
                        <Clock className="h-3.5 w-3.5 shrink-0 text-brand-primary" aria-hidden="true" />
                        <span>Pickup: {item.pickupAvailability}</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-brand-primary" aria-hidden="true" />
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
                        variant={isSaved ? 'secondary' : 'outline'}
                        size="sm"
                        leftIcon={
                          isSaved ? (
                            <BookmarkCheck className="h-3.5 w-3.5" />
                          ) : (
                            <Bookmark className="h-3.5 w-3.5" />
                          )
                        }
                        onClick={() => toggleSaveDonation(item.id)}
                      >
                        {isSaved ? 'Saved' : 'Save Donation'}
                      </Button>
                    </div>

                    <Button
                      variant="primary"
                      size="sm"
                      fullWidth
                      leftIcon={<Heart className="h-3.5 w-3.5" />}
                      onClick={() => setRequestDonation(item)}
                    >
                      Request Food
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
        onToggleSave={toggleSaveDonation}
        onRequestFood={(target) => setRequestDonation(target)}
      />

      {/* Request Food Modal */}
      <RequestFoodModal
        key={requestDonation?.id || 'request-food-modal'}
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
