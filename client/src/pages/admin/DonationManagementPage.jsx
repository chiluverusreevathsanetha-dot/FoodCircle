import { useCallback, useEffect, useState } from 'react'
import { useNavigate, useOutletContext } from 'react-router-dom'
import {
  AlertTriangle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Eye,
  Flag,
  MapPin,
  Package,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  Truck,
} from 'lucide-react'
import { AdminSummaryCard } from '../../components/admin'
import {
  Badge,
  Button,
  Card,
  EmptyState,
  Input,
  LoadingSpinner,
  Modal,
  PageHeading,
  Select,
  Textarea,
} from '../../components/common'
import {
  DONATION_CATEGORY_API_OPTIONS,
  DONATION_EXPIRY_FILTER_OPTIONS,
  DONATION_MODERATION_FILTER_OPTIONS,
  DONATION_STATUS_FILTER_OPTIONS,
  fetchAdminAnalyticsOverview,
  fetchAdminDonationHistory,
  fetchAdminDonations,
  formatApproxLocation,
  formatCategoryLabel,
  formatFoodTypeLabel,
  formatPickupWindow,
  formatTransportLabel,
  getDonationModerationMeta,
  getDonationStatusMeta,
  getPickupStatusMeta,
  getRequestStatusMeta,
  moderateAdminDonation,
} from '../../services'
import { formatDateTimeLabel } from '../../utils'

const PAGE_SIZE = 10

const CATEGORY_FILTER_OPTIONS = [
  { value: '', label: 'All Categories' },
  ...DONATION_CATEGORY_API_OPTIONS,
]

/**
 * FoodCircle Admin Donation Management page backed by /api/v1/admin/donations endpoints.
 */
