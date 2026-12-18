import { useCallback, useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  AlertTriangle,
  Building2,
  CheckCircle2,
  ClipboardList,
  HandHeart,
  Package,
  PieChart,
  RefreshCw,
  ShieldAlert,
  Star,
  TrendingUp,
} from 'lucide-react'
import {
  AdminSummaryCard,
  AnalyticsDonutChart,
  AnalyticsLineChart,
} from '../../components/admin'
import {
  Badge,
  Button,
  Card,
  LoadingSpinner,
  PageHeading,
  Select,
} from '../../components/common'
import {
  fetchAdminAnalyticsOverview,
  fetchAdminAnalyticsTrends,
  fetchAdminAuditLogs,
  getAuditActionMeta,
} from '../../services'
import { formatDateTimeLabel } from '../../utils'

const REPORTING_WINDOW_OPTIONS = [
  { value: '30d', label: 'Last 30 Days (Daily)', days: 30, granularity: 'day' },
  { value: '90d', label: 'Last 90 Days (Weekly)', days: 90, granularity: 'week' },
  { value: '180d', label: 'Last 6 Months (Monthly)', days: 180, granularity: 'month' },
  { value: '365d', label: 'Last 12 Months (Monthly)', days: 365, granularity: 'month' },
]

function buildWindowDates(days) {
  const end = new Date()
  const start = new Date(end.getTime() - (days - 1) * 24 * 60 * 60 * 1000)
  return {
    startDate: start.toISOString(),
    endDate: end.toISOString(),
  }
}

/**
 * FoodCircle Admin Reports & Analytics page backed by MongoDB aggregation endpoints.
 */
