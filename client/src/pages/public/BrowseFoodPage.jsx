import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ArrowRight,
  Building2,
  Clock,
  Leaf,
  MapPin,
  Package,
  ShieldCheck,
} from 'lucide-react'
import { Badge, Button, Card, EmptyState, Modal, PageHeading } from '../../components/common'
import { DEMO_AVAILABLE_DONATIONS } from '../../data/receiverDonationsData.js'
import {
  isDonationUnavailableOrExpired,
  sortDonationsByDistance,
} from '../../utils'

/**
 * Public Food Discovery page showing active free surplus food donations sorted nearest-first.
 */
export default function BrowseFoodPage() {
  const navigate = useNavigate()
  const [evaluatedAt] = useState(() => Date.now())
  const [previewDonation, setPreviewDonation] = useState(null)

  const activeDonations = useMemo(() => {
    const safeList = DEMO_AVAILABLE_DONATIONS.filter(
      (item) => !isDonationUnavailableOrExpired(item, evaluatedAt),
    )
    return sortDonationsByDistance(safeList)
  }, [evaluatedAt])

  return (
    <section className="bg-brand-cream/40 px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-8">
        <PageHeading
          eyebrow="Free Community Food Rescue"
          title="Available Food Donations Near You"
          subtitle="Explore active surplus meals, bakery batches, produce, and dairy shared free of charge by local donors."
          actions={
            <div className="flex flex-wrap items-center gap-2.5">
              <Badge variant="warning" size="sm">
                Demo Listings &amp; Distances
              </Badge>
              <Button
                variant="outline"
                size="sm"
                onClick={() => navigate('/register?role=receiver')}
              >
                Register as Receiver
              </Button>
              <Button
                variant="primary"
                size="sm"
                rightIcon={<ArrowRight className="h-4 w-4" />}
                onClick={() => navigate('/register?role=donor')}
              >
                Donate Surplus Food
              </Button>
            </div>
          }
        />

        <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-brand-border bg-white px-4 py-3 text-xs text-brand-muted sm:text-sm">
          <span className="inline-flex items-center gap-2">
            <Leaf className="h-4 w-4 shrink-0 text-brand-primary" aria-hidden="true" />
            Ordered nearest to farthest using sample distances. Exact donor street addresses stay private until pickup confirmation.
          </span>
          <span className="font-semibold text-brand-forest">
            100% Free Redistribution
          </span>
        </div>

        {activeDonations.length === 0 ? (
          <EmptyState
            icon={<Package className="h-7 w-7 text-brand-primary" aria-hidden="true" />}
            title="No Active Donations Listed Right Now"
            description="Check back shortly as restaurants, bakeries, hostels, and event hosts publish surplus food."
            action={
              <Button variant="primary" onClick={() => navigate('/')}>
                Return to Homepage
              </Button>
            }
          />
        ) : (
          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {activeDonations.map((item) => (
              <Card
                key={item.id}
                padding="none"
                hoverable
                className="flex flex-col overflow-hidden bg-white"
              >
                <div className="relative overflow-hidden">
                  <img
                    src={item.image}
                    alt={item.alt || item.foodName}
                    loading="lazy"
                    decoding="async"
                    className="aspect-4/3 w-full object-cover"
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
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="rounded-full bg-brand-cream px-2.5 py-0.5 text-[11px] font-semibold text-brand-muted ring-1 ring-brand-border">
                        {item.category}
                      </span>
                      <span className="text-xs font-semibold text-brand-forest">
                        {item.dietaryType}
                      </span>
                    </div>

                    <h2 className="text-base font-bold leading-snug text-brand-text">
                      {item.foodName}
                    </h2>

                    <ul className="space-y-2 text-xs text-brand-muted sm:text-sm">
                      <li className="flex items-center gap-2">
                        <Package className="h-4 w-4 shrink-0 text-brand-muted" aria-hidden="true" />
                        <span className="font-semibold text-brand-forest tabular-nums">
                          {item.availableQuantity} {item.quantityUnit} available
                        </span>
                      </li>
                      <li className="flex items-center gap-2">
                        <MapPin className="h-4 w-4 shrink-0 text-brand-muted" aria-hidden="true" />
                        <span>
                          {item.approximateLocation} · ~{item.distanceKm} km
                        </span>
                      </li>
                      <li className="flex items-center gap-2">
                        <Clock className="h-4 w-4 shrink-0 text-brand-muted" aria-hidden="true" />
                        <span>{item.pickupAvailability}</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <ShieldCheck className="h-4 w-4 shrink-0 text-brand-muted" aria-hidden="true" />
                        <span>Safety deadline: {item.safetyDeadline}</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <Building2 className="h-4 w-4 shrink-0 text-brand-muted" aria-hidden="true" />
                        <span className="truncate">
                          {item.donorName} ({item.donorType})
                        </span>
                      </li>
                    </ul>
                  </div>

                  <Button
                    variant="primary"
                    fullWidth
                    rightIcon={<ArrowRight className="h-4 w-4" />}
                    onClick={() => setPreviewDonation(item)}
                  >
                    View Donation Details
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>

      <Modal
        isOpen={Boolean(previewDonation)}
        onClose={() => setPreviewDonation(null)}
        title={previewDonation?.foodName || 'Donation Preview'}
        description="Sample listing preview — sign in with an approved receiver account to explore and request live donations."
        size="md"
        footer={
          <>
            <Button variant="outline" onClick={() => setPreviewDonation(null)}>
              Close
            </Button>
            <Button
              variant="secondary"
              onClick={() => {
                setPreviewDonation(null)
                navigate('/register?role=receiver')
              }}
            >
              Register Organization
            </Button>
            <Button
              variant="primary"
              rightIcon={<ArrowRight className="h-4 w-4" />}
              onClick={() => {
                setPreviewDonation(null)
                navigate('/receiver/discover')
              }}
            >
              Go to Live Food Discovery
            </Button>
          </>
        }
      >
        {previewDonation && (
          <div className="space-y-4 text-xs sm:text-sm">
            <div className="rounded-xl border border-amber-200 bg-brand-yellow/45 px-3.5 py-2.5 text-brand-forest">
              <strong>Demo Listing Preview:</strong> Live FoodCircle surplus donations require an
              email-verified, administrator-approved receiver session so safety deadlines and
              quantities remain accurate.
            </div>
            <div className="space-y-2 rounded-2xl border border-brand-border bg-brand-cream/55 p-4">
              <p className="font-semibold text-brand-text">
                {previewDonation.donorName} ({previewDonation.donorType})
              </p>
              <p className="text-brand-muted">
                Quantity: <strong className="text-brand-forest">{previewDonation.availableQuantity} {previewDonation.quantityUnit}</strong> · {previewDonation.approximateLocation}
              </p>
              <p className="text-brand-muted">
                Pickup Window: <strong className="text-brand-text">{previewDonation.pickupAvailability}</strong>
              </p>
              <p className="text-brand-muted">
                Safety Deadline: <strong className="text-brand-text">{previewDonation.safetyDeadline}</strong>
              </p>
              {previewDonation.description && (
                <p className="pt-1 text-brand-muted">{previewDonation.description}</p>
              )}
            </div>
          </div>
        )}
      </Modal>
    </section>
  )
}