export default function DonationManagementPage() {
  const navigate = useNavigate()
  const { headerSearch = '', setHeaderSearch } = useOutletContext() || {}

  const [donations, setDonations] = useState([])
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    limit: PAGE_SIZE,
    totalPages: 1,
    hasNextPage: false,
    hasPrevPage: false,
  })
  const [overview, setOverview] = useState(null)

  const [searchInput, setSearchInput] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [moderationFilter, setModerationFilter] = useState('')
  const [expiryFilter, setExpiryFilter] = useState('')
  const [currentPage, setCurrentPage] = useState(1)

  const [isLoading, setIsLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState('')

  const [viewingDonation, setViewingDonation] = useState(null)
  const [viewingHistory, setViewingHistory] = useState({ requests: [], pickups: [] })
  const [loadingDetails, setLoadingDetails] = useState(false)

  const [moderationModal, setModerationModal] = useState(null)
  const [moderationReason, setModerationReason] = useState('')
  const [moderationError, setModerationError] = useState('')
  const [moderationSubmitting, setModerationSubmitting] = useState(false)
  const [feedbackBanner, setFeedbackBanner] = useState(null)

  const effectiveSearch = (searchInput || headerSearch).trim()

  const loadDonations = useCallback(async () => {
    setIsLoading(true)
    setErrorMessage('')
    try {
      const [donationsRes, overviewRes] = await Promise.all([
        fetchAdminDonations({
          page: currentPage,
          limit: PAGE_SIZE,
          category: categoryFilter,
          status: statusFilter,
          moderationStatus: moderationFilter,
          expiry: expiryFilter,
          search: effectiveSearch,
        }),
        fetchAdminAnalyticsOverview(),
      ])

      setDonations(
        Array.isArray(donationsRes?.donations) ? donationsRes.donations : [],
      )
      setPagination(
        donationsRes?.pagination || {
          total: 0,
          page: currentPage,
          limit: PAGE_SIZE,
          totalPages: 1,
          hasNextPage: false,
          hasPrevPage: false,
        },
      )
      setOverview(overviewRes?.overview || null)
    } catch (error) {
      setErrorMessage(
        error?.message || 'Unable to load food donations from the server.',
      )
    } finally {
      setIsLoading(false)
    }
  }, [
    currentPage,
    categoryFilter,
    statusFilter,
    moderationFilter,
    expiryFilter,
    effectiveSearch,
  ])

  useEffect(() => {
    let active = true
    Promise.resolve().then(() => {
      if (active) loadDonations()
    })
    return () => {
      active = false
    }
  }, [loadDonations])

  const hasActiveFilters =
    Boolean(effectiveSearch) ||
    Boolean(categoryFilter) ||
    Boolean(statusFilter) ||
    Boolean(moderationFilter) ||
    Boolean(expiryFilter)

  const handleResetFilters = () => {
    setSearchInput('')
    setCategoryFilter('')
    setStatusFilter('')
    setModerationFilter('')
    setExpiryFilter('')
    setCurrentPage(1)
    setHeaderSearch?.('')
  }

  const handleViewDonation = async (row) => {
    setViewingDonation(row)
    setViewingHistory({ requests: [], pickups: [] })
    setLoadingDetails(true)
    try {
      const res = await fetchAdminDonationHistory(row.id)
      if (res?.donation) setViewingDonation(res.donation)
      setViewingHistory({
        requests: Array.isArray(res?.requests) ? res.requests : [],
        pickups: Array.isArray(res?.pickups) ? res.pickups : [],
      })
    } catch {
      // Keep list record visible if detail fetch fails
    } finally {
      setLoadingDetails(false)
    }
  }

  const openModerationDialog = (donation, nextStatus) => {
    setModerationModal({ donation, nextStatus })
    setModerationReason('')
    setModerationError('')
  }

  const handleSubmitModeration = async (event) => {
    event.preventDefault()
    if (!moderationModal) return

    const cleanReason = moderationReason.trim()
    if (!cleanReason) {
      setModerationError('A clear moderation reason is required.')
      return
    }

    setModerationSubmitting(true)
    setModerationError('')
    try {
      const { donation, nextStatus } = moderationModal
      const res = await moderateAdminDonation(donation.id, {
        moderationStatus: nextStatus,
        reason: cleanReason,
      })
      setModerationModal(null)
      setFeedbackBanner({
        title: `Donation moderation updated (${nextStatus})`,
        message:
          res?.message ||
          `${donation.foodName} moderation status set to ${nextStatus}.`,
      })
      await loadDonations()
    } catch (error) {
      setModerationError(
        error?.message || 'Unable to update donation moderation status.',
      )
    } finally {
      setModerationSubmitting(false)
    }
  }

  return (
    <div className="space-y-6 pb-10">
      <PageHeading
        eyebrow="Admin Workspace"
        title="Donation Management"
        subtitle="Monitor all food listings, inspect safety deadlines, and moderate flagged or unsafe posts."
        onBack={() => navigate('/admin/dashboard')}
        backLabel="Back to Admin Overview"
      />

      {/* Safety Policy Notice */}
      <div className="flex items-start gap-3 rounded-2xl border border-brand-primary/25 bg-brand-sage/45 px-4 py-3 text-xs text-brand-forest sm:text-sm">
        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-brand-primary" aria-hidden="true" />
        <p>
          <strong>Governance Boundaries:</strong> Admins can inspect listings and moderate visibility
          (Active / Flagged / Removed), while donor quantities, food safety deadlines, and transport
          settings remain strictly immutable.
        </p>
      </div>

      {/* Feedback Banner */}
      {feedbackBanner && (
        <div
          role="status"
          className="flex items-start justify-between gap-3 rounded-2xl border border-brand-primary/35 bg-brand-sage/70 px-4 py-3.5 text-sm text-brand-forest"
        >
          <div className="flex items-start gap-2.5">
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
            <div>
              <p className="font-bold">{feedbackBanner.title}</p>
              <p className="mt-0.5 text-xs opacity-90 sm:text-sm">
                {feedbackBanner.message}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setFeedbackBanner(null)}
            className="text-xs font-semibold underline hover:no-underline cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <AdminSummaryCard
          icon={Package}
          label="Total Donations"
          value={overview?.totalDonations ?? pagination.total ?? 0}
          note="All recorded posts"
          tint="bg-brand-cream border-brand-border"
        />
        <AdminSummaryCard
          icon={Clock}
          label="Open Listings"
          value={overview?.availableDonations ?? 0}
          note="Available / partial"
          tint="bg-brand-sage/55 border-brand-primary/20"
        />
        <AdminSummaryCard
          icon={CheckCircle2}
          label="Completed"
          value={overview?.completedDonations ?? 0}
          note="Handed over"
          tint="bg-white border-brand-border"
        />
        <AdminSummaryCard
          icon={ShieldAlert}
          label="Expired / Cancelled"
          value={(overview?.expiredDonations ?? 0) + (overview?.cancelledDonations ?? 0)}
          note={`${overview?.expiredDonations ?? 0} expired · ${overview?.cancelledDonations ?? 0} cancelled`}
          tint="bg-brand-yellow/45 border-brand-yellow"
        />
      </div>

      {/* Filters Card */}
      <Card
        title="Filter Food Donations"
        subtitle="Filter by food name, category, lifecycle status, moderation status, or safety window."
        headerAction={
          hasActiveFilters && (
            <Button
              variant="ghost"
              size="sm"
              leftIcon={<RotateCcw className="h-3.5 w-3.5" />}
              onClick={handleResetFilters}
            >
              Reset Filters
            </Button>
          )
        }
      >
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <Input
            label="Search Food Name"
            placeholder="Food title..."
            value={searchInput}
            onChange={(event) => {
              setSearchInput(event.target.value)
              setCurrentPage(1)
            }}
          />
          <Select
            label="Category"
            value={categoryFilter}
            onChange={(event) => {
              setCategoryFilter(event.target.value)
              setCurrentPage(1)
            }}
            options={CATEGORY_FILTER_OPTIONS}
          />
          <Select
            label="Lifecycle Status"
            value={statusFilter}
            onChange={(event) => {
              setStatusFilter(event.target.value)
              setCurrentPage(1)
            }}
            options={DONATION_STATUS_FILTER_OPTIONS}
          />
          <Select
            label="Moderation State"
            value={moderationFilter}
            onChange={(event) => {
              setModerationFilter(event.target.value)
              setCurrentPage(1)
            }}
            options={DONATION_MODERATION_FILTER_OPTIONS}
          />
          <Select
            label="Safety Deadline"
            value={expiryFilter}
            onChange={(event) => {
              setExpiryFilter(event.target.value)
              setCurrentPage(1)
            }}
            options={DONATION_EXPIRY_FILTER_OPTIONS}
          />
        </div>
      </Card>

      {errorMessage && (
        <Card className="border-red-200 bg-red-50/70">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-2.5 text-sm text-red-900">
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" aria-hidden="true" />
              <p>{errorMessage}</p>
            </div>
            <Button variant="outline" size="sm" onClick={loadDonations}>
              Retry
            </Button>
          </div>
        </Card>
      )}

      {/* Donations Table */}
      <Card
        title="Platform Donations"
        subtitle={`Showing ${donations.length} of ${pagination.total} donation${
          pagination.total === 1 ? '' : 's'
        }`}
        padding="none"
      >
        {isLoading ? (
          <div className="py-12">
            <LoadingSpinner label="Loading donations..." />
          </div>
        ) : donations.length === 0 ? (
          <div className="p-6">
            <EmptyState
              icon={<Package className="h-7 w-7 text-brand-primary" aria-hidden="true" />}
              title="No donations match your filters"
              description="Reset or adjust the filters to inspect other donation records."
              action={
                hasActiveFilters && (
                  <Button variant="secondary" size="sm" onClick={handleResetFilters}>
                    Reset Filters
                  </Button>
                )
              }
            />
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[1120px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-brand-border bg-brand-cream/75 text-xs font-semibold text-brand-muted">
                    <th className="px-4 py-3.5">Food Donation</th>
                    <th className="px-4 py-3.5">Donor</th>
                    <th className="px-4 py-3.5">Category</th>
                    <th className="px-4 py-3.5">Qty (Remaining / Total)</th>
                    <th className="px-4 py-3.5">Safety Deadline</th>
                    <th className="px-4 py-3.5">Lifecycle</th>
                    <th className="px-4 py-3.5">Moderation</th>
                    <th className="px-4 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-brand-border bg-white">
                  {donations.map((item) => {
                    const statusMeta = getDonationStatusMeta(item.status)
                    const modMeta = getDonationModerationMeta(item.moderationStatus)
                    const donorName =
                      item.donor?.organizationName ||
                      item.donor?.fullName ||
                      'Donor'

                    return (
                      <tr
                        key={item.id}
                        className="transition-colors hover:bg-brand-cream/40"
                      >
                        <td className="px-4 py-3.5">
                          <p className="font-semibold text-brand-text">
                            {item.foodName}
                          </p>
                          <p className="text-xs text-brand-muted">
                            {formatFoodTypeLabel(item.foodType)} ·{' '}
                            {formatApproxLocation(item.pickupAddress)}
                          </p>
                        </td>
                        <td className="px-4 py-3.5 text-xs font-medium text-brand-text sm:text-sm">
                          {donorName}
                        </td>
                        <td className="px-4 py-3.5">
                          <Badge variant="neutral" size="sm">
                            {formatCategoryLabel(item.category)}
                          </Badge>
                        </td>
                        <td className="px-4 py-3.5 whitespace-nowrap text-xs font-semibold text-brand-forest tabular-nums sm:text-sm">
                          {item.remainingQuantity} / {item.quantity} {item.unit}
                        </td>
                        <td className="px-4 py-3.5 whitespace-nowrap text-xs text-brand-muted sm:text-sm">
                          {formatDateTimeLabel(item.safetyDeadline)}
                        </td>
                        <td className="px-4 py-3.5">
                          <Badge variant={statusMeta.tone} size="sm" dot>
                            {statusMeta.label}
                          </Badge>
                        </td>
                        <td className="px-4 py-3.5">
                          <Badge variant={modMeta.tone} size="sm">
                            {modMeta.label}
                          </Badge>
                        </td>
                        <td className="px-4 py-3.5">
                          <div className="flex flex-wrap items-center justify-end gap-1.5">
                            <Button
                              variant="ghost"
                              size="sm"
                              aria-label={`View donation details for ${item.foodName}`}
                              leftIcon={<Eye className="h-3.5 w-3.5" />}
                              onClick={() => handleViewDonation(item)}
                            >
                              View
                            </Button>

                            {item.moderationStatus !== 'flagged' && (
                              <Button
                                variant="outline"
                                size="sm"
                                leftIcon={<Flag className="h-3.5 w-3.5 text-amber-600" />}
                                onClick={() => openModerationDialog(item, 'flagged')}
                              >
                                Flag
                              </Button>
                            )}

                            {item.moderationStatus !== 'removed' ? (
                              <Button
                                variant="danger"
                                size="sm"
                                leftIcon={<Trash2 className="h-3.5 w-3.5" />}
                                onClick={() => openModerationDialog(item, 'removed')}
                              >
                                Remove
                              </Button>
                            ) : null}

                            {item.moderationStatus !== 'active' && (
                              <Button
                                variant="secondary"
                                size="sm"
                                leftIcon={<ShieldCheck className="h-3.5 w-3.5" />}
                                onClick={() => openModerationDialog(item, 'active')}
                              >
                                Restore
                              </Button>
                            )}
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>

            {pagination.totalPages > 1 && (
              <div className="flex flex-col gap-3 border-t border-brand-border bg-brand-cream/40 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-xs text-brand-muted sm:text-sm">
                  Page <strong className="text-brand-text">{pagination.page}</strong> of{' '}
                  <strong className="text-brand-text">{pagination.totalPages}</strong> (
                  {pagination.total} donations)
                </p>

                <div className="flex items-center gap-1.5">
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={!pagination.hasPrevPage}
                    leftIcon={<ChevronLeft className="h-4 w-4" />}
                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  >
                    Previous
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={!pagination.hasNextPage}
                    rightIcon={<ChevronRight className="h-4 w-4" />}
                    onClick={() => setCurrentPage((p) => p + 1)}
                  >
                    Next
                  </Button>
                </div>
              </div>
            )}
          </>
        )}
      </Card>

      {/* Donation & History Modal */}
      <Modal
        isOpen={Boolean(viewingDonation)}
        onClose={() => setViewingDonation(null)}
        title={viewingDonation?.foodName || 'Donation Details'}
        description="Complete listing details, safety timeline, and linked requests/pickups."
        size="lg"
        footer={
          <>
            <Button variant="outline" onClick={() => setViewingDonation(null)}>
              Close
            </Button>
            {viewingDonation && viewingDonation.moderationStatus !== 'flagged' && (
              <Button
                variant="secondary"
                leftIcon={<Flag className="h-4 w-4" />}
                onClick={() => {
                  const target = viewingDonation
                  setViewingDonation(null)
                  openModerationDialog(target, 'flagged')
                }}
              >
                Flag Listing
              </Button>
            )}
            {viewingDonation && viewingDonation.moderationStatus !== 'removed' && (
              <Button
                variant="danger"
                leftIcon={<Trash2 className="h-4 w-4" />}
                onClick={() => {
                  const target = viewingDonation
                  setViewingDonation(null)
                  openModerationDialog(target, 'removed')
                }}
              >
                Remove Listing
              </Button>
            )}
          </>
        }
      >
        {viewingDonation && (
          <div className="space-y-4 text-xs sm:text-sm">
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-brand-border bg-brand-cream/65 p-4">
              <div>
                <p className="text-xs text-brand-muted">Donation ID</p>
                <p className="font-bold text-brand-forest break-all">
                  {viewingDonation.id}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Badge
                  variant={getDonationStatusMeta(viewingDonation.status).tone}
                  size="sm"
                  dot
                >
                  {getDonationStatusMeta(viewingDonation.status).label}
                </Badge>
                <Badge
                  variant={
                    getDonationModerationMeta(viewingDonation.moderationStatus).tone
                  }
                  size="sm"
                >
                  Mod: {getDonationModerationMeta(viewingDonation.moderationStatus).label}
                </Badge>
              </div>
            </div>

            {viewingDonation.moderationReason && (
              <div className="rounded-xl border border-amber-200 bg-brand-yellow/45 px-3.5 py-2.5 text-xs text-brand-forest">
                <strong>Moderation Reason:</strong> {viewingDonation.moderationReason}
              </div>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5 rounded-2xl border border-brand-border bg-white p-4">
                <p className="font-bold text-brand-forest">Food &amp; Quantities</p>
                <p className="text-brand-muted">
                  Category:{' '}
                  <strong className="text-brand-text">
                    {formatCategoryLabel(viewingDonation.category)}
                  </strong>{' '}
                  · {formatFoodTypeLabel(viewingDonation.foodType)}
                </p>
                <p className="text-brand-muted">
                  Quantity:{' '}
                  <strong className="text-brand-text">
                    {viewingDonation.remainingQuantity} remaining /{' '}
                    {viewingDonation.reservedQuantity} reserved /{' '}
                    {viewingDonation.quantity} total ({viewingDonation.unit})
                  </strong>
                </p>
                {viewingDonation.description && (
                  <p className="pt-1 text-brand-muted">{viewingDonation.description}</p>
                )}
              </div>

              <div className="space-y-1.5 rounded-2xl border border-brand-border bg-white p-4">
                <p className="font-bold text-brand-forest">Schedule &amp; Donor</p>
                <p className="text-brand-muted">
                  Donor:{' '}
                  <strong className="text-brand-text">
                    {viewingDonation.donor?.organizationName ||
                      viewingDonation.donor?.fullName ||
                      'Donor'}
                  </strong>
                </p>
                <p className="flex items-center gap-1.5 text-brand-muted">
                  <Clock className="h-3.5 w-3.5 shrink-0 text-brand-primary" aria-hidden="true" />
                  <span>
                    Safety Deadline:{' '}
                    <strong className="text-brand-text">
                      {formatDateTimeLabel(viewingDonation.safetyDeadline)}
                    </strong>
                  </span>
                </p>
                <p className="text-brand-muted">
                  Pickup Window:{' '}
                  <strong className="text-brand-text">
                    {formatPickupWindow(
                      viewingDonation.pickupStartTime,
                      viewingDonation.pickupEndTime,
                    )}
                  </strong>
                </p>
                <p className="flex items-center gap-1.5 text-brand-muted">
                  <Truck className="h-3.5 w-3.5 shrink-0 text-brand-primary" aria-hidden="true" />
                  <span>
                    Transport (Donor setting):{' '}
                    <strong className="text-brand-text">
                      {formatTransportLabel(viewingDonation.transportationPreference)}
                    </strong>
                  </span>
                </p>
                <p className="flex items-center gap-1.5 text-brand-muted">
                  <MapPin className="h-3.5 w-3.5 shrink-0 text-brand-primary" aria-hidden="true" />
                  <span>{formatApproxLocation(viewingDonation.pickupAddress)}</span>
                </p>
              </div>
            </div>

            {loadingDetails ? (
              <LoadingSpinner label="Loading linked requests and pickup history..." />
            ) : (
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2 rounded-2xl border border-brand-border bg-brand-cream/40 p-4">
                  <p className="font-bold text-brand-forest">
                    Requests ({viewingHistory.requests.length})
                  </p>
                  {viewingHistory.requests.length === 0 ? (
                    <p className="text-xs text-brand-muted">No requests yet.</p>
                  ) : (
                    <ul className="space-y-2">
                      {viewingHistory.requests.map((req) => (
                        <li
                          key={req.id}
                          className="flex items-center justify-between gap-2 rounded-xl border border-brand-border bg-white px-3 py-2 text-xs"
                        >
                          <div>
                            <p className="font-semibold text-brand-text">
                              {req.receiver?.organizationName ||
                                req.receiver?.fullName ||
                                'Receiver'}
                            </p>
                            <p className="text-brand-muted">
                              Req: {req.requestedQuantity} · Appr: {req.approvedQuantity}
                            </p>
                          </div>
                          <Badge variant={getRequestStatusMeta(req.status).tone} size="sm">
                            {getRequestStatusMeta(req.status).label}
                          </Badge>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <div className="space-y-2 rounded-2xl border border-brand-border bg-brand-cream/40 p-4">
                  <p className="font-bold text-brand-forest">
                    Pickups ({viewingHistory.pickups.length})
                  </p>
                  {viewingHistory.pickups.length === 0 ? (
                    <p className="text-xs text-brand-muted">No pickup events yet.</p>
                  ) : (
                    <ul className="space-y-2">
                      {viewingHistory.pickups.map((pickup) => (
                        <li
                          key={pickup.id}
                          className="flex items-center justify-between gap-2 rounded-xl border border-brand-border bg-white px-3 py-2 text-xs"
                        >
                          <div>
                            <p className="font-semibold text-brand-text">
                              {pickup.receiver?.organizationName || 'Pickup Event'}
                            </p>
                            <p className="text-brand-muted">
                              {formatDateTimeLabel(pickup.scheduledPickupTime)}
                            </p>
                          </div>
                          <Badge variant={getPickupStatusMeta(pickup.status).tone} size="sm">
                            {getPickupStatusMeta(pickup.status).label}
                          </Badge>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            )}
          </div>
        )}
      </Modal>

      {/* Moderation Reason Modal */}
      <Modal
        isOpen={Boolean(moderationModal)}
        onClose={() => {
          if (!moderationSubmitting) setModerationModal(null)
        }}
        title={
          moderationModal?.nextStatus === 'removed'
            ? 'Remove Food Listing'
            : moderationModal?.nextStatus === 'flagged'
              ? 'Flag Donation for Review'
              : 'Restore Donation Visibility'
        }
        description="Moderation affects visibility & audit records without altering donor quantities or safety deadlines."
        size="sm"
        footer={
          <>
            <Button
              variant="outline"
              disabled={moderationSubmitting}
              onClick={() => setModerationModal(null)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              form="admin-donation-moderation-form"
              isLoading={moderationSubmitting}
              variant={moderationModal?.nextStatus === 'removed' ? 'danger' : 'primary'}
            >
              Confirm Moderation
            </Button>
          </>
        }
      >
        <form
          id="admin-donation-moderation-form"
          onSubmit={handleSubmitModeration}
          noValidate
          className="space-y-4"
        >
          <div className="rounded-2xl border border-brand-border bg-brand-cream/60 p-3 text-xs">
            <p className="font-bold text-brand-text">
              {moderationModal?.donation?.foodName}
            </p>
            <p className="text-brand-muted">
              Target state: <strong>{moderationModal?.nextStatus}</strong>
            </p>
          </div>

          <Textarea
            label="Moderation Reason (Required)"
            required
            rows={3}
            placeholder="Record policy or food-safety inspection notes..."
            value={moderationReason}
            onChange={(event) => {
              setModerationReason(event.target.value)
              if (moderationError) setModerationError('')
            }}
            error={moderationError}
          />
        </form>
      </Modal>
    </div>
  )
}
