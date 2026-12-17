import { useNavigate } from 'react-router-dom'
import { ArrowRight, Lock, MapPin, ShieldCheck, Users } from 'lucide-react'
import { Badge, Button, Card } from '../../components/common'

const PRIVACY_SECTIONS = [
  {
    title: '1. Account & Organization Information',
    icon: Users,
    body: 'When donors and receiving organizations register on FoodCircle, we collect essential contact and food-redistribution details—such as name, email address, phone number, donor category or organization type, and beneficiary capacity—solely to coordinate surplus food rescue.',
  },
  {
    title: '2. Protecting Exact Locations During Discovery',
    icon: MapPin,
    body: 'Public browse pages and receiver discovery listings display only approximate neighborhoods and estimated distances so receivers can gauge proximity safely. Exact street pickup addresses and direct phone details are kept restricted until a donation request is confirmed for pickup.',
  },
  {
    title: '3. Credentials & Client-Side Security',
    icon: Lock,
    body: 'FoodCircle never stores plaintext passwords in localStorage or sessionStorage. During frontend preview, form inputs remain ephemeral in component state and are cleared on submission until backend authentication services are enabled.',
  },
  {
    title: '4. Verification, Moderation & Transparency',
    icon: ShieldCheck,
    body: 'Email verification confirms ownership of a registered inbox, while receiving organization approval is handled separately by platform administrators. Administrators inspect flagged listings, safety deadlines, and disputed handovers solely to keep food redistribution trustworthy.',
  },
]

/**
 * FoodCircle Privacy Policy page describing location privacy, account data, and safety practices.
 */
export default function PrivacyPolicyPage() {
  const navigate = useNavigate()

  return (
    <section className="bg-brand-cream/40 px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
      <div className="mx-auto max-w-4xl space-y-8">
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="primary" dot icon={<ShieldCheck className="h-3.5 w-3.5" />}>
              Trust &amp; Privacy
            </Badge>
            <Badge variant="warning" size="sm">
              FoodCircle Platform Guidelines
            </Badge>
          </div>
          <h1 className="font-display-hand text-3xl font-bold text-brand-forest sm:text-5xl">
            Privacy Policy
          </h1>
          <p className="text-sm leading-6 text-brand-muted sm:text-base">
            How FoodCircle handles account details, location visibility, and safety coordination across donors, receiving organizations, and administrators.
          </p>
        </div>

        <div className="space-y-5">
          {PRIVACY_SECTIONS.map((section) => {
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

        <Card className="flex flex-col gap-4 bg-brand-forest text-white sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <p className="text-base font-bold">Questions about data privacy?</p>
            <p className="text-xs text-brand-sage/90 sm:text-sm">
              Review our community terms or contact the FoodCircle team through our support page.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5 shrink-0">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => navigate('/terms')}
            >
              Terms &amp; Guidelines
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="border-white/40 text-white hover:bg-white/10"
              rightIcon={<ArrowRight className="h-4 w-4" />}
              onClick={() => navigate('/contact')}
            >
              Contact Us
            </Button>
          </div>
        </Card>
      </div>
    </section>
  )
}
