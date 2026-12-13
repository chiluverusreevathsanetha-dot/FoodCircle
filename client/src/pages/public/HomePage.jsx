import { useNavigate } from 'react-router-dom'
import {
  ArrowRight,
  Clock,
  Heart,
  Leaf,
  MapPin,
  Package,
  Search,
  Store,
} from 'lucide-react'
import heroCommunityImg from '../../assets/hero-community-sharing.jpg'
import heroVolunteersImg from '../../assets/hero-volunteers-kitchen.jpg'
import receiverMealsImg from '../../assets/receiver-community-meals.jpg'
import storyBridgeImg from '../../assets/story-community-bridge.jpg'
import { Badge, Button, Card } from '../../components/common'
import {
  AVAILABLE_FOOD_DONATIONS,
  COMMUNITY_IMPACT_CARDS,
  COMMUNITY_IMPACT_STATS,
  COMMUNITY_STORY_ROLES,
  HOW_IT_WORKS_STEPS,
} from '../../data/homeData.js'
import { useInView } from '../../hooks'

/**
 * Community-focused ShareBite homepage inspired by the green, cream, and sage reference design.
 */
export default function HomePage() {
  const navigate = useNavigate()
  const [impactRef, impactVisible] = useInView({ threshold: 0.12 })

  return (
    <div className="bg-white text-brand-text overflow-x-clip">
      {/* 1. Community-Focused Hero + Soft Sage Impact Wave */}
      <section className="relative overflow-x-clip bg-gradient-to-br from-brand-cream via-brand-yellow/45 to-brand-sage/60">
        <div className="mx-auto max-w-7xl px-4 pt-10 pb-20 sm:px-6 sm:pt-14 sm:pb-24 lg:px-8 lg:pt-20 lg:pb-28">
          <div className="grid items-center gap-10 md:gap-12 lg:grid-cols-12 lg:gap-14">
            {/* Left Copy & CTAs */}
            <div className="lg:col-span-6 space-y-5 sm:space-y-6 animate-fade-up">
              <div className="inline-flex items-center gap-2 rounded-full bg-brand-sage px-3.5 py-1.5 text-xs font-semibold text-brand-forest ring-1 ring-brand-primary/15">
                <Leaf className="h-3.5 w-3.5 text-brand-primary" aria-hidden="true" />
                <span>Community Food Sharing Network</span>
              </div>

              <h1 className="font-display-hand text-[2.35rem] leading-[1.15] font-bold tracking-[-0.01em] text-brand-forest sm:text-[3rem] sm:leading-[1.12] lg:text-[3.35rem] xl:text-[3.65rem] -rotate-1 origin-left">
                <span className="block">Together</span>
                <span className="block">
                  Against <span className="whitespace-nowrap">Food Waste</span>
                </span>
              </h1>

              <div className="space-y-2.5">
                <p className="text-lg font-bold tracking-tight text-brand-text sm:text-xl">
                  Connect. Share. Nourish.
                </p>

                <p className="max-w-lg text-base leading-relaxed text-brand-muted sm:text-[1.0625rem]">
                  Every meal deserves a second chance. Share surplus food and help nourish communities around you.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3.5 pt-2">
                <Button
                  variant="primary"
                  size="lg"
                  rightIcon={<ArrowRight className="h-4 w-4" />}
                  onClick={() => navigate('/donor/donate')}
                  className="hover:-translate-y-0.5"
                >
                  Donate Food
                </Button>
                <Button
                  variant="outline"
                  size="lg"
                  leftIcon={<Search className="h-4 w-4 text-brand-primary" />}
                  onClick={() => navigate('/browse')}
                  className="hover:-translate-y-0.5"
                >
                  Find Food
                </Button>
              </div>
            </div>

            {/* Right Overlapping Tilted Community Photo Frames + Leaf Doodles */}
            <div className="lg:col-span-6">
              <div className="relative mx-auto flex w-full max-w-[540px] items-center justify-center px-3 py-6 sm:px-6 sm:py-8 lg:px-2">
                {/* Hand-drawn style heart & leaf accents */}
                <svg
                  viewBox="0 0 64 64"
                  className="pointer-events-none absolute top-1 right-[24%] z-30 h-10 w-10 text-brand-forest/80 sm:right-[26%] sm:h-12 sm:w-12"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M32 52C32 52 10 38 10 22C10 14.5 16 10 22 10C26.5 10 30 12.8 32 16.5C34 12.8 37.5 10 42 10C48 10 54 14.5 54 22C54 38 32 52 32 52Z"
                    stroke="currentColor"
                    strokeWidth="2.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>

                <svg
                  viewBox="0 0 80 80"
                  className="pointer-events-none absolute bottom-5 left-1 z-30 h-12 w-12 text-brand-primary/85 sm:left-3 sm:h-15 sm:w-15"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M16 64C18 36 38 18 64 16C62 42 44 62 16 64Z"
                    fill="#22C55E"
                    fillOpacity="0.85"
                  />
                  <path
                    d="M16 64C30 50 45 35 64 16"
                    stroke="#14532D"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                  />
                </svg>

                <svg
                  viewBox="0 0 90 90"
                  className="pointer-events-none absolute bottom-1 right-1 z-0 h-16 w-16 text-brand-primary sm:right-3 sm:h-20 sm:w-20"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M18 74C22 40 44 18 76 14C72 48 50 70 18 74Z"
                    fill="#15803D"
                    fillOpacity="0.8"
                  />
                  <path
                    d="M42 78C46 54 60 38 82 34C78 58 64 74 42 78Z"
                    fill="#22C55E"
                    fillOpacity="0.75"
                  />
                </svg>

                {/* Primary Tilted Community Sharing Frame (foreground) */}
                <div className="relative z-20 w-[63%] -rotate-2 rounded-[26px] bg-white p-2 shadow-[0_20px_50px_-15px_rgba(20,83,45,0.22)] ring-1 ring-brand-forest/10 transition-transform duration-500 hover:rotate-0 sm:w-[61%] sm:rounded-[30px] sm:p-2.5">
                  <div className="overflow-hidden rounded-[18px] sm:rounded-[22px]">
                    <img
                      src={heroCommunityImg}
                      alt="Community members and volunteer joyfully sharing packed nutritious meals outdoors"
                      className="aspect-square w-full object-cover"
                    />
                  </div>
                </div>

                {/* Overlapping Secondary Volunteers Frame (tucked behind right edge) */}
                <div className="relative z-10 -ml-8 mt-10 w-[47%] rotate-5 rounded-[22px] bg-white p-1.5 shadow-[0_18px_42px_-12px_rgba(20,83,45,0.20)] ring-1 ring-brand-forest/10 transition-transform duration-500 hover:rotate-2 sm:-ml-11 sm:mt-14 sm:w-[46%] sm:rounded-[26px] sm:p-2">
                  <div className="overflow-hidden rounded-[15px] sm:rounded-[18px]">
                    <img
                      src={heroVolunteersImg}
                      alt="Smiling volunteers in green aprons preparing surplus food trays for neighbors"
                      className="aspect-4/3 w-full object-cover"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Organic Soft Sage Curved Wave + Community Impact Strip */}
        <div id="impact" className="relative bg-brand-sage">
          <svg
            viewBox="0 0 1440 72"
            preserveAspectRatio="none"
            className="block h-10 w-full -mt-10 sm:h-14 sm:-mt-14"
            aria-hidden="true"
          >
            <path
              d="M0,48 C320,8 640,68 980,32 C1180,12 1320,18 1440,36 L1440,72 L0,72 Z"
              fill="#E8F5D9"
            />
          </svg>

          <div className="mx-auto max-w-7xl px-4 pb-10 pt-2 sm:px-6 lg:px-8 lg:pb-12">
            <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
              <div className="grid flex-1 gap-6 sm:grid-cols-3">
                {COMMUNITY_IMPACT_STATS.map((stat) => {
                  const Icon = stat.icon
                  return (
                    <div
                      key={stat.id}
                      className="flex items-center gap-4 rounded-2xl bg-white/75 px-5 py-4 shadow-xs ring-1 ring-brand-forest/10 transition-transform duration-200 hover:-translate-y-0.5"
                    >
                      <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-brand-sage text-brand-forest">
                        <Icon className="h-6 w-6" aria-hidden="true" />
                      </span>
                      <div>
                        <p className="text-2xl font-extrabold tracking-tight text-brand-forest sm:text-3xl">
                          {stat.value}
                        </p>
                        <p className="text-sm font-semibold text-brand-text">
                          {stat.label}
                        </p>
                      </div>
                    </div>
                  )
                })}
              </div>

              <div className="flex items-center gap-2 self-start lg:self-center">
                <Badge variant="warning" size="sm">
                  Demo Metrics
                </Badge>
                <span className="text-xs text-brand-muted">
                  Sample values until live data connects
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Food Donation Discovery: Available Food Donations */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="primary" dot>
                Community Discovery
              </Badge>
              <Badge variant="warning" size="sm">
                Demo Listings
              </Badge>
            </div>
            <h2 className="text-3xl font-extrabold tracking-tight text-brand-forest sm:text-4xl">
              Available Food Donations
            </h2>
            <p className="max-w-2xl text-sm text-brand-muted sm:text-base">
              Fresh surplus meals, bakery items, and produce shared by local donors for immediate community pickup.
            </p>
          </div>

          <Button
            variant="outline"
            rightIcon={<ArrowRight className="h-4 w-4" />}
            onClick={() => navigate('/receiver/discover')}
          >
            View All Donations
          </Button>
        </div>

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {AVAILABLE_FOOD_DONATIONS.map((item) => (
            <Card
              key={item.id}
              padding="none"
              hoverable
              className="group flex flex-col overflow-hidden bg-brand-cream/40 transition-all duration-300 hover:-translate-y-1.5"
            >
              <div className="relative overflow-hidden">
                <img
                  src={item.image}
                  alt={item.alt}
                  className="aspect-4/3 w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <span className="absolute left-3 top-3 rounded-full bg-brand-sage/95 px-2.5 py-1 text-[11px] font-bold tracking-wide text-brand-forest shadow-xs ring-1 ring-brand-forest/15">
                  {item.label}
                </span>
                <span className="absolute right-3 bottom-3 rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-semibold text-brand-primary shadow-xs">
                  {item.status}
                </span>
              </div>

              <div className="flex flex-1 flex-col justify-between p-5 space-y-4">
                <div className="space-y-3">
                  <div className="space-y-1.5">
                    <span className="inline-block rounded-full bg-white px-2.5 py-0.5 text-[11px] font-semibold text-brand-muted ring-1 ring-brand-border">
                      {item.category}
                    </span>
                    <h3 className="text-base font-bold leading-snug text-brand-text">
                      {item.name}
                    </h3>
                  </div>

                  <ul className="space-y-2 text-xs text-brand-muted sm:text-sm">
                    <li className="flex items-center gap-2">
                      <Package className="h-4 w-4 shrink-0 text-brand-primary" aria-hidden="true" />
                      <span className="font-medium text-brand-text">{item.quantity}</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <MapPin className="h-4 w-4 shrink-0 text-brand-secondary" aria-hidden="true" />
                      <span>{item.location}</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Clock className="h-4 w-4 shrink-0 text-brand-forest" aria-hidden="true" />
                      <span>{item.pickupTime}</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Store className="h-4 w-4 shrink-0 text-brand-primary" aria-hidden="true" />
                      <span className="truncate">{item.donor}</span>
                    </li>
                  </ul>
                </div>

                <Button
                  variant="primary"
                  fullWidth
                  onClick={() => navigate(`/donations/${item.id}`)}
                >
                  Request Donation
                </Button>
              </div>
            </Card>
          ))}
        </div>
      </section>

      {/* 3. How It Works (3 Visual Steps) */}
      <section id="how-it-works" className="relative border-y border-brand-border bg-brand-cream overflow-hidden">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-22">
          <div className="mx-auto max-w-2xl text-center space-y-3">
            <Badge variant="primary" icon={<Leaf className="h-3.5 w-3.5" />}>
              Simple Process
            </Badge>
            <h2 className="font-display-hand text-3xl font-bold tracking-tight text-brand-forest sm:text-4xl lg:text-[2.75rem]">
              How ShareBite Works
            </h2>
            <p className="text-base font-medium text-brand-muted sm:text-lg">
              Three simple steps. One meaningful impact.
            </p>
          </div>

          <div className="relative mt-12">
            {/* Subtle connecting curved line across steps on desktop */}
            <svg
              viewBox="0 0 1000 60"
              fill="none"
              preserveAspectRatio="none"
              className="pointer-events-none absolute left-[16%] right-[16%] top-7 hidden h-12 w-[68%] text-brand-primary/30 md:block"
              aria-hidden="true"
            >
              <path
                d="M10 30 Q 250 4, 490 30 T 990 30"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeDasharray="7 7"
                strokeLinecap="round"
              />
            </svg>

            <div className="relative grid gap-8 md:grid-cols-3 md:gap-7">
              {HOW_IT_WORKS_STEPS.map((item, idx) => {
                const Icon = item.icon
                const cardTint =
                  idx === 1
                    ? 'bg-brand-sage/55 border-brand-primary/20'
                    : idx === 2
                      ? 'bg-brand-yellow/40 border-brand-forest/15'
                      : 'bg-white border-brand-border'

                return (
                  <div key={item.step} className="relative flex flex-col items-stretch">
                    {/* Mobile vertical dashed connector between stacked steps */}
                    {idx > 0 && (
                      <div
                        className="mx-auto -mt-4 mb-4 h-6 w-px border-l-2 border-dashed border-brand-primary/30 md:hidden"
                        aria-hidden="true"
                      />
                    )}

                    <Card
                      hoverable
                      padding="none"
                      className={`group flex h-full flex-col overflow-hidden p-5 sm:p-6 ${cardTint} transition-all duration-300 hover:-translate-y-1.5 hover:shadow-lg`}
                    >
                      {/* Step header badge + number */}
                      <div className="flex items-center justify-between">
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-xs font-bold uppercase tracking-wider text-brand-forest shadow-xs ring-1 ring-brand-forest/15">
                          <span className="h-1.5 w-1.5 rounded-full bg-brand-secondary" aria-hidden="true" />
                          {item.label}
                        </span>
                        <span className="font-display-hand text-3xl font-bold text-brand-primary/60 transition-colors duration-300 group-hover:text-brand-primary">
                          {item.step}
                        </span>
                      </div>

                      {/* Authentic photograph + tucked icon */}
                      <div className="relative mt-4">
                        <div className="overflow-hidden rounded-2xl bg-white p-1.5 shadow-xs ring-1 ring-brand-forest/10">
                          <img
                            src={item.image}
                            alt={item.alt}
                            className="aspect-16/10 w-full rounded-xl object-cover transition-transform duration-500 group-hover:scale-105"
                          />
                        </div>
                        <span className="absolute -bottom-3 left-3 flex h-11 w-11 items-center justify-center rounded-2xl bg-white text-brand-forest shadow-md ring-1 ring-brand-forest/15 transition-colors duration-300 group-hover:bg-brand-primary group-hover:text-white">
                          <Icon className="h-5 w-5" aria-hidden="true" />
                        </span>
                      </div>

                      {/* Step title & concise description */}
                      <div className="mt-6 flex-1 space-y-2">
                        <h3 className="text-xl font-bold text-brand-forest">
                          {item.title}
                        </h3>
                        <p className="text-sm leading-relaxed text-brand-muted sm:text-[0.95rem]">
                          {item.description}
                        </p>
                      </div>
                    </Card>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      </section>

      {/* 4. Community Impact: Small Acts. Big Impact. */}
      <section ref={impactRef} className="relative overflow-hidden bg-white">
        {/* Subtle organic background accents */}
        <div
          className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-brand-sage/45 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-brand-yellow/40 blur-3xl"
          aria-hidden="true"
        />

        <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-22">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            {/* Overlapping Community Story Photographs + Subtle Leaf Illustration */}
            <div
              className={`relative lg:col-span-6 transition-all duration-700 ease-out ${
                impactVisible
                  ? 'opacity-100 translate-y-0'
                  : 'opacity-0 translate-y-6'
              }`}
            >
              <div className="relative mx-auto max-w-lg pb-10 pr-4 sm:pr-6">
                {/* Subtle hand-drawn leaf illustration */}
                <svg
                  viewBox="0 0 80 80"
                  className="pointer-events-none absolute -top-4 -left-3 z-20 h-14 w-14 text-brand-primary"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M18 62C20 34 38 16 64 14C62 40 44 58 18 62Z"
                    fill="#22C55E"
                    fillOpacity="0.82"
                  />
                  <path
                    d="M18 62C34 46 48 32 64 14"
                    stroke="#14532D"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                  />
                </svg>

                <div className="overflow-hidden rounded-[28px] bg-white p-2.5 shadow-lg ring-1 ring-brand-border transition-transform duration-500 hover:-translate-y-1">
                  <img
                    src={storyBridgeImg}
                    alt="Local cafe donor handing fresh surplus food crates to smiling community volunteers"
                    className="aspect-4/3 w-full rounded-[20px] object-cover"
                  />
                </div>

                <div className="absolute -bottom-2 right-0 w-[52%] rotate-3 overflow-hidden rounded-[22px] bg-white p-2 shadow-xl ring-1 ring-brand-border transition-transform duration-500 hover:rotate-0">
                  <img
                    src={receiverMealsImg}
                    alt="Volunteers at a community kitchen unpacking rescued meals and produce"
                    className="aspect-4/3 w-full rounded-[16px] object-cover"
                  />
                </div>

                {/* Warm community caption pill */}
                <div className="mt-4 inline-flex items-center gap-2 rounded-full bg-brand-sage px-3.5 py-1.5 text-xs font-semibold text-brand-forest ring-1 ring-brand-primary/15">
                  <Heart className="h-3.5 w-3.5 text-brand-primary" aria-hidden="true" />
                  <span>Donors, volunteers &amp; communities connected</span>
                </div>
              </div>
            </div>

            {/* Heading, Subheading & Community Connection Pillars */}
            <div
              className={`lg:col-span-6 space-y-6 transition-all duration-700 delay-100 ease-out ${
                impactVisible
                  ? 'opacity-100 translate-y-0'
                  : 'opacity-0 translate-y-6'
              }`}
            >
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="primary" icon={<Heart className="h-3.5 w-3.5" />}>
                  Community Impact
                </Badge>
                <Badge variant="warning" size="sm">
                  Demo Figures
                </Badge>
              </div>

              <h2 className="font-display-hand text-3xl font-bold text-brand-forest sm:text-4xl lg:text-[2.85rem]">
                Small Acts. Big Impact.
              </h2>

              <p className="text-base leading-7 text-brand-muted sm:text-lg">
                Every food donation brings us one step closer to a community where no meal goes to waste.
              </p>

              <div className="space-y-3.5 pt-1">
                {COMMUNITY_STORY_ROLES.map((role) => {
                  const Icon = role.icon
                  return (
                    <div
                      key={role.title}
                      className="flex items-start gap-4 rounded-2xl border border-brand-border bg-brand-cream/70 p-4 shadow-xs transition-all duration-200 hover:border-brand-primary/35 hover:shadow-sm"
                    >
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-sage text-brand-forest">
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <div>
                        <h3 className="text-sm font-bold text-brand-text sm:text-base">
                          {role.title}
                        </h3>
                        <p className="mt-1 text-sm leading-6 text-brand-muted">
                          {role.description}
                        </p>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          </div>

          {/* 4 Impact Metric Cards (Clearly Marked Demo Numbers) */}
          <div className="mt-14 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-brand-muted">
                Community Reach Snapshot
              </p>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-yellow/70 px-3 py-1 text-xs font-semibold text-brand-forest ring-1 ring-brand-forest/15">
                Demo values — illustrative placeholders until backend connects
              </span>
            </div>

            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {COMMUNITY_IMPACT_CARDS.map((metric, idx) => {
                const Icon = metric.icon
                const cardStyle =
                  idx === 0
                    ? 'bg-brand-cream border-brand-border'
                    : idx === 1
                      ? 'bg-brand-sage/60 border-brand-primary/20'
                      : idx === 2
                        ? 'bg-brand-yellow/45 border-brand-forest/15'
                        : 'bg-white border-brand-border'

                return (
                  <Card
                    key={metric.id}
                    hoverable
                    padding="none"
                    style={{ transitionDelay: `${idx * 90}ms` }}
                    className={`group relative overflow-hidden p-6 ${cardStyle} transition-all duration-700 ease-out hover:-translate-y-1.5 hover:shadow-lg ${
                      impactVisible
                        ? 'opacity-100 translate-y-0'
                        : 'opacity-0 translate-y-6'
                    }`}
                  >
                    <div
                      className="pointer-events-none absolute -right-5 -top-5 h-20 w-20 rounded-full bg-white/55 transition-transform duration-500 group-hover:scale-125"
                      aria-hidden="true"
                    />

                    <div className="relative flex items-center justify-between">
                      <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-brand-forest shadow-xs ring-1 ring-brand-forest/10 transition-colors duration-300 group-hover:bg-brand-primary group-hover:text-white">
                        <Icon className="h-6 w-6" aria-hidden="true" />
                      </span>
                      <span className="rounded-full bg-white/90 px-2.5 py-0.5 text-[11px] font-semibold text-brand-muted ring-1 ring-brand-border">
                        {metric.note}
                      </span>
                    </div>

                    <p className="relative mt-5 text-3xl font-extrabold tracking-tight text-brand-forest sm:text-4xl">
                      {metric.value}
                    </p>
                    <p className="relative mt-1.5 text-sm font-bold text-brand-text sm:text-base">
                      {metric.label}
                    </p>
                  </Card>
                )
              })}
            </div>
          </div>
        </div>
      </section>

      {/* 5. Donate Food CTA */}
      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8 lg:pb-24">
        <div className="group relative overflow-hidden rounded-[32px] bg-brand-forest text-white shadow-xl">
          {/* Organic decorative background shapes & leaf accents */}
          <div
            className="pointer-events-none absolute -left-20 -top-20 h-72 w-72 rounded-full bg-brand-primary/50 blur-3xl"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute -bottom-24 right-1/4 h-64 w-64 rounded-full bg-brand-secondary/20 blur-3xl"
            aria-hidden="true"
          />
          <svg
            viewBox="0 0 90 90"
            className="pointer-events-none absolute bottom-3 left-6 z-0 h-16 w-16 text-brand-secondary/35 sm:h-20 sm:w-20"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M14 74C18 40 40 18 74 14C70 48 48 70 14 74Z"
              fill="currentColor"
            />
          </svg>

          <div className="relative z-10 grid items-center gap-8 px-6 py-10 sm:px-10 sm:py-12 lg:grid-cols-12 lg:gap-10 lg:px-14 lg:py-14">
            {/* Left Copy & Action Buttons */}
            <div className="lg:col-span-7 space-y-5 text-left">
              <Badge
                variant="warning"
                icon={<Leaf className="h-3.5 w-3.5" />}
                className="bg-brand-yellow text-brand-forest ring-0"
              >
                Share Surplus With Care
              </Badge>

              <h2 className="font-display-hand text-3xl leading-[1.15] font-bold sm:text-4xl lg:text-[3rem]">
                Have Extra Food? Make It Matter.
              </h2>

              <p className="max-w-xl text-base leading-relaxed text-brand-sage sm:text-lg">
                Your surplus food can become someone&apos;s next meal. Share what you have and help create a community where food is valued, not wasted.
              </p>

              <div className="flex flex-wrap items-center gap-3.5 pt-2">
                <Button
                  variant="accent"
                  size="lg"
                  rightIcon={<ArrowRight className="h-4 w-4" />}
                  onClick={() => navigate('/donor/donate')}
                  className="hover:-translate-y-0.5"
                >
                  Donate Food
                </Button>
                <Button
                  variant="outline"
                  size="lg"
                  onClick={() =>
                    document
                      .getElementById('how-it-works')
                      ?.scrollIntoView({ behavior: 'smooth' })
                  }
                  className="border-white/35 bg-white/10 text-white hover:-translate-y-0.5 hover:bg-white/20 hover:border-white"
                >
                  Learn How It Works
                </Button>
              </div>
            </div>

            {/* Right Framed Community Food-Sharing Photograph */}
            <div className="lg:col-span-5">
              <div className="relative mx-auto max-w-md">
                <div className="rotate-1 overflow-hidden rounded-[26px] bg-brand-cream p-2 shadow-2xl ring-1 ring-white/25 transition-transform duration-500 group-hover:rotate-0">
                  <img
                    src={heroVolunteersImg}
                    alt="Volunteers sharing freshly prepared surplus meals in a welcoming community kitchen"
                    className="aspect-4/3 w-full rounded-[18px] object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                </div>
                <div className="mt-3 inline-flex items-center gap-2 rounded-full bg-white/12 px-3.5 py-1.5 text-xs font-medium text-brand-sage backdrop-blur-xs ring-1 ring-white/20">
                  <Heart className="h-3.5 w-3.5 text-brand-yellow" aria-hidden="true" />
                  <span>Every shared meal strengthens our neighborhood</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
