import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Bookmark,
  BookmarkCheck,
  Building2,
  Calendar,
  Clock,
  Eye,
  Heart,
  MapPin,
  Package,
  Search,
  ShieldCheck,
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
  ReceiverDonationDetailsModal,
  RequestFoodModal,
} from '../../components/receiver'
import {
  DIETARY_TYPE_OPTIONS,
  FOOD_CATEGORY_OPTIONS,
} from '../../data/donationFormOptions.js'
import {
  DEMO_AVAILABLE_DONATIONS,
  RECEIVER_DISTANCE_OPTIONS,
  RECEIVER_PICKUP_WINDOW_OPTIONS,
  RECEIVER_QUANTITY_OPTIONS,
  RECEIVER_SORT_OPTIONS,
} from '../../data/receiverDonationsData.js'

/**
 * ShareBite Receiver Find Food page focused on discovering safe, free food donations nearby.
 */
export default function FindFoodPage() {
  const navigate = useNavigate()

  const [searchQuery, setSearchQuery] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('All')
  const [distanceFilter, setDistanceFilter] = useState('all')
  const [minQuantityFilter, setMinQuantityFilter] = useState('0')
  const [dietaryFilter, setDietaryFilter] = useState('All')
  const [pickupFilter, setPickupFilter] = useState('all')
  const [sortBy, setSortBy] = useState('nearest')
  const [savedIds, setSavedIds] = useState([])

  const [detailsDonation, setDetailsDonation] = useState(null)
  const [requestDonation, setRequestDonation] = useState(null)
  const [demoNotice, setDemoNotice] = useState('')

  // Safety guard: never display expired, unsafe, or zero-quantity donations as available
  const safeDonations = useMemo(
    () =>
      DEMO_AVAILABLE_DONATIONS.filter(
        (item) =>
          item.isSafeAndActive &&
          item.availableQuantity > 0 &&
          item.availabilityStatus !== 'Expired' &&
          item.availabilityStatus !== 'Cancelled',
      ),
    [],
  )

  const filteredDonations = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()
    const maxKm = distanceFilter === 'all' ? Infinity : Number(distanceFilter)
    const minQty = Number(minQuantityFilter) || 0

    return safeDonations
      .filter((item) => {
        if (query && !item.foodName.toLowerCase().includes(query)) {
          return false
        }
        if (categoryFilter !== 'All' && item.category !== categoryFilter) {
          return false
        }
        if (item.distanceKm > maxKm) {
          return false
        }
        if (item.availableQuantity < minQty) {
          return false
        }
        if (dietaryFilter !== 'All' && item.dietaryType !== dietaryFilter) {
          return false
        }
        if (
          pickupFilter !== 'all' &&
          !item.pickupWindowTag
            .toLowerCase()
            .includes(pickupFilter.toLowerCase())
        ) {
          return false
        }
        return true
      })
      .sort((a, b) => {
        if (sortBy === 'nearest') {
          return a.distanceKm - b.distanceKm
        }
        if (sortBy === 'pickup') {
          return a.pickupSortMinutes - b.pickupSortMinutes
        }
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      })
  }, [
    safeDonations,
    searchQuery,
    categoryFilter,
    distanceFilter,
    minQuantityFilter,
    dietaryFilter,
    pickupFilter,
    sortBy,
  ])

  const hasActiveFilters =
    Boolean(searchQuery.trim()) ||
    categoryFilter !== 'All' ||
    distanceFilter !== 'all' ||
    minQuantityFilter !== '0' ||
    dietaryFilter !== 'All' ||
    pickupFilter !== 'all'

  const handleResetFilters = () => {
    setSearchQuery('')
    setCategoryFilter('All')
    setDistanceFilter('all')
    setMinQuantityFilter('0')
    setDietaryFilter('All')
    setPickupFilter('all')
    setSortBy('nearest')
  }

  const toggleSaveDonation = (donationId) => {
    setSavedIds((prev) => {
      const alreadySaved = prev.includes(donationId)
      const next = alreadySaved
        ? prev.filter((id) => id !== donationId)
        : [...prev, donationId]
      setDemoNotice(
        alreadySaved
          ? 'Removed from saved donations (local demo state).'
          : 'Saved donation for quick access in this session (local demo state).',
      )
      return next
    })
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

      {/* Privacy & Demo Notice */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-brand-border bg-brand-cream/70 px-4 py-2.5 text-xs text-brand-muted">
        <span>
          Approximate neighborhood areas and demo distances shown — exact donor addresses and private contacts stay protected until pickup confirmation.
        </span>
        <span className="font-semibold text-brand-forest">
          100% Free Donations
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

      {/* Search & Filters */}
      <Card padding="sm" className="bg-brand-cream/40">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="sm:col-span-2">
            <Input
              aria-label="Search by food name"
              placeholder="Search available food by name..."
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              leftIcon={<Search className="h-4 w-4" aria-hidden="true" />}
            />
          </div>

          <Select
            aria-label="Filter by food category"
            value={categoryFilter}
            onChange={(event) => setCategoryFilter(event.target.value)}
            options={[
              { value: 'All', label: 'All Categories' },
              ...FOOD_CATEGORY_OPTIONS,
            ]}
          />

          <Select
            aria-label="Filter by maximum distance"
            value={distanceFilter}
            onChange={(event) => setDistanceFilter(event.target.value)}
            options={RECEIVER_DISTANCE_OPTIONS}
          />

          <Select
            aria-label="Filter by available quantity"
            value={minQuantityFilter}
            onChange={(event) => setMinQuantityFilter(event.target.value)}
            options={RECEIVER_QUANTITY_OPTIONS}
          />

          <Select
            aria-label="Filter by Vegetarian or Non-Vegetarian"
            value={dietaryFilter}
            onChange={(event) => setDietaryFilter(event.target.value)}
            options={[
              { value: 'All', label: 'All Dietary Types' },
              ...DIETARY_TYPE_OPTIONS,
            ]}
          />

          <Select
            aria-label="Filter by pickup availability"
            value={pickupFilter}
            onChange={(event) => setPickupFilter(event.target.value)}
            options={RECEIVER_PICKUP_WINDOW_OPTIONS}
          />

          <Select
            aria-label="Sort donations"
            value={sortBy}
            onChange={(event) => setSortBy(event.target.value)}
            options={RECEIVER_SORT_OPTIONS}
          />
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-brand-muted">
          <span>
            Showing <strong>{filteredDonations.length}</strong> of{' '}
            <strong>{safeDonations.length}</strong> active sample donations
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

      {/* Donations Grid */}
      {filteredDonations.length === 0 ? (
        <EmptyState
          icon={<Search className="h-7 w-7 text-brand-primary" aria-hidden="true" />}
          title="No available food donations match your filters"
          description="Try widening your distance or clearing category, dietary, or quantity filters."
          action={
            <Button variant="secondary" size="sm" onClick={handleResetFilters}>
              Reset All Filters
            </Button>
          }
        />
      ) : (
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {filteredDonations.map((item) => {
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
                    className="aspect-16/10 w-full object-cover transition-transform duration-500 group-hover:scale-105"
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
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <Badge variant="neutral" size="sm">
                          {item.category}
                        </Badge>
                        <Badge variant="info" size="sm">
                          {item.dietaryType}
                        </Badge>
                      </div>
                      <h3 className="text-base font-bold leading-snug text-brand-text">
                        {item.foodName}
                      </h3>
                      <p className="flex items-center gap-1.5 text-xs font-semibold text-brand-primary">
                        <Building2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span>
                          {item.donorName} · {item.donorType}
                        </span>
                      </p>
                    </div>

                    <ul className="space-y-1.5 rounded-2xl border border-brand-border bg-brand-cream/65 p-3.5 text-xs text-brand-muted">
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
                            {item.distanceKm} km (Demo)
                          </strong>
                        </span>
                      </li>
                      <li className="flex items-center gap-2">
                        <Clock className="h-3.5 w-3.5 shrink-0 text-brand-primary" aria-hidden="true" />
                        <span>Pickup: {item.pickupAvailability}</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <Calendar className="h-3.5 w-3.5 shrink-0 text-brand-muted" aria-hidden="true" />
                        <span>Prepared: {item.preparationDate}</span>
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
