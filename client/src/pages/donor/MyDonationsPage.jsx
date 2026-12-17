import { useCallback, useEffect, useMemo, useState } from 'react'
import { useNavigate, useOutletContext } from 'react-router-dom'
import {
  AlertCircle,
  BookmarkCheck,
  Calendar,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Eye,
  Inbox,
  MapPin,
  Package,
  Pencil,
  PlusCircle,
  Search,
  XCircle,
} from 'lucide-react'
import {
  Badge,
  Button,
  Card,
  EmptyState,
  Input,
  LoadingSpinner,
  PageHeading,
  Select,
} from '../../components/common'
import {
  CancelDonationModal,
  DonationDetailsModal,
  EditDonationModal,
} from '../../components/donor'
import {
  cancelDonation,
  DONATION_CATEGORY_API_OPTIONS,
  DONATION_STATUS_FILTER_OPTIONS,
  fetchDonationById,
  fetchDonorDonations,
  formatCategoryLabel,
  formatPickupWindow,
  formatUnitLabel,
  getDonationStatusMeta,
  getDonationThumbnail,
  updateDonation,
} from '../../services'

const PAGE_LIMIT = 9

function formatCreatedDate(iso) {
  if (!iso) return 'Unknown'
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return iso
  return date.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

/**
 * FoodCircle My Donations page connected to GET/PATCH /api/v1/donations endpoints.
 */
export default function MyDonationsPage() {
  const navigate = useNavigate()
  const { headerSearch = '', setHeaderSearch } = useOutletContext() || {}

  const [donations, setDonations] = useState([])
  const [summary, setSummary] = useState({
    total: 0,
    draft: 0,
    available: 0,
    partially_reserved: 0,
    reserved: 0,
    completed: 0,
    expired: 0,
    cancelled: 0,
  })
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    limit: PAGE_LIMIT,
    totalPages: 1,
    hasNextPage: false,
    hasPrevPage: false,
  })

  const [searchQuery, setSearchQuery] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [sortOrder, setSortOrder] = useState('newest')
  const [page, setPage] = useState(1)

  const [isLoading, setIsLoading] = useState(true)
  const [listError, setListError] = useState('')
  const [actionNotice, setActionNotice] = useState('')

  const [detailsModal, setDetailsModal] = useState({
    open: false,
    donation: null,
    loading: false,
    error: '',
    targetId: null,
  })
  const [editModal, setEditModal] = useState({
    open: false,
    donation: null,
    loading: false,
    saving: false,
    error: '',
  })
  const [cancelModal, setCancelModal] = useState({
    open: false,
    donation: null,
    submitting: false,
    error: '',
  })

  const effectiveSearch = (searchQuery.trim() || headerSearch.trim())

  const loadDonations = useCallback(async () => {
    setIsLoading(true)
    setListError('')
    try {
      const response = await fetchDonorDonations({
        page,
        limit: PAGE_LIMIT,
        status: statusFilter,
        category: categoryFilter,
        search: effectiveSearch,
        sort: sortOrder,
      })

      setDonations(Array.isArray(response?.donations) ? response.donations : [])
      setSummary(
        response?.summary || {
          total: response?.pagination?.total || 0,
          draft: 0,
          available: 0,
          partially_reserved: 0,
          reserved: 0,
          completed: 0,
          expired: 0,
          cancelled: 0,
        },
      )
      setPagination(
        response?.pagination || {
          total: 0,
          page,
          limit: PAGE_LIMIT,
          totalPages: 1,
          hasNextPage: false,
          hasPrevPage: false,
        },
      )
    } catch (error) {
      setListError(
        error?.message || 'Unable to load your food donations right now.',
      )
    } finally {
      setIsLoading(false)
    }
  }, [page, statusFilter, categoryFilter, effectiveSearch, sortOrder])

  useEffect(() => {
    const timer = window.setTimeout(() => {
      loadDonations()
    }, 180)
    return () => window.clearTimeout(timer)
  }, [loadDonations])

  const summaryCards = useMemo(() => {
    const activeCount =
      (summary.available || 0) + (summary.partially_reserved || 0)
    return [
      {
        id: 'total',
        label: 'Total Donations',
        value: summary.total || 0,
        icon: Package,
        tint: 'bg-brand-cream border-brand-border',
      },
      {
        id: 'active',
        label: 'Active & Open',
        value: activeCount,
        icon: Clock,
        tint: 'bg-brand-sage/60 border-brand-primary/20',
      },
      {
        id: 'reserved',
        label: 'Fully Reserved',
        value: summary.reserved || 0,
        icon: BookmarkCheck,
        tint: 'bg-brand-yellow/45 border-brand-forest/15',
      },
      {
        id: 'completed',
        label: 'Completed Donations',
        value: summary.completed || 0,
        icon: CheckCircle2,
        tint: 'bg-white border-brand-border',
      },
    ]
  }, [summary])

  const hasActiveFilters =
    Boolean(effectiveSearch) || Boolean(categoryFilter) || Boolean(statusFilter)

  const handleResetFilters = () => {
    setSearchQuery('')
    setHeaderSearch?.('')
    setCategoryFilter('')
    setStatusFilter('')
    setSortOrder('newest')
    setPage(1)
  }

  const openDetails = async (item) => {
    setDetailsModal({
      open: true,
      donation: item,
      loading: true,
      error: '',
      targetId: item.id,
    })
    try {
      const response = await fetchDonationById(item.id)
      setDetailsModal({
        open: true,
        donation: response.donation,
        loading: false,
        error: '',
        targetId: item.id,
      })
    } catch (error) {
      setDetailsModal((prev) => ({
        ...prev,
        loading: false,
        error: error?.message || 'Unable to load latest donation details.',
      }))
    }
  }

  const openEdit = async (item) => {
    setEditModal({
      open: true,
      donation: item,
      loading: true,
      saving: false,
      error: '',
    })
    try {
      const response = await fetchDonationById(item.id)
      setEditModal({
        open: true,
        donation: response.donation,
        loading: false,
        saving: false,
        error: '',
      })
    } catch (error) {
      setEditModal((prev) => ({
        ...prev,
        loading: false,
        error: error?.message || 'Unable to fetch fresh donation details.',
      }))
    }
  }

  const handleSaveEdit = async (donationId, payload) => {
    setEditModal((prev) => ({ ...prev, saving: true, error: '' }))
    try {
      const response = await updateDonation(donationId, payload)
      setEditModal({
        open: false,
        donation: null,
        loading: false,
        saving: false,
        error: '',
      })
      setActionNotice(
        response?.message ||
          `Updated "${response?.donation?.foodName || 'donation'}" successfully.`,
      )
      await loadDonations()
    } catch (error) {
      setEditModal((prev) => ({
        ...prev,
        saving: false,
        error: error?.message || 'Unable to save donation changes.',
      }))
    }
  }

  const handleConfirmCancel = async (target, reason) => {
    setCancelModal((prev) => ({ ...prev, submitting: true, error: '' }))
    try {
      const response = await cancelDonation(target.id, reason)
      setCancelModal({
        open: false,
        donation: null,
        submitting: false,
        error: '',
      })
      setActionNotice(
        response?.message ||
          `"${target.foodName}" has been cancelled.`,
      )
      await loadDonations()
    } catch (error) {
      setCancelModal((prev) => ({
        ...prev,
        submitting: false,
        error: error?.message || 'Unable to cancel this donation.',
      }))
    }
  }

  return (
    <div className="space-y-6 pb-10">
      <PageHeading
        eyebrow="Donor Management"
        title="My Donations"
        subtitle="Keep track of the food you've shared with your community."
        onBack={() => navigate('/donor/dashboard')}
        backLabel="Back to Overview"
        actions={
          <Button
            variant="primary"
            leftIcon={<PlusCircle className="h-4 w-4" />}
            onClick={() => navigate('/donor/donate')}
          >
            Create Donation
          </Button>
        }
      />

      {actionNotice && (
        <div
          role="status"
          className="flex items-center justify-between gap-3 rounded-2xl border border-brand-primary/25 bg-brand-sage/65 px-4 py-3 text-xs font-medium text-brand-forest sm:text-sm"
        >
          <span>{actionNotice}</span>
          <button
            type="button"
            onClick={() => setActionNotice('')}
            className="text-xs font-bold underline hover:no-underline cursor-pointer shrink-0"
          >
            Dismiss
          </button>
        </div>
      )}

      {listError && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
        >
          <span className="inline-flex items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0 text-red-600" aria-hidden="true" />
            <span>{listError}</span>
          </span>
          <Button variant="outline" size="sm" onClick={loadDonations}>
            Retry
          </Button>
        </div>
      )}

      {/* Summary Cards */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-semibold text-brand-muted">
            Donation Summary
          </h2>
          {(summary.expired > 0 || summary.cancelled > 0) && (
            <span className="text-xs text-brand-muted">
              {summary.expired} expired · {summary.cancelled} cancelled
            </span>
          )}
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {summaryCards.map((card) => {
            const Icon = card.icon
            return (
              <Card
                key={card.id}
                padding="none"
                hoverable
                className={`p-5 ${card.tint}`}
              >
                <div className="flex items-center gap-2 text-sm font-medium text-brand-text">
                  <Icon className="h-4 w-4 text-brand-muted shrink-0" aria-hidden="true" />
                  <span>{card.label}</span>
                </div>
                <p className="mt-3 text-3xl font-bold tracking-tight text-brand-forest tabular-nums">
                  {card.value}
                </p>
              </Card>
            )
          })}
        </div>
      </section>

      {/* Search, Filters & Sort */}
      <Card padding="sm" className="bg-brand-cream/40">
        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <Input
              aria-label="Search by food name"
              placeholder="Search donations by food name..."
              value={searchQuery}
              onChange={(event) => {
                setSearchQuery(event.target.value)
                setPage(1)
              }}
              leftIcon={<Search className="h-4 w-4" aria-hidden="true" />}
            />
          </div>

          <div className="lg:col-span-3">
            <Select
              aria-label="Filter by category"
              value={categoryFilter}
              onChange={(event) => {
                setCategoryFilter(event.target.value)
                setPage(1)
              }}
              options={[
                { value: '', label: 'All Categories' },
                ...DONATION_CATEGORY_API_OPTIONS,
              ]}
            />
          </div>

          <div className="lg:col-span-2">
            <Select
              aria-label="Filter by donation status"
              value={statusFilter}
              onChange={(event) => {
                setStatusFilter(event.target.value)
                setPage(1)
              }}
              options={DONATION_STATUS_FILTER_OPTIONS}
            />
          </div>

          <div className="lg:col-span-2">
            <Select
              aria-label="Sort donations"
              value={sortOrder}
              onChange={(event) => {
                setSortOrder(event.target.value)
                setPage(1)
              }}
              options={[
                { value: 'newest', label: 'Sort: Newest' },
                { value: 'oldest', label: 'Sort: Oldest' },
              ]}
            />
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-brand-muted">
          <span>
            Showing <strong>{donations.length}</strong> of{' '}
            <strong>{pagination.total}</strong> matching donations
          </span>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={handleResetFilters}
              className="font-semibold text-brand-primary hover:underline cursor-pointer"
            >
              Clear filters
            </button>
          )}
        </div>
      </Card>

      {/* Donations Grid */}
      {isLoading ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-brand-border bg-white py-16 gap-3">
          <LoadingSpinner size="lg" label="Loading your donations..." />
          <p className="text-sm text-brand-muted">
            Retrieving your donation listings from FoodCircle...
          </p>
        </div>
      ) : donations.length === 0 ? (
        hasActiveFilters ? (
          <EmptyState
            icon={<Package className="h-7 w-7 text-brand-primary" aria-hidden="true" />}
            title="No donations match your filters"
            description="Try clearing your search or selecting a different category or donation status."
            action={
              <Button variant="secondary" size="sm" onClick={handleResetFilters}>
                Reset Filters
              </Button>
            }
          />
        ) : (
          <EmptyState
            icon={<Package className="h-7 w-7 text-brand-primary" aria-hidden="true" />}
            title="You haven't created any donations yet"
            description="Publish a free surplus food donation or save a draft to begin sharing with verified community organizations."
            action={
              <Button
                variant="primary"
                size="sm"
                leftIcon={<PlusCircle className="h-4 w-4" />}
                onClick={() => navigate('/donor/donate')}
              >
                Create First Donation
              </Button>
            }
          />
        )
      ) : (
        <>
          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {donations.map((item) => {
              const meta = getDonationStatusMeta(item.status)
              const capacityPercent =
                item.quantity > 0
                  ? Math.min(
                      100,
                      Math.round((item.remainingQuantity / item.quantity) * 100),
                    )
                  : 0
              const unitLabel = formatUnitLabel(item.unit)

              return (
                <Card
                  key={item.id}
                  padding="none"
                  hoverable
                  className="group flex flex-col overflow-hidden bg-white"
                >
                  <div className="relative overflow-hidden">
                    <img
                      src={getDonationThumbnail(item)}
                      alt={item.foodName}
                      loading="lazy"
                      decoding="async"
                      className="aspect-16/10 w-full object-cover"
                    />
                    <span className="absolute left-3 top-3 rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-semibold text-brand-forest shadow-xs">
                      {formatCategoryLabel(item.category)}
                    </span>
                    <div className="absolute right-3 top-3">
                      <Badge
                        variant={meta.badgeVariant}
                        size="sm"
                        dot
                        className="shadow-xs"
                      >
                        {meta.label}
                      </Badge>
                    </div>
                  </div>

                  <div className="flex flex-1 flex-col justify-between p-5 space-y-4">
                    <div className="space-y-3">
                      <h3 className="text-base font-bold leading-snug text-brand-text">
                        {item.foodName}
                      </h3>

                      {/* Quantity Progress */}
                      <div className="rounded-xl border border-brand-border bg-brand-cream/65 p-3 space-y-1.5">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-semibold text-brand-text">
                            Remaining Quantity
                          </span>
                          <span className="font-bold text-brand-forest">
                            {item.remainingQuantity} / {item.quantity} {unitLabel}
                          </span>
                        </div>
                        <div className="h-1.5 w-full overflow-hidden rounded-full bg-brand-border">
                          <div
                            className="h-full rounded-full bg-brand-primary transition-[width] duration-300"
                            style={{ width: `${capacityPercent}%` }}
                          />
                        </div>
                      </div>

                      <ul className="space-y-1.5 text-xs text-brand-muted">
                        <li className="flex items-center gap-2">
                          <MapPin className="h-3.5 w-3.5 shrink-0 text-brand-primary" aria-hidden="true" />
                          <span className="truncate">
                            {item.pickupAddress || item.approximateLocation}
                          </span>
                        </li>
                        <li className="flex items-center gap-2">
                          <Clock className="h-3.5 w-3.5 shrink-0 text-brand-primary" aria-hidden="true" />
                          <span>
                            {formatPickupWindow(
                              item.pickupStartTime,
                              item.pickupEndTime,
                            )}
                          </span>
                        </li>
                        <li className="flex items-center gap-2">
                          <Calendar className="h-3.5 w-3.5 shrink-0 text-brand-muted" aria-hidden="true" />
                          <span>Created {formatCreatedDate(item.createdAt)}</span>
                        </li>
                      </ul>
                    </div>

                    {/* Card Actions */}
                    <div className="space-y-2 border-t border-brand-border pt-3.5">
                      <div className="grid grid-cols-2 gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          leftIcon={<Eye className="h-3.5 w-3.5" />}
                          onClick={() => openDetails(item)}
                        >
                          View Details
                        </Button>

                        <Button
                          variant="secondary"
                          size="sm"
                          disabled={!meta.editable}
                          title={
                            !meta.editable
                              ? `${meta.label} donations cannot be edited`
                              : 'Edit donation'
                          }
                          leftIcon={<Pencil className="h-3.5 w-3.5" />}
                          onClick={() => {
                            if (meta.editable) openEdit(item)
                          }}
                        >
                          Edit Donation
                        </Button>
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <Button
                          variant="primary"
                          size="sm"
                          leftIcon={<Inbox className="h-3.5 w-3.5" />}
                          onClick={() =>
                            navigate(`/donor/requests?donation=${item.id}`)
                          }
                        >
                          Manage Requests
                        </Button>

                        <Button
                          variant="outline"
                          size="sm"
                          disabled={!meta.cancellable}
                          title={
                            !meta.cancellable
                              ? `${meta.label} donations cannot be cancelled`
                              : 'Cancel donation'
                          }
                          leftIcon={<XCircle className="h-3.5 w-3.5" />}
                          onClick={() => {
                            if (meta.cancellable) {
                              setCancelModal({
                                open: true,
                                donation: item,
                                submitting: false,
                                error: '',
                              })
                            }
                          }}
                          className={
                            !meta.cancellable
                              ? ''
                              : 'border-red-200 text-red-700 hover:bg-red-50 hover:border-red-300'
                          }
                        >
                          Cancel Donation
                        </Button>
                      </div>
                    </div>
                  </div>
                </Card>
              )
            })}
          </div>

          {pagination.totalPages > 1 && (
            <div className="flex items-center justify-between rounded-2xl border border-brand-border bg-white px-4 py-3 text-sm">
              <Button
                variant="outline"
                size="sm"
                leftIcon={<ChevronLeft className="h-4 w-4" />}
                disabled={!pagination.hasPrevPage || isLoading}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                Previous
              </Button>
              <span className="text-xs font-medium text-brand-muted sm:text-sm">
                Page <strong>{pagination.page}</strong> of{' '}
                <strong>{pagination.totalPages}</strong>
              </span>
              <Button
                variant="outline"
                size="sm"
                rightIcon={<ChevronRight className="h-4 w-4" />}
                disabled={!pagination.hasNextPage || isLoading}
                onClick={() => setPage((p) => p + 1)}
              >
                Next
              </Button>
            </div>
          )}
        </>
      )}

      {/* Details Modal */}
      <DonationDetailsModal
        donation={detailsModal.donation}
        isOpen={detailsModal.open}
        isLoading={detailsModal.loading}
        error={detailsModal.error}
        onRetry={() => {
          if (detailsModal.donation) openDetails(detailsModal.donation)
        }}
        onClose={() =>
          setDetailsModal({
            open: false,
            donation: null,
            loading: false,
            error: '',
            targetId: null,
          })
        }
        onEdit={(target) => {
          if (getDonationStatusMeta(target.status).editable) {
            openEdit(target)
          }
        }}
        onManageRequests={(target) =>
          navigate(`/donor/requests?donation=${target.id}`)
        }
      />

      {/* Edit Modal */}
      <EditDonationModal
        key={editModal.donation?.id || 'edit-modal'}
        donation={editModal.donation}
        isOpen={editModal.open}
        isLoading={editModal.loading}
        isSubmitting={editModal.saving}
        submitError={editModal.error}
        onClose={() =>
          setEditModal({
            open: false,
            donation: null,
            loading: false,
            saving: false,
            error: '',
          })
        }
        onSave={handleSaveEdit}
      />

      {/* Cancel Confirmation Modal */}
      <CancelDonationModal
        donation={cancelModal.donation}
        isOpen={cancelModal.open}
        isSubmitting={cancelModal.submitting}
        submitError={cancelModal.error}
        onClose={() =>
          setCancelModal({
            open: false,
            donation: null,
            submitting: false,
            error: '',
          })
        }
        onConfirm={handleConfirmCancel}
      />
    </div>
  )
}
