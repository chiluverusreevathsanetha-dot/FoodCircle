import { useNavigate } from 'react-router-dom'
import {
  ArrowRight,
  Clock,
  Leaf,
  MapPin,
  Package,
  Search,
  Sparkles,
} from 'lucide-react'
import heroFoodImg from '../../assets/hero-food-rescue.jpg'
import { Badge, Button, Card } from '../../components/common'
import {
  FEATURED_DEMO_DONATIONS,
  FOOD_CATEGORIES,
  HOW_IT_WORKS_CARDS,
  IMPACT_DEMO_STATS,
} from '../../data/homeData.js'

/**
 * Modern ShareBite food rescue marketplace homepage.
 */
export default function HomePage() {
  const navigate = useNavigate()

  return (
    <div className="bg-white text-brand-text">
      {/* 1. Hero Section */}
      <section className="relative overflow-hidden border-b border-brand-border bg-gradient-to-b from-brand-light via-brand-light/40 to-white">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
          <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-6 space-y-6 animate-fade-up">
              <Badge variant="primary" dot icon={<Leaf className="h-3.5 w-3.5" />}>
                ShareBite Food Rescue Marketplace
              </Badge>

              <h1 className="text-4xl font-extrabold tracking-tight text-brand-text sm:text-5xl lg:text-[3.5rem] lg:leading-[1.08]">
                Share More.{' '}
                <span className="text-brand-primary">Waste Less.</span>
              </h1>

              <p className="max-w-lg text-base leading-7 text-brand-muted sm:text-lg">
                Give surplus food a second chance. Help someone enjoy their next meal.
              </p>

              <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:items-center">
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
                  onClick={() => navigate('/browse')}
                  className="transition-transform duration-200 hover:-translate-y-0.5"
                >
                  Find Food
                </Button>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="group relative overflow-hidden rounded-3xl border border-brand-border bg-white p-2 shadow-lg transition-all duration-300 hover:shadow-xl">
                <div className="overflow-hidden rounded-2xl">
                  <img
                    src={heroFoodImg}
                    alt="Fresh surplus meals, bread, and colorful produce ready for community pickup"
                    className="aspect-16/10 w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                </div>
                <div className="mt-2 flex items-center justify-between gap-3 rounded-2xl bg-brand-light/70 px-4 py-2.5 text-xs sm:text-sm">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-brand-primary">
                    <MapPin className="h-4 w-4" aria-hidden="true" />
                    Fresh local pickups near you
                  </span>
                  <button
                    type="button"
                    onClick={() => navigate('/browse')}
                    className="font-semibold text-brand-primary hover:underline cursor-pointer"
                  >
                    Browse listings →
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Featured Food Donations */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="primary" icon={<Sparkles className="h-3.5 w-3.5" />}>
                Available Near You
              </Badge>
              <Badge variant="warning" size="sm">
                Demo Data
              </Badge>
            </div>
            <h2 className="text-2xl font-bold tracking-tight text-brand-text sm:text-3xl">
              Featured Food Donations
            </h2>
            <p className="text-sm text-brand-muted sm:text-base">
              Sample listings showing surplus food ready for quick local pickup.
            </p>
          </div>

          <Button
            variant="outline"
            rightIcon={<ArrowRight className="h-4 w-4" />}
            onClick={() => navigate('/browse')}
          >
            Browse All Food
          </Button>
        </div>

        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURED_DEMO_DONATIONS.map((item) => (
            <Card
              key={item.id}
              padding="none"
              hoverable
              className="group flex flex-col overflow-hidden transition-all duration-300 hover:-translate-y-1"
            >
              <div className="relative overflow-hidden">
                <img
                  src={item.image}
                  alt={item.alt}
                  className="aspect-4/3 w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <span className="absolute left-3 top-3 rounded-full bg-white/95 px-2.5 py-1 text-xs font-semibold text-brand-primary shadow-xs">
                  {item.category}
                </span>
              </div>

              <div className="flex flex-1 flex-col justify-between p-5 space-y-4">
                <div className="space-y-2.5">
                  <h3 className="text-base font-bold text-brand-text line-clamp-1">
                    {item.name}
                  </h3>

                  <ul className="space-y-1.5 text-xs text-brand-muted sm:text-sm">
                    <li className="flex items-center gap-2">
                      <Package className="h-4 w-4 shrink-0 text-brand-primary" aria-hidden="true" />
                      <span>{item.quantity}</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <MapPin className="h-4 w-4 shrink-0 text-brand-secondary" aria-hidden="true" />
                      <span>{item.location}</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Clock className="h-4 w-4 shrink-0 text-brand-accent" aria-hidden="true" />
                      <span>{item.pickupTime}</span>
                    </li>
                  </ul>
                </div>

                <Button
                  variant="secondary"
                  fullWidth
                  onClick={() => navigate(`/donations/${item.id}`)}
                >
                  View Details
                </Button>
              </div>
            </Card>
          ))}
        </div>
      </section>

      {/* 3. Food Categories */}
      <section className="border-y border-brand-border bg-brand-surface">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-16">
          <div className="text-center space-y-2">
            <h2 className="text-2xl font-bold tracking-tight text-brand-text sm:text-3xl">
              Explore by Food Category
            </h2>
            <p className="text-sm text-brand-muted sm:text-base">
              Find the type of surplus food your kitchen or community needs today.
            </p>
          </div>

          <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
            {FOOD_CATEGORIES.map((category) => {
              const Icon = category.icon
              return (
                <button
                  key={category.id}
                  type="button"
                  onClick={() => navigate(`/browse?category=${category.id}`)}
                  className="group flex flex-col items-center rounded-2xl border border-brand-border bg-white p-5 text-center shadow-xs transition-all duration-200 hover:-translate-y-1 hover:border-brand-secondary hover:shadow-md cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-secondary"
                >
                  <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-light text-brand-primary transition-colors group-hover:bg-brand-primary group-hover:text-white">
                    <Icon className="h-6 w-6" aria-hidden="true" />
                  </span>
                  <span className="mt-3.5 text-sm font-bold text-brand-text sm:text-base">
                    {category.name}
                  </span>
                  <span className="mt-1 text-xs text-brand-muted">
                    {category.tagline}
                  </span>
                </button>
              )
            })}
          </div>
        </div>
      </section>

      {/* 4. How It Works */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="mx-auto max-w-2xl text-center space-y-2">
          <Badge variant="primary">Simple &amp; Fast</Badge>
          <h2 className="text-2xl font-bold tracking-tight text-brand-text sm:text-3xl">
            How ShareBite Works
          </h2>
          <p className="text-sm text-brand-muted sm:text-base">
            Three easy steps from surplus food to a shared meal.
          </p>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {HOW_IT_WORKS_CARDS.map((card) => {
            const Icon = card.icon
            return (
              <Card
                key={card.step}
                hoverable
                className="transition-transform duration-300 hover:-translate-y-1"
              >
                <div className="flex items-center justify-between">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-light text-brand-primary ring-1 ring-brand-secondary/30">
                    <Icon className="h-6 w-6" aria-hidden="true" />
                  </div>
                  <span className="text-2xl font-extrabold text-brand-secondary/60">
                    {card.step}
                  </span>
                </div>
                <h3 className="mt-5 text-lg font-bold text-brand-text">
                  {card.title}
                </h3>
                <p className="mt-2 text-sm leading-6 text-brand-muted">
                  {card.description}
                </p>
              </Card>
            )
          })}
        </div>
      </section>

      {/* 5. Impact Statistics (Clearly Labelled Demo Data) */}
      <section className="border-y border-brand-border bg-brand-light/45">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-16">
          <div className="flex flex-col items-center text-center space-y-2">
            <Badge variant="warning">Demo Data</Badge>
            <h2 className="text-2xl font-bold tracking-tight text-brand-text sm:text-3xl">
              Community Impact Snapshot
            </h2>
            <p className="text-sm text-brand-muted">
              Sample figures shown for demonstration until connected to live backend data.
            </p>
          </div>

          <div className="mt-8 grid gap-6 sm:grid-cols-3">
            {IMPACT_DEMO_STATS.map((stat) => {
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
                  <p className="mt-3 text-3xl font-extrabold tracking-tight text-brand-primary sm:text-4xl">
                    {stat.value}
                  </p>
                  <p className="mt-1 text-sm font-semibold text-brand-text">
                    {stat.label}
                  </p>
                  <span className="mt-2 inline-block rounded-full bg-brand-surface px-2.5 py-0.5 text-[11px] font-medium text-brand-muted ring-1 ring-brand-border">
                    Demo data
                  </span>
                </Card>
              )
            })}
          </div>
        </div>
      </section>

      {/* 6. Final CTA */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="rounded-3xl bg-brand-primary px-6 py-12 text-center text-white shadow-xl sm:px-12 sm:py-16">
          <div className="mx-auto max-w-2xl space-y-5">
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
              Have surplus food? Share it today.
            </h2>
            <p className="text-base text-green-100 sm:text-lg">
              Post a pickup in minutes or browse nearby donations ready to be shared.
            </p>
            <div className="flex flex-col justify-center gap-3 pt-2 sm:flex-row">
              <Button
                variant="accent"
                size="lg"
                rightIcon={<ArrowRight className="h-4 w-4" />}
                onClick={() => navigate('/donor/donate')}
                className="transition-transform duration-200 hover:-translate-y-0.5"
              >
                Donate Food
              </Button>
              <Button
                variant="outline"
                size="lg"
                leftIcon={<Search className="h-4 w-4" />}
                onClick={() => navigate('/browse')}
                className="border-white/30 bg-white/10 text-white hover:bg-white/20"
              >
                Browse Food
              </Button>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