export default function ReportsAnalyticsPage() {
  const navigate = useNavigate()
  const [period, setPeriod] = useState('180d')

  const [overviewPayload, setOverviewPayload] = useState(null)
  const [trendsPayload, setTrendsPayload] = useState(null)
  const [auditLogs, setAuditLogs] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState('')

  const selectedWindow = useMemo(
    () =>
      REPORTING_WINDOW_OPTIONS.find((item) => item.value === period) ||
      REPORTING_WINDOW_OPTIONS[2],
    [period],
  )

  const loadAnalytics = useCallback(async () => {
    setIsLoading(true)
    setErrorMessage('')
    try {
      const { startDate, endDate } = buildWindowDates(selectedWindow.days)
      const [overviewRes, trendsRes, auditRes] = await Promise.all([
        fetchAdminAnalyticsOverview(),
        fetchAdminAnalyticsTrends({
          startDate,
          endDate,
          granularity: selectedWindow.granularity,
        }),
        fetchAdminAuditLogs({ page: 1, limit: 6 }),
      ])

      setOverviewPayload(overviewRes)
      setTrendsPayload(trendsRes)
      setAuditLogs(Array.isArray(auditRes?.auditLogs) ? auditRes.auditLogs : [])
    } catch (error) {
      setErrorMessage(
        error?.message || 'Unable to load analytics aggregations from the server.',
      )
    } finally {
      setIsLoading(false)
    }
  }, [selectedWindow])

  useEffect(() => {
    let active = true
    Promise.resolve().then(() => {
      if (active) loadAnalytics()
    })
    return () => {
      active = false
    }
  }, [loadAnalytics])

  const overview = useMemo(
    () => overviewPayload?.overview || {},
    [overviewPayload],
  )
  const breakdown = useMemo(
    () => overviewPayload?.donationStatusBreakdown || {},
    [overviewPayload],
  )
  const series = useMemo(
    () => (Array.isArray(trendsPayload?.series) ? trendsPayload.series : []),
    [trendsPayload],
  )

  const rescueCompletionRate = useMemo(() => {
    const total = Number(overview.totalDonations || 0)
    const completed = Number(overview.completedDonations || 0)
    if (total <= 0) return '0%'
    return `${Math.round((completed / total) * 100)}%`
  }, [overview.totalDonations, overview.completedDonations])

  const overviewCards = useMemo(
    () => [
      {
        id: 'total-donations',
        label: 'Total Donations',
        value: overview.totalDonations ?? 0,
        note: `${overview.availableDonations ?? 0} currently open`,
        icon: Package,
        tint: 'bg-brand-cream border-brand-border',
      },
      {
        id: 'completed-handovers',
        label: 'Verified Handovers',
        value: overview.completedHandovers ?? 0,
        note: `${rescueCompletionRate} donation completion`,
        icon: CheckCircle2,
        tint: 'bg-brand-sage/55 border-brand-primary/20',
      },
      {
        id: 'active-donors',
        label: 'Active Donors',
        value: overview.activeDonors ?? 0,
        note: `${overview.totalRegisteredUsers ?? 0} total platform users`,
        icon: HandHeart,
        tint: 'bg-white border-brand-border',
      },
      {
        id: 'active-receivers',
        label: 'Approved Receivers',
        value: overview.activeReceiverOrganizations ?? 0,
        note: `${overview.pendingOrganizationApprovals ?? 0} pending review`,
        icon: Building2,
        tint: 'bg-white border-brand-border',
      },
      {
        id: 'requests-approved',
        label: 'Approved Request Qty',
        value: overview.totalApprovedQuantity ?? 0,
        note: `Across ${overview.totalRequests ?? 0} requests`,
        icon: ClipboardList,
        tint: 'bg-brand-yellow/40 border-brand-yellow',
      },
      {
        id: 'average-rating',
        label: 'Community Rating',
        value:
          Number(overview.totalReviews || 0) > 0
            ? `${overview.averageRating} / 5`
            : 'No reviews yet',
        note: `${overview.totalReviews ?? 0} visible review(s)`,
        icon: Star,
        tint: 'bg-brand-cream border-brand-border',
      },
    ],
    [overview, rescueCompletionRate],
  )

  const statusSlices = useMemo(
    () => [
      {
        id: 'completed',
        label: 'Completed',
        count: breakdown.completed || 0,
        color: '#15803D',
        badgeClass: 'bg-brand-primary',
      },
      {
        id: 'available',
        label: 'Available',
        count: breakdown.available || 0,
        color: '#22C55E',
        badgeClass: 'bg-brand-secondary',
      },
      {
        id: 'partially_reserved',
        label: 'Partially Reserved',
        count: breakdown.partially_reserved || 0,
        color: '#86EFAC',
        badgeClass: 'bg-emerald-300',
      },
      {
        id: 'reserved',
        label: 'Reserved',
        count: breakdown.reserved || 0,
        color: '#14532D',
        badgeClass: 'bg-brand-forest',
      },
      {
        id: 'expired',
        label: 'Expired',
        count: breakdown.expired || 0,
        color: '#F59E0B',
        badgeClass: 'bg-amber-500',
      },
      {
        id: 'cancelled',
        label: 'Cancelled',
        count: breakdown.cancelled || 0,
        color: '#DC2626',
        badgeClass: 'bg-red-600',
      },
      {
        id: 'draft',
        label: 'Draft',
        count: breakdown.draft || 0,
        color: '#9CA3AF',
        badgeClass: 'bg-gray-400',
      },
    ],
    [breakdown],
  )

  if (isLoading && !overviewPayload) {
    return (
      <div className="py-16">
        <LoadingSpinner label="Aggregating live FoodCircle analytics..." />
      </div>
    )
  }

  return (
    <div className="space-y-6 pb-10">
      <PageHeading
        eyebrow="Admin Workspace"
        title="Reports & Analytics"
        subtitle="Real database metrics across platform activity, food redistribution, and verified handovers."
        onBack={() => navigate('/admin/dashboard')}
        backLabel="Back to Admin Overview"
        actions={
          <div className="flex flex-wrap items-center gap-2.5">
            <Button
              variant="outline"
              size="sm"
              isLoading={isLoading}
              leftIcon={<RefreshCw className="h-4 w-4" />}
              onClick={loadAnalytics}
            >
              Refresh
            </Button>
            <div className="w-60">
              <Select
                aria-label="Reporting window"
                value={period}
                onChange={(event) => setPeriod(event.target.value)}
                options={REPORTING_WINDOW_OPTIONS.map((opt) => ({
                  value: opt.value,
                  label: opt.label,
                }))}
              />
            </div>
          </div>
        }
      />

      {errorMessage && (
        <Card className="border-red-200 bg-red-50/70">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-2.5 text-sm text-red-900">
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" aria-hidden="true" />
              <p>{errorMessage}</p>
            </div>
            <Button variant="outline" size="sm" onClick={loadAnalytics}>
              Retry
            </Button>
          </div>
        </Card>
      )}

      {/* Overview Metric Cards */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-semibold text-brand-muted">
            Platform Redistribution Overview
          </h2>
          {overviewPayload?.generatedAt && (
            <Badge variant="neutral" size="sm">
              Updated {formatDateTimeLabel(overviewPayload.generatedAt)}
            </Badge>
          )}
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
        <Card
          title="Donation & Handover Trends"
          subtitle={`Chronological breakdown (${selectedWindow.label}) excluding drafts`}
          headerAction={
            <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-sage/65 px-2.5 py-1 text-xs font-semibold text-brand-forest">
              <TrendingUp className="h-3.5 w-3.5" aria-hidden="true" />
              Live Trend
            </span>
          }
        >
          <AnalyticsLineChart data={series} />
        </Card>

        <Card
          title="Donation Status Distribution"
          subtitle="Live counts across completed, open, reserved, expired, and cancelled listings"
          headerAction={
            <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-sage/65 px-2.5 py-1 text-xs font-semibold text-brand-forest">
              <PieChart className="h-3.5 w-3.5" aria-hidden="true" />
              Status Mix
            </span>
          }
        >
          <AnalyticsDonutChart slices={statusSlices} centerCaption="All Donations" />
        </Card>
      </div>

      {/* Request & Governance Audit Snapshot */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card
          title="Allocation & Safety Summary"
          subtitle="Verified platform quantities and account governance counters"
        >
          <dl className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-2xl border border-brand-border bg-brand-cream/45 p-3.5">
              <dt className="text-xs font-medium text-brand-muted">
                Total Requested Units
              </dt>
              <dd className="mt-1 text-xl font-bold text-brand-forest tabular-nums">
                {overview.totalRequestedQuantity ?? 0}
              </dd>
            </div>
            <div className="rounded-2xl border border-brand-border bg-brand-cream/45 p-3.5">
              <dt className="text-xs font-medium text-brand-muted">
                Currently Reserved Units
              </dt>
              <dd className="mt-1 text-xl font-bold text-brand-forest tabular-nums">
                {overview.totalReservedQuantity ?? 0}
              </dd>
            </div>
            <div className="rounded-2xl border border-brand-border bg-brand-cream/45 p-3.5">
              <dt className="text-xs font-medium text-brand-muted">
                Suspended Accounts
              </dt>
              <dd className="mt-1 text-xl font-bold text-brand-forest tabular-nums">
                {overview.suspendedUsers ?? 0}
              </dd>
            </div>
            <div className="rounded-2xl border border-brand-border bg-brand-cream/45 p-3.5">
              <dt className="text-xs font-medium text-brand-muted">
                Expired / Cancelled Listings
              </dt>
              <dd className="mt-1 text-xl font-bold text-brand-forest tabular-nums">
                {(overview.expiredDonations ?? 0) + (overview.cancelledDonations ?? 0)}
              </dd>
            </div>
          </dl>
        </Card>

        <Card
          title="Recent Admin Audit Log"
          subtitle="Latest recorded moderation, user-status, and organization approval actions"
          headerAction={
            <Badge variant="neutral" size="sm" icon={<ShieldAlert className="h-3.5 w-3.5" />}>
              Immutable Trail
            </Badge>
          }
        >
          {auditLogs.length === 0 ? (
            <p className="text-xs text-brand-muted sm:text-sm">
              No administrative actions have been logged yet.
            </p>
          ) : (
            <ul className="space-y-2.5">
              {auditLogs.map((log) => {
                const actionMeta = getAuditActionMeta(log.actionType)
                return (
                  <li
                    key={log.id}
                    className="flex flex-col gap-1 rounded-2xl border border-brand-border bg-brand-cream/40 px-3.5 py-2.5 text-xs sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0 space-y-0.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge variant={actionMeta.tone} size="sm">
                          {actionMeta.label}
                        </Badge>
                        <span className="truncate font-semibold text-brand-text">
                          {log.targetSummary || log.targetType}
                        </span>
                      </div>
                      {log.reason && (
                        <p className="truncate text-brand-muted">{log.reason}</p>
                      )}
                    </div>
                    <span className="shrink-0 text-[11px] text-brand-muted">
                      {formatDateTimeLabel(log.createdAt)}
                    </span>
                  </li>
                )
              })}
            </ul>
          )}
        </Card>
      </div>
    </div>
  )
}
