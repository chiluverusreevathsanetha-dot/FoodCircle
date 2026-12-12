import { useNavigate } from 'react-router-dom'
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  HeartHandshake,
  Leaf,
  MapPin,
  Search,
  Sparkles,
  Store,
  Users,
} from 'lucide-react'
import donorFoodImg from '../../assets/donor-surplus-food.jpg'
import heroFoodImg from '../../assets/hero-food-rescue.jpg'
import receiverMealsImg from '../../assets/receiver-community-meals.jpg'
import { Badge, Button, Card } from '../../components/common'
import {
  DEMO_IMPACT_STATS,
  DONOR_HIGHLIGHTS,
  HOW_IT_WORKS_STEPS,
  PROBLEM_POINTS,
  RECEIVER_HIGHLIGHTS,
  SOLUTION_POINTS,
  WHY_CHOOSE_FEATURES,
} from '../../data/homeData.js'

/**
 * ShareBite public homepage showcasing the food rescue mission, workflow, and navigation CTAs.
 */
export default function HomePage() {
  const navigate = useNavigate()

  return (
    <div className="bg-white text-brand-text">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-brand-light via-brand-light/50 to-white border-b border-brand-border">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
          <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-6 space-y-6 animate-fade-up">
              <Badge variant="primary" dot icon={<Leaf className="h-3.5 w-3.5" />}>
                Rescue Food. Connect Communities. Reduce Waste.
              </Badge>

              <h1 className="text-4xl font-extrabold tracking-tight text-brand-text sm:text-5xl lg:text-[3.25rem] lg:leading-[1.12]">
                Good Food Deserves a{' '}
                <span className="text-brand-primary">Second Chance</span>
              </h1>

              <p className="max-w-xl text-base leading-7 text-brand-muted sm:text-lg">
                ShareBite is a location-based food rescue and redistribution platform that connects restaurants, bakeries, hotels, hostels, and event organizers with orphanages, old-age homes, NGOs, and community food centres—from listing surplus food to confirmed handover.
              </p>

              <div className="flex flex-col gap-3 sm:flex-row sm:items-center pt-1">
                <Button
                  variant="primary"
                  size="lg"
                  rightIcon={<ArrowRight className="h-4 w-4" />}
                  onClick={() => navigate('/donor/donate')}
                  className="transition-transform duration-200 hover:-translate-y-0.5"
                >
                  Donate Food
                </Button>
                <Button
                  variant="secondary"
                  size="lg"
                  leftIcon={<Search className="h-4 w-4" />}
                  onClick={() => navigate('/receiver/discover')}
                  className="transition-transform duration-200 hover:-translate-y-0.5"
                >
                  Find Food
                </Button>
              </div>

              <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-2 text-xs font-medium text-brand-muted sm:text-sm">
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-4 w-4 text-brand-primary" aria-hidden="true" />
                  Location-based matching
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-brand-secondary" aria-hidden="true" />
                  Priority-based allocation
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <HeartHandshake className="h-4 w-4 text-brand-accent" aria-hidden="true" />
                  Verified handover tracking
                </span>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="group relative overflow-hidden rounded-3xl border border-brand-border bg-white p-2 shadow-lg transition-all duration-300 hover:shadow-xl">
                <div className="overflow-hidden rounded-2xl">
                  <img
                    src={heroFoodImg}
                    alt="Volunteers organizing fresh surplus meals and produce crates for community redistribution"
                    className="aspect-16/10 w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                </div>
                <div className="mt-2 flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-brand-light/70 px-4 py-3 text-xs sm:text-sm">
                  <span className="font-semibold text-brand-primary">
                    Complete Food Rescue Journey
                  </span>
                  <span className="text-brand-muted">
                    Listing → Priority Match → Confirmed Handover
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Problem & Solution Section */}
      <section id="problem-solution" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="mx-auto max-w-2xl text-center space-y-3">
          <Badge variant="warning" icon={<Sparkles className="h-3.5 w-3.5" />}>
            Why ShareBite Exists
          </Badge>
          <h2 className="text-3xl font-bold tracking-tight text-brand-text sm:text-4xl">
            Bridging Food Availability and Community Need
          </h2>
          <p className="text-base text-brand-muted">
            The challenge is rarely a lack of food—it is connecting surplus donors with the right nearby organizations at the right time.
          </p>
        </div>

        <div className="mt-12 grid gap-8 lg:grid-cols-2">
          <Card
            title="The Coordination Gap"
            subtitle="Why surplus edible food still goes to waste"
            className="border-amber-200/80 bg-amber-50/30"
          >
            <ul className="space-y-3.5">
              {PROBLEM_POINTS.map((point) => (
                <li key={point} className="flex items-start gap-3 text-sm leading-6 text-brand-text">
                  <AlertCircle
                    className="mt-0.5 h-5 w-5 shrink-0 text-brand-accent"
                    aria-hidden="true"
                  />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </Card>

          <Card
            title="The ShareBite Solution"
            subtitle="Structured redistribution from listing to handover"
            className="border-brand-secondary/40 bg-brand-light/40"
          >
            <div className="grid gap-4 sm:grid-cols-2">
              {SOLUTION_POINTS.map((item) => {
                const Icon = item.icon
                return (
                  <div
                    key={item.title}
                    className="rounded-xl border border-brand-border bg-white p-4 transition-all duration-200 hover:-translate-y-0.5 hover:border-brand-secondary/60 hover:shadow-sm"
                  >
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-light text-brand-primary">
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </div>
                    <h3 className="mt-3 text-sm font-semibold text-brand-text">
                      {item.title}
                    </h3>
                    <p className="mt-1 text-xs leading-5 text-brand-muted">
                      {item.description}
                    </p>
                  </div>
                )
              })}
            </div>
          </Card>
        </div>
      </section>

      {/* How It Works - 3 Steps */}
      <section id="how-it-works" className="border-y border-brand-border bg-brand-surface">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <div className="mx-auto max-w-2xl text-center space-y-3">
            <Badge variant="primary">How It Works</Badge>
            <h2 className="text-3xl font-bold tracking-tight text-brand-text sm:text-4xl">
              Three Simple Steps to Rescue Food
            </h2>
            <p className="text-base text-brand-muted">
              Designed for speed, fairness, and clarity when timing matters most.
            </p>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {HOW_IT_WORKS_STEPS.map((item) => {
              const Icon = item.icon
              return (
                <Card
                  key={item.step}
                  hoverable
                  className="relative flex flex-col justify-between transition-transform duration-300 hover:-translate-y-1"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-light text-brand-primary ring-1 ring-brand-secondary/30">
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </div>
                      <span className="text-2xl font-extrabold text-brand-secondary/60">
                        {item.step}
                      </span>
                    </div>
                    <h3 className="mt-5 text-lg font-semibold text-brand-text">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-sm leading-6 text-brand-muted">
                      {item.description}
                    </p>
                  </div>
                </Card>
              )
            })}
          </div>
        </div>
      </section>

      {/* Donor & Receiver Cards */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="mx-auto max-w-2xl text-center space-y-3">
          <Badge variant="success">Built for Both Sides</Badge>
          <h2 className="text-3xl font-bold tracking-tight text-brand-text sm:text-4xl">
            For Food Donors &amp; Community Receivers
          </h2>
          <p className="text-base text-brand-muted">
            Dedicated workflows whether you are sharing surplus meals or supporting beneficiaries nearby.
          </p>
        </div>

        <div className="mt-12 grid gap-8 lg:grid-cols-2">
          {/* Donor Card */}
          <Card padding="none" hoverable className="group overflow-hidden flex flex-col">
            <div className="overflow-hidden">
              <img
                src={donorFoodImg}
                alt="Freshly packaged surplus meals and bakery trays prepared for food donation"
                className="aspect-4/3 max-h-64 w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
            </div>
            <div className="flex flex-1 flex-col justify-between p-6 sm:p-8 space-y-6">
              <div className="space-y-4">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-light text-brand-primary">
                    <Store className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <h3 className="text-xl font-bold text-brand-text">
                    For Food Donors
                  </h3>
                </div>
                <p className="text-sm leading-6 text-brand-muted">
                  Publish surplus food details in minutes—upload photos, set portions, choose pickup windows, and decide whether one or multiple receivers can collect.
                </p>
                <ul className="space-y-2.5">
                  {DONOR_HIGHLIGHTS.map((item) => (
                    <li key={item} className="flex items-center gap-2.5 text-sm text-brand-text">
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-brand-secondary" aria-hidden="true" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="flex flex-wrap gap-3 pt-2">
                <Button
                  variant="primary"
                  rightIcon={<ArrowRight className="h-4 w-4" />}
                  onClick={() => navigate('/register?role=donor')}
                >
                  Donate Surplus Food
                </Button>
                <Button
                  variant="outline"
                  onClick={() => navigate('/donor/donate')}
                >
                  Create Listing
                </Button>
              </div>
            </div>
          </Card>

          {/* Receiver Card */}
          <Card padding="none" hoverable className="group overflow-hidden flex flex-col">
            <div className="overflow-hidden">
              <img
                src={receiverMealsImg}
                alt="Community volunteers unpacking rescued fresh produce and meals at an NGO centre"
                className="aspect-4/3 max-h-64 w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
            </div>
            <div className="flex flex-1 flex-col justify-between p-6 sm:p-8 space-y-6">
              <div className="space-y-4">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-light text-brand-primary">
                    <Users className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <h3 className="text-xl font-bold text-brand-text">
                    For Receivers &amp; NGOs
                  </h3>
                </div>
                <p className="text-sm leading-6 text-brand-muted">
                  Set your food requirements and preferred pickup radius, discover nearby available donations, reserve portions transparently, and confirm handovers.
                </p>
                <ul className="space-y-2.5">
                  {RECEIVER_HIGHLIGHTS.map((item) => (
                    <li key={item} className="flex items-center gap-2.5 text-sm text-brand-text">
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-brand-secondary" aria-hidden="true" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="flex flex-wrap gap-3 pt-2">
                <Button
                  variant="primary"
                  rightIcon={<ArrowRight className="h-4 w-4" />}
                  onClick={() => navigate('/register?role=receiver')}
                >
                  Register Organization
                </Button>
                <Button
                  variant="outline"
                  onClick={() => navigate('/receiver/discover')}
                >
                  Explore Nearby Food
                </Button>
              </div>
            </div>
          </Card>
        </div>
      </section>

      {/* Why Choose ShareBite */}
      <section className="border-y border-brand-border bg-brand-light/40">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <div className="mx-auto max-w-2xl text-center space-y-3">
            <Badge variant="primary">Why Choose ShareBite</Badge>
            <h2 className="text-3xl font-bold tracking-tight text-brand-text sm:text-4xl">
              Beyond a Basic Donation Board
            </h2>
            <p className="text-base text-brand-muted">
              Every feature is crafted to solve real-world coordination bottlenecks across distance, timing, quantity, and transport.
            </p>
          </div>

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {WHY_CHOOSE_FEATURES.map((feature) => {
              const Icon = feature.icon
              return (
                <Card
                  key={feature.title}
                  hoverable
                  className="transition-transform duration-300 hover:-translate-y-1"
                >
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-light text-brand-primary ring-1 ring-brand-secondary/30">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <h3 className="mt-4 text-base font-semibold text-brand-text">
                    {feature.title}
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-brand-muted">
                    {feature.description}
                  </p>
                </Card>
              )
            })}
          </div>
        </div>
      </section>

      {/* Platform Impact Statistics (Clearly Labelled Demo Data) */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="flex flex-col items-center text-center space-y-3">
          <Badge variant="warning">Illustrative Demo Data</Badge>
          <h2 className="text-3xl font-bold tracking-tight text-brand-text sm:text-4xl">
            Projected Community Impact
          </h2>
          <p className="max-w-2xl text-sm text-brand-muted sm:text-base">
            Sample impact figures below illustrate how ShareBite tracks rescued meals and completed handovers once connected to live platform data.
          </p>
        </div>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {DEMO_IMPACT_STATS.map((stat) => {
            const Icon = stat.icon
            return (
              <Card
                key={stat.id}
                hoverable
                className="text-center transition-transform duration-300 hover:-translate-y-1"
              >
                <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-brand-light text-brand-primary">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <p className="mt-4 text-3xl font-extrabold tracking-tight text-brand-primary">
                  {stat.value}
                </p>
                <p className="mt-1 text-sm font-semibold text-brand-text">
                  {stat.label}
                </p>
                <span className="mt-2 inline-block rounded-full bg-brand-surface px-2.5 py-0.5 text-[11px] font-medium text-brand-muted ring-1 ring-brand-border">
                  {stat.note}
                </span>
              </Card>
            )
          })}
        </div>
      </section>

      {/* Call To Action Section */}
      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8 lg:pb-24">
        <div className="relative overflow-hidden rounded-3xl bg-brand-primary px-6 py-12 text-white shadow-xl sm:px-12 sm:py-16">
          <div className="relative z-10 mx-auto max-w-3xl text-center space-y-5">
            <Badge
              variant="warning"
              className="bg-white/15 text-white ring-white/25"
            >
              Join the ShareBite Network
            </Badge>
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
              Turn Surplus Food Into Shared Hope Today
            </h2>
            <p className="text-base text-green-100 sm:text-lg">
              Whether you have surplus meals ready for pickup or represent an organization serving your community, ShareBite makes every handover fast and accountable.
            </p>
            <div className="flex flex-col justify-center gap-3 pt-2 sm:flex-row">
              <Button
                variant="accent"
                size="lg"
                rightIcon={<ArrowRight className="h-4 w-4" />}
                onClick={() => navigate('/register')}
                className="transition-transform duration-200 hover:-translate-y-0.5"
              >
                Get Started
              </Button>
              <Button
                variant="outline"
                size="lg"
                onClick={() => navigate('/login')}
                className="border-white/30 bg-white/10 text-white hover:bg-white/20"
              >
                Sign In to ShareBite
              </Button>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
