import { useNavigate } from 'react-router-dom'
import {
  ArrowRight,
  CheckCircle2,
  Scale,
  ShieldCheck,
  Truck,
  Users,
} from 'lucide-react'
import { Badge, Button, Card } from '../../components/common'

const TERMS_SECTIONS = [
  {
    title: '1. Strictly Free Food Redistribution',
    icon: CheckCircle2,
    body: 'FoodCircle is exclusively a free community food rescue network. Donors must never attach prices, fees, minimum orders, or payment requirements to surplus food listings, and no party may commercialize or resell donated items.',
  },
  {
    title: '2. Food Safety & Honest Listing Standards',
    icon: ShieldCheck,
    body: 'Donors are responsible for sharing edible surplus food stored under hygienic conditions with truthful descriptions, ingredients, allergens, storage temperature requirements, and accurate food safety deadlines.',
  },
  {
    title: '3. Donor Control of Allocation & Transportation',
    icon: Truck,
    body: 'Donors specify whether they will deliver, require receiver collection, or coordinate later—receivers cannot override donor transportation preferences. Donors also retain final control to allocate batches to a single receiver or split quantities across multiple organizations.',
  },
  {
    title: '4. Receiver Verification & Fair Coordination',
    icon: Users,
    body: 'Receiving organizations must verify their email address and complete administrative organization approval separately. Approved receivers commit to requesting only quantities their community can safely distribute and arriving promptly during agreed pickup windows.',
  },
  {
    title: '5. Platform Oversight & Moderation',
    icon: Scale,
    body: 'Platform administrators monitor organization applications, reported listings, pickup delays, and handover disputes to protect community trust without creating food requests or overriding donor allocation decisions.',
  },
]

/**
 * Community Guidelines and Terms of Service page for FoodCircle.
 */
export default function TermsPage() {
  const navigate = useNavigate()

  return (
    <section className="bg-brand-cream/40 px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
      <div className="mx-auto max-w-4xl space-y-8">
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="primary" dot icon={<Scale className="h-3.5 w-3.5" />}>
              Community Standards
            </Badge>
            <Badge variant="warning" size="sm">
              Free Food Rescue Charter
            </Badge>
          </div>
          <h1 className="font-display-hand text-3xl font-bold text-brand-forest sm:text-5xl">
            Community Guidelines &amp; Terms
          </h1>
          <p className="text-sm leading-6 text-brand-muted sm:text-base">
            Shared commitments for food donors, receiving organizations, and volunteers participating in the FoodCircle network.
          </p>
        </div>

        <div className="space-y-5">
          {TERMS_SECTIONS.map((section) => {
            const Icon = section.icon
            return (
              <Card key={section.title} className="bg-white space-y-2.5">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-sage text-brand-forest">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <h2 className="text-lg font-bold text-brand-forest">
                    {section.title}
                  </h2>
                </div>
                <p className="text-sm leading-6 text-brand-muted sm:text-base">
                  {section.body}
                </p>
              </Card>
            )
          })}
        </div>

        <Card className="flex flex-col gap-4 bg-brand-sage/45 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <p className="text-base font-bold text-brand-forest">
              Ready to join the FoodCircle community?
            </p>
            <p className="text-xs text-brand-muted sm:text-sm">
              Register as a Donor or Receiving Organization, or inspect how location data stays protected.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5 shrink-0">
            <Button
              variant="outline"
              size="sm"
              onClick={() => navigate('/privacy')}
            >
              Privacy Policy
            </Button>
            <Button
              variant="primary"
              size="sm"
              rightIcon={<ArrowRight className="h-4 w-4" />}
              onClick={() => navigate('/register')}
            >
              Create Account
            </Button>
          </div>
        </Card>
      </div>
    </section>
  )
}
