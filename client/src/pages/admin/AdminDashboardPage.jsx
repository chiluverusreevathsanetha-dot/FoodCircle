import { useNavigate } from 'react-router-dom'
import {
  BarChart3,
  Building2,
  ClipboardList,
  Leaf,
  MapPin,
  Package,
  ShieldAlert,
  Truck,
  UserCheck,
} from 'lucide-react'
import {
  AdminOverviewSectionCard,
  AdminSummaryCard,
} from '../../components/admin'
import { Badge, Button } from '../../components/common'
import {
  ADMIN_SUMMARY_CARDS,
  DEMO_ACTIVITY_BREAKDOWN,
  DEMO_RECENT_DONATIONS,
  DEMO_RECENT_REGISTRATIONS,
  DEMO_RECENT_REQUESTS,
} from '../../data/adminDashboardData.js'

/**
 * Main ShareBite Admin Dashboard overview page using sample data only.
 */
export default function AdminDashboardPage() {
  const navigate = useNavigate()

  return (
    <div className="space-y-8 pb-8">
      {/* Welcome Banner */}
      <section className="relative overflow-hidden rounded-3xl border border-brand-border bg-gradient-to-br from-brand-cream via-white to-brand-sage/65 p-6 shadow-xs sm:p-8">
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

        <div className="relative flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl space-y-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="primary" dot icon={<Leaf className="h-3.5 w-3.5" />}>
                Administration Console
              </Badge>
              <Badge variant="warning" size="sm">
                Demo Data Preview Only
              </Badge>
            </div>

            <h2 className="font-display-hand text-3xl font-bold text-brand-forest sm:text-4xl">
              Welcome to ShareBite Administration
            </h2>

            <p className="text-sm leading-6 text-brand-muted sm:text-base">
              Monitor food rescue activities and manage the ShareBite community.
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5 shrink-0">
            <Button
              variant="outline"
              size="md"
              leftIcon={<Truck className="h-4 w-4 text-brand-primary" />}
              onClick={() => navigate('/admin/pickups')}
            >
              Pickup Monitoring
            </Button>
            <Button
              variant="primary"
              size="md"
              leftIcon={<BarChart3 className="h-4 w-4" />}
              onClick={() => navigate('/admin/analytics')}
            >
              Reports &amp; Analytics
            </Button>
          </div>
        </div>
      </section>

      {/* Non-live Demo Notice */}
      <div className="flex items-start gap-3 rounded-2xl border border-brand-yellow bg-brand-yellow/45 px-4 py-3 text-xs text-brand-forest sm:text-sm">
        <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
        <p>
          <strong>Preview Notice:</strong> All figures, registrations, donations, requests, and
          activity bars below are static sample data for UI layout preview—not live monitored users
          or real platform statistics.
        </p>
      </div>

      {/* Six Summary Cards */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-bold uppercase tracking-wider text-brand-muted">
            Platform Summary (Sample Values)
          </h3>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-yellow/75 px-3 py-1 text-xs font-semibold text-brand-forest ring-1 ring-brand-forest/15">
            Sample counts — backend API not connected
          </span>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {ADMIN_SUMMARY_CARDS.map((card) => (
            <AdminSummaryCard
              key={card.id}
              icon={card.icon}
              label={card.label}
              value={card.value}
              note={card.note}
              tint={card.tint}
            />
          ))}
        </div>
      </section>

      {/* Overview Sections Row 1: Recent User Registrations & Recent Food Donations */}
      <div className="grid gap-6 lg:grid-cols-2">
        <AdminOverviewSectionCard
          title="Recent User Registrations"
          subtitle="Sample donor and receiver onboarding queue preview"
          actionLabel="User Management"
          onAction={() => navigate('/admin/users')}
        >
          <div className="space-y-3">
            {DEMO_RECENT_REGISTRATIONS.map((entry) => (
              <div
                key={entry.id}
                className="flex flex-col gap-2 rounded-2xl border border-brand-border bg-brand-cream/45 p-3.5 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex items-center gap-2">
                    <UserCheck className="h-4 w-4 shrink-0 text-brand-primary" aria-hidden="true" />
                    <p className="truncate text-sm font-bold text-brand-text">
                      {entry.name}
                    </p>
                  </div>
                  <p className="flex flex-wrap items-center gap-2 text-xs text-brand-muted">
                    <span className="inline-flex items-center gap-1">
                      <Building2 className="h-3.5 w-3.5" aria-hidden="true" />
                      {entry.role}
                    </span>
                    <span>·</span>
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                      {entry.location}
                    </span>
                  </p>
                </div>

                <div className="flex items-center justify-between gap-2 sm:flex-col sm:items-end">
                  <Badge variant={entry.badgeVariant} size="sm">
                    {entry.status}
                  </Badge>
                  <span className="text-[11px] text-brand-muted">
                    {entry.dateLabel}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </AdminOverviewSectionCard>

        <AdminOverviewSectionCard
          title="Recent Food Donations"
          subtitle="Sample surplus food listings across the community"
          actionLabel="Donation Management"
          onAction={() => navigate('/admin/donations')}
        >
          <div className="space-y-3">
            {DEMO_RECENT_DONATIONS.map((donation) => (
              <div
                key={donation.id}
                className="flex flex-col gap-2 rounded-2xl border border-brand-border bg-brand-cream/45 p-3.5 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex items-center gap-2">
                    <Package className="h-4 w-4 shrink-0 text-brand-primary" aria-hidden="true" />
                    <p className="truncate text-sm font-bold text-brand-text">
                      {donation.foodName}
                    </p>
                  </div>
                  <p className="text-xs text-brand-muted">
                    {donation.donorName} · {donation.quantity} · {donation.location}
                  </p>
                </div>

                <Badge variant={donation.badgeVariant} size="sm" className="shrink-0 self-start sm:self-center">
                  {donation.status}
                </Badge>
              </div>
            ))}
          </div>
        </AdminOverviewSectionCard>
      </div>

      {/* Overview Sections Row 2: Recent Requests & Donation Activity Overview */}
      <div className="grid gap-6 lg:grid-cols-2">
        <AdminOverviewSectionCard
          title="Recent Requests"
          subtitle="Sample organization requests awaiting donor review or pickup"
          actionLabel="Request Management"
          onAction={() => navigate('/admin/requests')}
        >
          <div className="space-y-3">
            {DEMO_RECENT_REQUESTS.map((req) => (
              <div
                key={req.id}
                className="flex flex-col gap-2 rounded-2xl border border-brand-border bg-brand-cream/45 p-3.5 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex items-center gap-2">
                    <ClipboardList className="h-4 w-4 shrink-0 text-brand-primary" aria-hidden="true" />
                    <p className="truncate text-sm font-bold text-brand-text">
                      {req.organization}
                    </p>
                  </div>
                  <p className="text-xs text-brand-muted">
                    {req.donationTitle} · {req.quantity}
                  </p>
                </div>

                <Badge variant={req.badgeVariant} size="sm" className="shrink-0 self-start sm:self-center">
                  {req.status}
                </Badge>
              </div>
            ))}
          </div>
        </AdminOverviewSectionCard>

        <AdminOverviewSectionCard
          title="Donation Activity Overview"
          subtitle="Sample distribution of surplus food outcomes across the rescue lifecycle"
          actionLabel="Reports & Analytics"
          onAction={() => navigate('/admin/analytics')}
        >
          <div className="space-y-4">
            {DEMO_ACTIVITY_BREAKDOWN.map((item) => (
              <div
                key={item.id}
                className="space-y-1.5 rounded-2xl border border-brand-border bg-white p-3.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
                  <span className="font-semibold text-brand-text">
                    {item.label}
                  </span>
                  <span className="font-bold text-brand-forest">
                    {item.percentage}%
                  </span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-brand-sage/60">
                  <div
                    className={`h-full rounded-full ${item.barColor}`}
                    style={{ width: `${item.percentage}%` }}
                  />
                </div>
                <p className="text-[11px] text-brand-muted">{item.countLabel}</p>
              </div>
            ))}
          </div>
        </AdminOverviewSectionCard>
      </div>
    </div>
  )
}
