import { useNavigate } from 'react-router-dom'
import {
  Activity,
  ArrowRight,
  Heart,
  Inbox,
  Leaf,
  Package,
  PlusCircle,
} from 'lucide-react'
import { Badge, Button, Card, EmptyState } from '../../components/common'
import { DONOR_SUMMARY_CARDS } from '../../data/donorDashboardData.js'

/**
 * Main ShareBite Donor Dashboard overview page with sample summary metrics and layout placeholders.
 */
export default function DonorDashboardPage() {
  const navigate = useNavigate()

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <section className="relative overflow-hidden rounded-3xl border border-brand-border bg-gradient-to-br from-brand-cream via-white to-brand-sage/60 p-6 shadow-xs sm:p-8">
        <svg
          viewBox="0 0 110 110"
          className="pointer-events-none absolute -right-4 -top-4 h-28 w-28 text-brand-sage"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M18 92C22 52 50 22 92 18C88 60 58 88 18 92Z"
            fill="currentColor"
          />
        </svg>

        <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-2.5 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="primary" dot icon={<Leaf className="h-3.5 w-3.5" />}>
                Donor Overview
              </Badge>
              <Badge variant="warning" size="sm">
                Demo Layout
              </Badge>
            </div>

            <h2 className="font-display-hand text-3xl font-bold text-brand-forest sm:text-4xl">
              Your generosity makes a difference.
            </h2>

            <p className="text-sm leading-6 text-brand-muted sm:text-base">
              Publish surplus meals, review incoming receiver requests, and coordinate smooth pickups from one place.
            </p>
          </div>

          <div className="shrink-0">
            <Button
              variant="primary"
              size="lg"
              leftIcon={<PlusCircle className="h-4 w-4" />}
              onClick={() => navigate('/donor/donate')}
            >
              Create Donation
            </Button>
          </div>
        </div>
      </section>

      {/* Four Sample Summary Cards */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-bold uppercase tracking-wider text-brand-muted">
            Donation Summary
          </h3>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-yellow/75 px-3 py-1 text-xs font-semibold text-brand-forest ring-1 ring-brand-forest/15">
            Sample values for UI preview — not live platform totals
          </span>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {DONOR_SUMMARY_CARDS.map((card) => {
            const Icon = card.icon
            return (
              <Card
                key={card.id}
                hoverable
                padding="none"
                className={`p-5 sm:p-6 ${card.tint} transition-transform duration-200 hover:-translate-y-0.5`}
              >
                <div className="flex items-center justify-between">
                  <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white text-brand-forest shadow-xs ring-1 ring-brand-forest/10">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span className="rounded-full bg-white/90 px-2.5 py-0.5 text-[11px] font-semibold text-brand-muted ring-1 ring-brand-border">
                    {card.note}
                  </span>
                </div>

                <p className="mt-4 text-3xl font-extrabold tracking-tight text-brand-forest">
                  {card.value}
                </p>
                <p className="mt-1 text-sm font-semibold text-brand-text">
                  {card.label}
                </p>
              </Card>
            )
          })}
        </div>
      </section>

      {/* Placeholder Sections: Recent Donations & Recent Requests */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card
          title="Recent Donations"
          subtitle="Placeholder for your published surplus food listings"
          headerAction={
            <Button
              variant="outline"
              size="sm"
              rightIcon={<ArrowRight className="h-3.5 w-3.5" />}
              onClick={() => navigate('/donor/donations')}
            >
              View All
            </Button>
          }
        >
          <EmptyState
            icon={<Package className="h-7 w-7 text-brand-primary" aria-hidden="true" />}
            title="Recent donations will appear here"
            description="Once the donation listing flow and backend API are connected, your active and completed listings will populate this section."
            action={
              <Button
                variant="secondary"
                size="sm"
                onClick={() => navigate('/donor/donate')}
              >
                Go to Create Donation
              </Button>
            }
          />
        </Card>

        <Card
          title="Recent Requests"
          subtitle="Placeholder for incoming requests from nearby receivers"
          headerAction={
            <Button
              variant="outline"
              size="sm"
              rightIcon={<ArrowRight className="h-3.5 w-3.5" />}
              onClick={() => navigate('/donor/requests')}
            >
              Manage Requests
            </Button>
          }
        >
          <EmptyState
            icon={<Inbox className="h-7 w-7 text-brand-primary" aria-hidden="true" />}
            title="Incoming receiver requests placeholder"
            description="Organizations requesting your surplus food will appear here for review, quantity allocation, and pickup approval."
            action={
              <Button
                variant="secondary"
                size="sm"
                onClick={() => navigate('/donor/requests')}
              >
                Open Incoming Requests
              </Button>
            }
          />
        </Card>
      </div>

      {/* Placeholder Section: Donation Activity */}
      <Card
        title="Donation Activity"
        subtitle="Placeholder for pickup timelines, status changes, and handover confirmations"
        headerAction={
          <Badge variant="warning" size="sm">
            Placeholder Section
          </Badge>
        }
      >
        <div className="flex flex-col items-center justify-between gap-4 rounded-2xl border border-dashed border-brand-border bg-brand-cream/55 p-6 text-center sm:flex-row sm:text-left">
          <div className="flex flex-col items-center gap-3 sm:flex-row">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-brand-sage text-brand-forest">
              <Activity className="h-6 w-6" aria-hidden="true" />
            </span>
            <div>
              <p className="text-sm font-bold text-brand-text sm:text-base">
                No live activity connected yet
              </p>
              <p className="mt-0.5 text-xs text-brand-muted sm:text-sm">
                Handover confirmations, pickup schedule updates, and donor milestones will be tracked here once connected to the backend.
              </p>
            </div>
          </div>

          <Button
            variant="outline"
            size="sm"
            leftIcon={<Heart className="h-4 w-4 text-brand-primary" />}
            onClick={() => navigate('/donor/pickups')}
            className="shrink-0"
          >
            Pickup Management
          </Button>
        </div>
      </Card>
    </div>
  )
}
