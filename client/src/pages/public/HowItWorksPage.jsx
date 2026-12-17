import { useNavigate } from 'react-router-dom'
import {
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  Leaf,
  MapPin,
  PackagePlus,
  Scale,
  ShieldCheck,
  Store,
  Truck,
  Users,
} from 'lucide-react'
import { Badge, Button, Card } from '../../components/common'
import { HOW_IT_WORKS_STEPS } from '../../data/homeData.js'

const LIFECYCLE_STAGES = [
  {
    title: '1. Donor Publishes Surplus Food & Safety Details',
    description:
      'Donors list available portions, ingredients, allergens, storage conditions, pickup timing, a food safety deadline, and select who handles transportation.',
    icon: PackagePlus,
  },
  {
    title: '2. Location-Based Discovery & Priority Matching',
    description:
      'Verified and admin-approved receiving organizations discover nearby safe donations sorted by proximity and submit requests matched to beneficiary capacity.',
    icon: MapPin,
  },
  {
    title: '3. Single or Split Allocation Decisions',
    description:
      'Donors review incoming requests and decide whether to assign the entire batch to one organization or divide quantities fairly across multiple receivers.',
    icon: Scale,
  },
  {
    title: '4. Coordinated Pickup & Handover Confirmation',
    description:
      'Both parties follow the agreed pickup schedule and donor-set transport arrangement, closing the loop only once handover is physically confirmed.',
    icon: ClipboardCheck,
  },
]

/**
 * Dedicated How FoodCircle Works page covering the complete food rescue journey.
 */
export default function HowItWorksPage() {
  const navigate = useNavigate()

  return (
    <div className="bg-white text-brand-text">
      {/* Intro Banner */}
      <section className="border-b border-brand-border bg-brand-cream px-4 py-14 sm:px-6 sm:py-18 lg:px-8">
        <div className="mx-auto max-w-4xl text-center space-y-4">
          <Badge variant="primary" dot icon={<Leaf className="h-3.5 w-3.5" />}>
            Complete Food Rescue Journey
          </Badge>

          <h1 className="font-display-hand text-3xl font-bold text-brand-forest sm:text-5xl">
            How FoodCircle Works
          </h1>

          <p className="mx-auto max-w-2xl text-base leading-7 text-brand-muted sm:text-lg">
            FoodCircle bridges edible surplus food and community needs without pricing, selling, or ad-hoc guesswork—supporting every step from listing to confirmed handover.
          </p>

          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Button
              variant="primary"
              size="lg"
              rightIcon={<ArrowRight className="h-4 w-4" />}
              onClick={() => navigate('/register?role=donor')}
            >
              Join as Food Donor
            </Button>
            <Button
              variant="secondary"
              size="lg"
              onClick={() => navigate('/browse')}
            >
              Browse Available Food
            </Button>
          </div>
        </div>
      </section>

      {/* Three Visual Overview Cards */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-3">
          {HOW_IT_WORKS_STEPS.map((item) => {
            const Icon = item.icon
            return (
              <Card
                key={item.step}
                padding="none"
                hoverable
                className="overflow-hidden bg-brand-cream/40"
              >
                <div className="relative overflow-hidden">
                  <img
                    src={item.image}
                    alt={item.alt}
                    loading="lazy"
                    decoding="async"
                    className="aspect-3/2 w-full object-cover"
                  />
                  <span className="absolute left-3 top-3 rounded-full bg-brand-forest px-3 py-1 text-xs font-bold text-white">
                    {item.label}
                  </span>
                </div>
                <div className="space-y-2.5 p-6">
                  <div className="flex items-center gap-2.5">
                    <Icon className="h-5 w-5 text-brand-primary" aria-hidden="true" />
                    <h2 className="text-lg font-bold text-brand-forest">
                      {item.title}
                    </h2>
                  </div>
                  <p className="text-sm leading-6 text-brand-muted">
                    {item.description}
                  </p>
                </div>
              </Card>
            )
          })}
        </div>
      </section>

      {/* End-to-End Redistribution Stages */}
      <section className="border-y border-brand-border bg-brand-surface px-4 py-14 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl space-y-10">
          <div className="mx-auto max-w-2xl text-center space-y-2">
            <h2 className="text-2xl font-bold text-brand-forest sm:text-3xl">
              From Listing to Handover Confirmation
            </h2>
            <p className="text-sm text-brand-muted sm:text-base">
              Built specifically for free community redistribution with built-in food safety and clear role boundaries.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            {LIFECYCLE_STAGES.map((stage) => {
              const Icon = stage.icon
              return (
                <Card key={stage.title} className="bg-white">
                  <div className="flex items-start gap-4">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-sage text-brand-forest">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <div className="space-y-1.5">
                      <h3 className="text-base font-bold text-brand-text">
                        {stage.title}
                      </h3>
                      <p className="text-sm leading-6 text-brand-muted">
                        {stage.description}
                      </p>
                    </div>
                  </div>
                </Card>
              )
            })}
          </div>
        </div>
      </section>

      {/* Role Clarity & Safety Rules */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-6 lg:grid-cols-3">
          <Card className="bg-brand-cream/55 space-y-3">
            <div className="flex items-center gap-2 text-brand-forest">
              <Store className="h-5 w-5" aria-hidden="true" />
              <h3 className="text-base font-bold">Donor Responsibilities</h3>
            </div>
            <ul className="space-y-2 text-sm text-brand-muted">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-brand-primary" aria-hidden="true" />
                Provide accurate quantities, ingredients, allergens, and storage info.
              </li>
              <li className="flex items-start gap-2">
                <Truck className="mt-0.5 h-4 w-4 shrink-0 text-brand-primary" aria-hidden="true" />
                Set the pickup window and transportation preference (donor delivery, receiver pickup, or decide later).
              </li>
            </ul>
          </Card>

          <Card className="bg-brand-sage/35 space-y-3">
            <div className="flex items-center gap-2 text-brand-forest">
              <Users className="h-5 w-5" aria-hidden="true" />
              <h3 className="text-base font-bold">Receiver Responsibilities</h3>
            </div>
            <ul className="space-y-2 text-sm text-brand-muted">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-brand-primary" aria-hidden="true" />
                Complete email verification and await separate organization approval.
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-brand-primary" aria-hidden="true" />
                Request needed quantities within donor windows and confirm physical collection.
              </li>
            </ul>
          </Card>

          <Card className="bg-brand-yellow/35 space-y-3">
            <div className="flex items-center gap-2 text-brand-forest">
              <ShieldCheck className="h-5 w-5" aria-hidden="true" />
              <h3 className="text-base font-bold">Safety &amp; Oversight</h3>
            </div>
            <ul className="space-y-2 text-sm text-brand-muted">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-brand-primary" aria-hidden="true" />
                No prices, selling, or delivery charges anywhere on FoodCircle.
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-brand-primary" aria-hidden="true" />
                Admins review organization applications and monitor safety flags without interfering in donor allocations.
              </li>
            </ul>
          </Card>
        </div>
      </section>
    </div>
  )
}
