import { useCallback, useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  AlertTriangle,
  BarChart3,
  Building2,
  CheckCircle2,
  ClipboardList,
  HandHeart,
  Package,
  RefreshCw,
  ShieldAlert,
  Truck,
  UserCheck,
  Users,
} from 'lucide-react'
import {
  AdminOverviewSectionCard,
  AdminSummaryCard,
} from '../../components/admin'
import { Badge, Button, Card, EmptyState, LoadingSpinner } from '../../components/common'
import {
  fetchAdminAnalyticsOverview,
  fetchAdminDonations,
  fetchAdminRequests,
  fetchAdminUsers,
  formatApproxLocation,
  getDonationStatusMeta,
  getRequestStatusMeta,
  getUserAccountStatusMeta,
} from '../../services'
import { formatDateTimeLabel } from '../../utils'

/**
 * Main FoodCircle Admin Dashboard overview page powered by live MongoDB analytics & records.
 */
export default function AdminDashboardPage() {
  const navigate = useNavigate()

  const [analytics, setAnalytics] = useState(null)
  const [recentUsers, setRecentUsers] = useState([])
  const [recentDonations, setRecentDonations] = useState([])
  const [recentRequests, setRecentRequests] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState('')

  const loadDashboard = useCallback(async () => {
    setIsLoading(true)
    setErrorMessage('')
    try {
      const [overviewRes, usersRes, donationsRes, requestsRes] = await Promise.all([
        fetchAdminAnalyticsOverview(),
        fetchAdminUsers({ page: 1, limit: 4 }),
        fetchAdminDonations({ page: 1, limit: 4 }),
        fetchAdminRequests({ page: 1, limit: 4 }),
      ])

      setAnalytics(overviewRes)
      setRecentUsers(Array.isArray(usersRes?.users) ? usersRes.users : [])
      setRecentDonations(
        Array.isArray(donationsRes?.donations) ? donationsRes.donations : [],
      )
      setRecentRequests(
        Array.isArray(requestsRes?.requests) ? requestsRes.requests : [],
      )
    } catch (error) {
      setErrorMessage(
        error?.message || 'Unable to load platform overview metrics right now.',
      )
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    let active = true
    Promise.resolve().then(() => {
      if (active) loadDashboard()
    })
    return () => {
      active = false
    }
  }, [loadDashboard])

  const overview = useMemo(() => analytics?.overview || {}, [analytics])
  const breakdown = useMemo(
    () => analytics?.donationStatusBreakdown || {},
    [analytics],
  )

  const summaryCards = useMemo(
    () => [
      {
        id: 'total-users',
        label: 'Total Users',
        value: overview.totalRegisteredUsers ?? 0,
        note: `${overview.suspendedUsers ?? 0} suspended`,
        icon: Users,
        tint: 'bg-brand-cream border-brand-border',
      },
      {
        id: 'active-donors',
        label: 'Active Donors',
        value: overview.activeDonors ?? 0,
        note: 'Verified & active',
        icon: HandHeart,
        tint: 'bg-white border-brand-border',
      },
      {
        id: 'active-receivers',
        label: 'Approved Receivers',
        value: overview.activeReceiverOrganizations ?? 0,
        note: `${overview.pendingOrganizationApprovals ?? 0} pending approval`,
        icon: Building2,
        tint: 'bg-brand-sage/55 border-brand-primary/20',
      },
      {
        id: 'total-donations',
        label: 'Total Donations',
        value: overview.totalDonations ?? 0,
        note: `${overview.availableDonations ?? 0} open · ${breakdown.reserved ?? 0} reserved`,
        icon: Package,
        tint: 'bg-white border-brand-border',
      },
      {
        id: 'total-requests',
        label: 'Food Requests',
        value: overview.totalRequests ?? 0,
        note: `${overview.totalApprovedQuantity ?? 0} approved qty`,
        icon: ClipboardList,
        tint: 'bg-brand-yellow/40 border-brand-yellow',
      },
      {
        id: 'completed-handovers',
        label: 'Completed Handovers',
        value: overview.completedHandovers ?? 0,
        note: `${overview.completedDonations ?? 0} completed · ${overview.expiredDonations ?? 0} expired`,
        icon: CheckCircle2,
        tint: 'bg-brand-cream border-brand-border',
      },
    ],
    [overview, breakdown],
  )

  const activityBreakdown = useMemo(() => {
    const total = Number(overview.totalDonations || 0)
    const pct = (count) => (total > 0 ? Math.round((count / total) * 100) : 0)

    const availableCount =
      Number(breakdown.available || 0) + Number(breakdown.partially_reserved || 0)
    const reservedCount = Number(breakdown.reserved || 0)
    const completedCount = Number(breakdown.completed || 0)
    const closedCount =
      Number(breakdown.expired || 0) + Number(breakdown.cancelled || 0)

    return [
      {
        id: 'completed',
        label: 'Completed Handovers',
        count: completedCount,
        percentage: pct(completedCount),
        barColor: 'bg-brand-primary',
        countLabel: `${completedCount} of ${total} donations`,
      },
      {
        id: 'available',
        label: 'Available & Partially Reserved',
        count: availableCount,
        percentage: pct(availableCount),
        barColor: 'bg-brand-secondary',
        countLabel: `${availableCount} active open listings`,
      },
      {
        id: 'reserved',
        label: 'Fully Reserved (Awaiting Pickup)',
        count: reservedCount,
        percentage: pct(reservedCount),
        barColor: 'bg-brand-forest',
        countLabel: `${reservedCount} matched & allocated`,
      },
      {
        id: 'closed',
        label: 'Expired or Cancelled',
        count: closedCount,
        percentage: pct(closedCount),
        barColor: 'bg-amber-500',
        countLabel: `${breakdown.expired || 0} expired · ${breakdown.cancelled || 0} cancelled`,
      },
    ]
  }, [overview.totalDonations, breakdown])

  if (isLoading && !analytics) {
    return (
      <div className="py-16">
        <LoadingSpinner label="Loading live FoodCircle administration metrics..." />
      </div>
    )
  }

  return (
    <div className="space-y-8 pb-8">
      {/* Welcome Banner */}
      <section className="relative overflow-hidden rounded-2xl border border-brand-border bg-brand-cream p-6 shadow-xs sm:p-8">
        <div className="relative flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl space-y-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="primary" dot>
                Administration Console
              </Badge>
              {analytics?.generatedAt && (
                <Badge variant="neutral" size="sm">
                  Synced {formatDateTimeLabel(analytics.generatedAt)}
                </Badge>
              )}
            </div>

            <h2 className="font-display-hand text-3xl font-bold text-brand-forest sm:text-4xl">
              Welcome to FoodCircle Administration
            </h2>

            <p className="text-sm leading-6 text-brand-muted sm:text-base">
              Monitor live food rescue activities, review receiver organizations, and oversee
              platform safety boundaries.
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5 shrink-0">
            <Button
              variant="outline"
              size="md"
              isLoading={isLoading}
              leftIcon={<RefreshCw className="h-4 w-4" />}
              onClick={loadDashboard}
            >
              Refresh
            </Button>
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

      {errorMessage && (
        <Card className="border-red-200 bg-red-50/70">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-2.5 text-sm text-red-900">
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" aria-hidden="true" />
              <div>
                <p className="font-bold">Could not load overview metrics</p>
                <p className="text-xs sm:text-sm">{errorMessage}</p>
              </div>
            </div>
            <Button variant="outline" size="sm" onClick={loadDashboard}>
              Retry
            </Button>
          </div>
        </Card>
      )}

      {Number(overview.pendingOrganizationApprovals || 0) > 0 && (
        <div className="flex flex-col gap-3 rounded-2xl border border-amber-200 bg-brand-yellow/45 px-4 py-3 text-xs text-brand-forest sm:flex-row sm:items-center sm:justify-between sm:text-sm">
          <div className="flex items-start gap-2.5">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
            <p>
              <strong>{overview.pendingOrganizationApprovals} receiver organization(s)</strong> are
              awaiting administrator review before they can request food donations.
            </p>
          </div>
          <Button
            variant="secondary"
            size="sm"
            className="shrink-0"
            onClick={() => navigate('/admin/organizations?approvalStatus=pending')}
          >
            Review Pending Orgs
          </Button>
        </div>
      )}

      {/* Six Summary Cards */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-semibold text-brand-muted">
            Live Platform Overview
          </h3>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-sage/65 px-3 py-1 text-xs font-semibold text-brand-forest">
            Database Totals
          </span>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {summaryCards.map((card) => (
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
          subtitle="Latest accounts created across donor, receiver, and admin roles"
          actionLabel="User Management"
          onAction={() => navigate('/admin/users')}
        >
          {recentUsers.length === 0 ? (
            <EmptyState
              title="No registered users yet"
              description="New accounts will appear here as donors and receiver organizations register."
            />
          ) : (
            <div className="space-y-3">
              {recentUsers.map((entry) => {
                const statusMeta = getUserAccountStatusMeta(entry.accountStatus)
                return (
                  <div
                    key={entry.id}
                    className="flex flex-col gap-2 rounded-2xl border border-brand-border bg-brand-cream/45 p-3.5 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0 space-y-1">
                      <div className="flex items-center gap-2">
                        <UserCheck className="h-4 w-4 shrink-0 text-brand-primary" aria-hidden="true" />
                        <p className="truncate text-sm font-bold text-brand-text">
                          {entry.fullName}
                        </p>
                      </div>
                      <p className="flex flex-wrap items-center gap-2 text-xs text-brand-muted">
                        <span className="capitalize">{entry.role}</span>
                        {entry.organizationName && (
                          <>
                            <span>·</span>
                            <span className="truncate">{entry.organizationName}</span>
                          </>
                        )}
                      </p>
                    </div>

                    <div className="flex items-center justify-between gap-2 sm:flex-col sm:items-end">
                      <Badge variant={statusMeta.tone} size="sm">
                        {statusMeta.label}
                      </Badge>
                      <span className="text-[11px] text-brand-muted">
                        {formatDateTimeLabel(entry.createdAt)}
                      </span>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </AdminOverviewSectionCard>

        <AdminOverviewSectionCard
          title="Recent Food Donations"
          subtitle="Latest surplus listings created across the FoodCircle network"
          actionLabel="Donation Management"
          onAction={() => navigate('/admin/donations')}
        >
          {recentDonations.length === 0 ? (
            <EmptyState
              title="No food donations yet"
              description="Submitted surplus listings will appear here for safety and moderation oversight."
            />
          ) : (
            <div className="space-y-3">
              {recentDonations.map((donation) => {
                const statusMeta = getDonationStatusMeta(donation.status)
                const donorDisplay =
                  donation.donor?.organizationName ||
                  donation.donor?.fullName ||
                  'Verified Donor'
                return (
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
                        {donorDisplay} · {donation.remainingQuantity}/{donation.quantity}{' '}
                        {donation.unit} · {formatApproxLocation(donation.pickupAddress)}
                      </p>
                    </div>

                    <Badge
                      variant={statusMeta.tone}
                      size="sm"
                      className="shrink-0 self-start sm:self-center"
                    >
                      {statusMeta.label}
                    </Badge>
                  </div>
                )
              })}
            </div>
          )}
        </AdminOverviewSectionCard>
      </div>

      {/* Overview Sections Row 2: Recent Requests & Donation Activity Overview */}
      <div className="grid gap-6 lg:grid-cols-2">
        <AdminOverviewSectionCard
          title="Recent Requests"
          subtitle="Latest receiver food requests monitored read-only"
          actionLabel="Request Management"
          onAction={() => navigate('/admin/requests')}
        >
          {recentRequests.length === 0 ? (
            <EmptyState
              title="No food requests yet"
              description="Receiver requests and donor allocation decisions will appear here."
            />
          ) : (
            <div className="space-y-3">
              {recentRequests.map((req) => {
                const reqMeta = getRequestStatusMeta(req.status)
                const orgName =
                  req.receiver?.organizationName ||
                  req.receiver?.fullName ||
                  'Receiver Organization'
                const unit = req.donation?.unit || 'units'
                return (
                  <div
                    key={req.id}
                    className="flex flex-col gap-2 rounded-2xl border border-brand-border bg-brand-cream/45 p-3.5 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0 space-y-1">
                      <div className="flex items-center gap-2">
                        <ClipboardList className="h-4 w-4 shrink-0 text-brand-primary" aria-hidden="true" />
                        <p className="truncate text-sm font-bold text-brand-text">
                          {orgName}
                        </p>
                      </div>
                      <p className="text-xs text-brand-muted">
                        {req.donation?.foodName || 'Donation'} · Requested{' '}
                        {req.requestedQuantity} {unit}
                        {req.approvedQuantity > 0
                          ? ` (${req.approvedQuantity} approved)`
                          : ''}
                      </p>
                    </div>

                    <Badge
                      variant={reqMeta.tone}
                      size="sm"
                      className="shrink-0 self-start sm:self-center"
                    >
                      {reqMeta.label}
                    </Badge>
                  </div>
                )
              })}
            </div>
          )}
        </AdminOverviewSectionCard>

        <AdminOverviewSectionCard
          title="Donation Activity Overview"
          subtitle="Real outcome distribution across all recorded donations"
          actionLabel="Reports & Analytics"
          onAction={() => navigate('/admin/analytics')}
        >
          <div className="space-y-4">
            {activityBreakdown.map((item) => (
              <div
                key={item.id}
                className="space-y-1.5 rounded-2xl border border-brand-border bg-white p-3.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
                  <span className="font-semibold text-brand-text">{item.label}</span>
                  <span className="font-bold text-brand-forest tabular-nums">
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
