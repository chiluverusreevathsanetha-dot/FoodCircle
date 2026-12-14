import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { BarChart3, PieChart, ShieldAlert, TrendingUp } from 'lucide-react'
import {
  AdminSummaryCard,
  AnalyticsDonutChart,
  AnalyticsLineChart,
} from '../../components/admin'
import { Badge, Card, PageHeading, Select } from '../../components/common'
import {
  ANALYTICS_OVERVIEW_BY_PERIOD,
  ANALYTICS_PERIOD_OPTIONS,
  DEMO_CATEGORY_DISTRIBUTION,
  DEMO_DONATION_STATUS_DISTRIBUTION,
  DEMO_MONTHLY_DONATION_TRENDS,
} from '../../data/adminAnalyticsData.js'

/**
 * ShareBite Admin Reports & Analytics page displaying clearly labelled sample platform insights.
 */
export default function ReportsAnalyticsPage() {
  const navigate = useNavigate()
  const [period, setPeriod] = useState('6m')

  const overviewCards =
    ANALYTICS_OVERVIEW_BY_PERIOD[period] || ANALYTICS_OVERVIEW_BY_PERIOD['6m']

  return (
    <div className="space-y-6 pb-10">
      <PageHeading
        eyebrow="Admin Workspace"
        title="Reports & Analytics"
        subtitle="Understand platform activity, food redistribution, and community impact."
        onBack={() => navigate('/admin/dashboard')}
        backLabel="Back to Admin Overview"
        actions={
          <div className="flex flex-wrap items-center gap-2.5">
            <Badge variant="warning" size="sm">
              Sample Data Only
            </Badge>
            <div className="w-56">
              <Select
                aria-label="Reporting window"
                value={period}
                onChange={(event) => setPeriod(event.target.value)}
                options={ANALYTICS_PERIOD_OPTIONS}
              />
            </div>
          </div>
        }
      />

      {/* Demo Data Notice */}
      <div className="flex items-start gap-3 rounded-2xl border border-brand-yellow bg-brand-yellow/45 px-4 py-3 text-xs text-brand-forest sm:text-sm">
        <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
        <p>
          <strong>Sample Analytics Preview:</strong> All KPI totals, monthly trend lines, and
          status charts below use clearly labelled demo numbers—not live production metrics or
          verified real-world impact figures.
        </p>
      </div>

      {/* Six Overview Metric Cards */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-bold uppercase tracking-wider text-brand-muted">
            Redistribution &amp; Community Impact Overview (Sample)
          </h2>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-yellow/75 px-3 py-1 text-xs font-semibold text-brand-forest ring-1 ring-brand-forest/15">
            Sample period metrics
          </span>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {overviewCards.map((card) => (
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

      {/* Main Analytics Charts Grid */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* A. Food Donation Trends (6-Month Line Chart) */}
        <Card
          title="Food Donation Trends (Last 6 Months)"
          subtitle="Monthly sample donation volume and rescued food weight (click or hover points)"
          headerAction={
            <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-sage/65 px-2.5 py-1 text-xs font-semibold text-brand-forest">
              <TrendingUp className="h-3.5 w-3.5" aria-hidden="true" />
              Sample Trend
            </span>
          }
        >
          <AnalyticsLineChart data={DEMO_MONTHLY_DONATION_TRENDS} />
        </Card>

        {/* B. Donation Status Distribution (Donut Chart) */}
        <Card
          title="Donation Status Distribution"
          subtitle="Sample breakdown across completed, available, reserved, expired, and cancelled listings"
          headerAction={
            <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-sage/65 px-2.5 py-1 text-xs font-semibold text-brand-forest">
              <PieChart className="h-3.5 w-3.5" aria-hidden="true" />
              Sample Breakdown
            </span>
          }
        >
          <AnalyticsDonutChart slices={DEMO_DONATION_STATUS_DISTRIBUTION} />
        </Card>
      </div>

      {/* Food Category Redistribution Bar Summary */}
      <Card
        title="Food Redistribution by Category (Sample)"
        subtitle="Estimated sample kilogram share across surplus food categories"
        headerAction={
          <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-cream px-2.5 py-1 text-xs font-semibold text-brand-forest ring-1 ring-brand-border">
            <BarChart3 className="h-3.5 w-3.5 text-brand-primary" aria-hidden="true" />
            Demo Data
          </span>
        }
      >
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {DEMO_CATEGORY_DISTRIBUTION.map((item) => (
            <div
              key={item.category}
              className="space-y-2 rounded-2xl border border-brand-border bg-brand-cream/45 p-4"
            >
              <div className="flex items-center justify-between gap-2 text-xs sm:text-sm">
                <span className="font-bold text-brand-text">{item.category}</span>
                <span className="font-extrabold text-brand-forest">
                  {item.weightKg} kg
                </span>
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-brand-sage/60">
                <div
                  className="h-full rounded-full bg-brand-primary"
                  style={{ width: `${item.sharePct}%` }}
                />
              </div>
              <p className="text-[11px] text-brand-muted">
                {item.sharePct}% of sample redistributed weight
              </p>
            </div>
          ))}
        </div>
      </Card>
    </div>
  )
}
