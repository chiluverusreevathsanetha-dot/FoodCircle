import { useNavigate } from 'react-router-dom'
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Leaf,
  Search,
  Sparkles,
  Store,
  Users,
} from 'lucide-react'
import donorFoodImg from '../../assets/donor-surplus-food.jpg'
import receiverMealsImg from '../../assets/receiver-community-meals.jpg'
import {
  Badge,
  Button,
  Card,
  RedistributionIllustration,
} from '../../components/common'
import {
  FOOD_WASTE_PROBLEMS,
  MAIN_OBJECTIVES,
  PARTICIPANT_GROUPS,
  PROJECT_MISSION,
  PROJECT_VISION,
  PROPOSED_SOLUTION_PILLARS,
} from '../../data/aboutData.js'

/**
 * About page presenting ShareBite's background, problem statement, solution, mission, vision, objectives, and participants.
 */
export default function AboutPage() {
  const navigate = useNavigate()
  const MissionIcon = PROJECT_MISSION.icon
  const VisionIcon = PROJECT_VISION.icon

  return (
    <div className="bg-white text-brand-text">
      {/* Introduction Hero */}
      <section className="border-b border-brand-border bg-gradient-to-b from-brand-light via-brand-light/40 to-white">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-18 lg:px-8 lg:py-22">
          <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-6 space-y-5 animate-fade-up">
              <Badge variant="primary" dot icon={<Leaf className="h-3.5 w-3.5" />}>
                About ShareBite
              </Badge>

              <h1 className="text-3xl font-extrabold tracking-tight text-brand-text sm:text-4xl lg:text-5xl lg:leading-[1.14]">
                Connecting Surplus Food With{' '}
                <span className="text-brand-primary">Communities in Need</span>
              </h1>

              <p className="text-base leading-7 text-brand-muted sm:text-lg">
                ShareBite is a location-based food rescue and redistribution platform built to reduce edible food wastage. Rather than acting as a simple bulletin board, ShareBite supports the full donation journey—from publishing surplus food details to matching nearby receivers, coordinating pickup and transport, and confirming successful handover.
              </p>

              <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:items-center">
                <Button
                  variant="primary"
                  size="lg"
                  rightIcon={<ArrowRight className="h-4 w-4" />}
                  onClick={() => navigate('/how-it-works')}
                >
                  See How It Works
                </Button>
                <Button
                  variant="secondary"
                  size="lg"
                  onClick={() => navigate('/register')}
                >
                  Join ShareBite
                </Button>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="rounded-3xl border border-brand-border bg-white p-3 shadow-md transition-shadow duration-300 hover:shadow-lg">
                <RedistributionIllustration />
                <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-brand-light/70 px-4 py-2.5 text-xs font-medium text-brand-primary sm:text-sm">
                  <span>Location-Aware Food Redistribution</span>
                  <span className="text-brand-muted">
                    Single &amp; Split Allocations
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Problem of Food Wastage */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="mx-auto max-w-2xl text-center space-y-3">
          <Badge variant="warning" icon={<AlertCircle className="h-3.5 w-3.5" />}>
            The Problem of Food Wastage
          </Badge>
          <h2 className="text-3xl font-bold tracking-tight text-brand-text sm:text-4xl">
            Why Good Food Still Goes Unused
          </h2>
          <p className="text-base text-brand-muted">
            Food wastage and food scarcity often exist side by side in the same neighborhood. The core barrier is rarely food availability—it is the lack of timely, structured coordination.
          </p>
        </div>

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {FOOD_WASTE_PROBLEMS.map((problem) => {
            const Icon = problem.icon
            return (
              <Card
                key={problem.title}
                hoverable
                className="border-brand-forest/15 bg-brand-yellow/35 transition-transform duration-300 hover:-translate-y-1"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-yellow text-brand-forest">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <h3 className="mt-4 text-base font-semibold text-brand-text">
                  {problem.title}
                </h3>
                <p className="mt-2 text-sm leading-6 text-brand-muted">
                  {problem.description}
                </p>
              </Card>
            )
          })}
        </div>
      </section>

      {/* Our Proposed Solution */}
      <section className="border-y border-brand-border bg-brand-surface">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <div className="mx-auto max-w-2xl text-center space-y-3">
            <Badge variant="primary" icon={<Sparkles className="h-3.5 w-3.5" />}>
              Our Proposed Solution
            </Badge>
            <h2 className="text-3xl font-bold tracking-tight text-brand-text sm:text-4xl">
              An Organized Digital Food Redistribution Network
            </h2>
            <p className="text-base text-brand-muted">
              ShareBite replaces ad-hoc phone calls with location-based matching, priority queues, quantity management, and end-to-end handover confirmation.
            </p>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-2">
            {PROPOSED_SOLUTION_PILLARS.map((pillar) => {
              const Icon = pillar.icon
              return (
                <Card
                  key={pillar.title}
                  hoverable
                  className="transition-transform duration-300 hover:-translate-y-1"
                >
                  <div className="flex items-start gap-4">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-light text-brand-primary ring-1 ring-brand-secondary/30">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <div>
                      <h3 className="text-base font-semibold text-brand-text">
                        {pillar.title}
                      </h3>
                      <p className="mt-1.5 text-sm leading-6 text-brand-muted">
                        {pillar.description}
                      </p>
                    </div>
                  </div>
                </Card>
              )
            })}
          </div>
        </div>
      </section>

      {/* Mission & Vision */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="grid gap-8 lg:grid-cols-2">
          <Card
            hoverable
            className="border-brand-secondary/40 bg-brand-light/40 transition-transform duration-300 hover:-translate-y-1"
          >
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-primary text-white">
                <MissionIcon className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <Badge variant="primary" size="sm">
                  Purpose
                </Badge>
                <h2 className="mt-1 text-xl font-bold text-brand-text">
                  {PROJECT_MISSION.title}
                </h2>
              </div>
            </div>

            <p className="mt-4 text-sm leading-6 text-brand-text sm:text-base">
              {PROJECT_MISSION.statement}
            </p>

            <ul className="mt-5 space-y-2.5 border-t border-brand-border pt-4">
              {PROJECT_MISSION.highlights.map((item) => (
                <li key={item} className="flex items-start gap-2.5 text-sm text-brand-muted">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-brand-primary" aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </Card>

          <Card
            hoverable
            className="border-brand-border bg-white transition-transform duration-300 hover:-translate-y-1"
          >
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-light text-brand-primary ring-1 ring-brand-secondary/30">
                <VisionIcon className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <Badge variant="success" size="sm">
                  Direction
                </Badge>
                <h2 className="mt-1 text-xl font-bold text-brand-text">
                  {PROJECT_VISION.title}
                </h2>
              </div>
            </div>

            <p className="mt-4 text-sm leading-6 text-brand-text sm:text-base">
              {PROJECT_VISION.statement}
            </p>

            <ul className="mt-5 space-y-2.5 border-t border-brand-border pt-4">
              {PROJECT_VISION.highlights.map((item) => (
                <li key={item} className="flex items-start gap-2.5 text-sm text-brand-muted">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-brand-secondary" aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </Card>
        </div>
      </section>

      {/* Main Objectives */}
      <section className="border-y border-brand-border bg-brand-light/40">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <div className="mx-auto max-w-2xl text-center space-y-3">
            <Badge variant="primary">Core Goals</Badge>
            <h2 className="text-3xl font-bold tracking-tight text-brand-text sm:text-4xl">
              Main Objectives of ShareBite
            </h2>
            <p className="text-base text-brand-muted">
              Six practical pillars guiding how surplus food moves safely from donors to community organizations.
            </p>
          </div>

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {MAIN_OBJECTIVES.map((objective) => {
              const Icon = objective.icon
              return (
                <Card
                  key={objective.title}
                  hoverable
                  className="transition-transform duration-300 hover:-translate-y-1"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-light text-brand-primary ring-1 ring-brand-secondary/30">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <h3 className="mt-4 text-base font-semibold text-brand-text">
                    {objective.title}
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-brand-muted">
                    {objective.description}
                  </p>
                </Card>
              )
            })}
          </div>
        </div>
      </section>

      {/* Who Can Participate */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="mx-auto max-w-2xl text-center space-y-3">
          <Badge variant="success">Community Roles</Badge>
          <h2 className="text-3xl font-bold tracking-tight text-brand-text sm:text-4xl">
            Who Can Participate
          </h2>
          <p className="text-base text-brand-muted">
            ShareBite welcomes both individuals and organizations with surplus edible food as well as verified groups serving beneficiaries.
          </p>
        </div>

        <div className="mt-12 grid gap-8 lg:grid-cols-2">
          {/* Donors */}
          <Card padding="none" hoverable className="group overflow-hidden flex flex-col">
            <div className="overflow-hidden">
              <img
                src={donorFoodImg}
                alt="Prepared surplus meals and bakery trays ready for donation"
                className="aspect-4/3 max-h-56 w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
            </div>
            <div className="flex flex-1 flex-col justify-between p-6 sm:p-8 space-y-6">
              <div>
                <div className="flex items-center gap-2.5">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-light text-brand-primary">
                    <Store className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <h3 className="text-xl font-bold text-brand-text">
                    Food Donors
                  </h3>
                </div>
                <p className="mt-2.5 text-sm leading-6 text-brand-muted">
                  Any organization or household with safe, surplus prepared or packaged food can register and publish listings.
                </p>

                <div className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {PARTICIPANT_GROUPS.donors.map((group) => {
                    const Icon = group.icon
                    return (
                      <div
                        key={group.label}
                        className="flex items-center gap-2.5 rounded-xl border border-brand-border bg-brand-surface px-3 py-2.5 text-sm font-medium text-brand-text"
                      >
                        <Icon className="h-4 w-4 shrink-0 text-brand-primary" aria-hidden="true" />
                        <span>{group.label}</span>
                      </div>
                    )
                  })}
                </div>
              </div>

              <div>
                <Button
                  variant="primary"
                  rightIcon={<ArrowRight className="h-4 w-4" />}
                  onClick={() => navigate('/register?role=donor')}
                >
                  Participate as a Donor
                </Button>
              </div>
            </div>
          </Card>

          {/* Receivers */}
          <Card padding="none" hoverable className="group overflow-hidden flex flex-col">
            <div className="overflow-hidden">
              <img
                src={receiverMealsImg}
                alt="Community volunteers receiving and organizing rescued food"
                className="aspect-4/3 max-h-56 w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
            </div>
            <div className="flex flex-1 flex-col justify-between p-6 sm:p-8 space-y-6">
              <div>
                <div className="flex items-center gap-2.5">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-light text-brand-primary">
                    <Users className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <h3 className="text-xl font-bold text-brand-text">
                    Food Receivers
                  </h3>
                </div>
                <p className="mt-2.5 text-sm leading-6 text-brand-muted">
                  Care organizations and community centres supporting beneficiaries can configure food needs, preferred distance, and pickup availability.
                </p>

                <div className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {PARTICIPANT_GROUPS.receivers.map((group) => {
                    const Icon = group.icon
                    return (
                      <div
                        key={group.label}
                        className="flex items-center gap-2.5 rounded-xl border border-brand-border bg-brand-surface px-3 py-2.5 text-sm font-medium text-brand-text"
                      >
                        <Icon className="h-4 w-4 shrink-0 text-brand-secondary" aria-hidden="true" />
                        <span>{group.label}</span>
                      </div>
                    )
                  })}
                </div>
              </div>

              <div>
                <Button
                  variant="primary"
                  rightIcon={<ArrowRight className="h-4 w-4" />}
                  onClick={() => navigate('/register?role=receiver')}
                >
                  Participate as a Receiver
                </Button>
              </div>
            </div>
          </Card>
        </div>
      </section>

      {/* Call to Action */}
      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8 lg:pb-24">
        <div className="rounded-3xl bg-brand-forest px-6 py-12 text-white shadow-xl sm:px-12 sm:py-16">
          <div className="mx-auto max-w-3xl text-center space-y-5">
            <Badge
              variant="warning"
              className="bg-brand-yellow text-brand-forest ring-0"
            >
              Connect. Share. Nourish.
            </Badge>
            <h2 className="font-display-hand text-3xl font-bold tracking-tight sm:text-4xl">
              Ready to Start Rescuing Food Together?
            </h2>
            <p className="text-base text-brand-sage sm:text-lg">
              Publish surplus food availability or discover nearby donations tailored to your organization’s requirements.
            </p>
            <div className="flex flex-col justify-center gap-3 pt-2 sm:flex-row">
              <Button
                variant="accent"
                size="lg"
                rightIcon={<ArrowRight className="h-4 w-4" />}
                onClick={() => navigate('/donor/donate')}
              >
                Donate Food
              </Button>
              <Button
                variant="outline"
                size="lg"
                leftIcon={<Search className="h-4 w-4" />}
                onClick={() => navigate('/browse')}
                className="border-white/30 bg-white/10 text-white hover:bg-white/20 hover:border-white"
              >
                Find Food
              </Button>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
