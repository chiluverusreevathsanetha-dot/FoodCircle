import { useMemo, useState } from 'react'
import { useNavigate, useOutletContext } from 'react-router-dom'
import {
  BookmarkCheck,
  Calendar,
  CheckCircle2,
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
  PageHeading,
  Select,
} from '../../components/common'
import {
  CancelDonationModal,
  DonationDetailsModal,
  EditDonationModal,
} from '../../components/donor'
import { FOOD_CATEGORY_OPTIONS } from '../../data/donationFormOptions.js'
import {
  DEMO_DONOR_DONATIONS,
  DONATION_STATUS_OPTIONS,
  STATUS_BADGE_VARIANT,
} from '../../data/donorDonationsData.js'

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

const ACTIVE_STATUSES = new Set([
  'Available',
  'Partially Reserved',
  'Fully Reserved',
])

/**
 * ShareBite My Donations page inside the Donor Dashboard Layout.
 */
export default function MyDonationsPage() {
  const navigate = useNavigate()
  const { headerSearch = '', setHeaderSearch } = useOutletContext() || {}

  const [donations, setDonations] = useState(DEMO_DONOR_DONATIONS)
  const [searchQuery, setSearchQuery] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('All')
  const [statusFilter, setStatusFilter] = useState('All')
  const [sortOrder, setSortOrder] = useState('newest')

  const [detailsDonation, setDetailsDonation] = useState(null)
  const [editingDonation, setEditingDonation] = useState(null)
  const [cancellingDonation, setCancellingDonation] = useState(null)
  const [demoNotice, setDemoNotice] = useState('')

  const summaryCards = useMemo(() => {
    const activeCount = donations.filter((item) =>
      ACTIVE_STATUSES.has(item.status),
    ).length
    const fullyReservedCount = donations.filter(
      (item) => item.status === 'Fully Reserved',
    ).length
    const completedCount = donations.filter(
      (item) => item.status === 'Completed',
    ).length

    return [
      {
        id: 'total',
        label: 'Total Donations',
        value: donations.length,
        icon: Package,
        tint: 'bg-brand-cream border-brand-border',
      },
      {
        id: 'active',
        label: 'Active Donations',
        value: activeCount,
        icon: Clock,
        tint: 'bg-brand-sage/60 border-brand-primary/20',
      },
      {
        id: 'reserved',
        label: 'Fully Reserved',
        value: fullyReservedCount,
        icon: BookmarkCheck,
        tint: 'bg-brand-yellow/45 border-brand-forest/15',
      },
      {
        id: 'completed',
        label: 'Completed Donations',
        value: completedCount,
        icon: CheckCircle2,
        tint: 'bg-white border-brand-border',
      },
    ]
  }, [donations])

  const filteredDonations = useMemo(() => {
    const query = (searchQuery.trim() || headerSearch.trim()).toLowerCase()

    return donations
      .filter((item) => {
        if (query && !item.foodName.toLowerCase().includes(query)) {
          return false
        }
        if (categoryFilter !== 'All' && item.category !== categoryFilter) {
          return false
        }
        if (statusFilter !== 'All' && item.status !== statusFilter) {
          return false
        }
        return true
      })
      .sort((a, b) => {
        const timeA = new Date(a.createdAt).getTime()
        const timeB = new Date(b.createdAt).getTime()
        return sortOrder === 'newest' ? timeB - timeA : timeA - timeB
      })
  }, [donations, searchQuery, headerSearch, categoryFilter, statusFilter, sortOrder])

  const hasActiveFilters =
    Boolean(searchQuery.trim()) ||
    Boolean(headerSearch.trim()) ||
    categoryFilter !== 'All' ||
    statusFilter !== 'All'

  const handleResetFilters = () => {
    setSearchQuery('')
    setHeaderSearch?.('')
    setCategoryFilter('All')
    setStatusFilter('All')
    setSortOrder('newest')
  }

  const handleSaveEdit = (updated) => {
    if (!ACTIVE_STATUSES.has(updated.status) && updated.status !== 'Available') {
      return
    }

    setDonations((prev) =>
      prev.map((item) => (item.id === updated.id ? updated : item)),
    )
    setEditingDonation(null)
    setDemoNotice(
      `Demo update applied to "${updated.foodName}". Changes exist in current frontend state only (backend not connected).`,
    )
  }

  const handleConfirmCancel = (target, reason) => {
    if (target.status === 'Completed' || target.status === 'Cancelled') return

    setDonations((prev) =>
      prev.map((item) =>
        item.id === target.id
          ? {
              ...item,
              status: 'Cancelled',
              availableQuantity: 0,
              cancellationReason: reason || undefined,
            }
          : item,
      ),
    )
    setCancellingDonation(null)
    setDemoNotice(
      `Demo cancellation applied to "${target.foodName}". Status changed to Cancelled in local preview only.`,
    )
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
          <div className="flex flex-wrap items-center gap-2.5">
            <Badge variant="warning" size="sm">
              Demo Data
            </Badge>
            <Button
              variant="primary"
              leftIcon={<PlusCircle className="h-4 w-4" />}
              onClick={() => navigate('/donor/donate')}
            >
              Create Donation
            </Button>
          </div>
        }
      />

      {demoNotice && (
        <div
          role="status"
          className="flex items-center justify-between gap-3 rounded-2xl border border-brand-primary/25 bg-brand-sage/65 px-4 py-3 text-xs font-medium text-brand-forest sm:text-sm"
        >
          <span>{demoNotice}</span>
          <button
            type="button"
            onClick={() => setDemoNotice('')}
            className="text-xs font-bold underline hover:no-underline cursor-pointer shrink-0"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Summary Cards */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-xs font-bold uppercase tracking-wider text-brand-muted">
            Donation Summary
          </h2>
          <span className="inline-flex items-center rounded-full bg-brand-yellow/75 px-3 py-1 text-xs font-semibold text-brand-forest ring-1 ring-brand-forest/15">
            Demo data — sample counts for preview
          </span>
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
                <div className="flex items-center justify-between">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-brand-forest shadow-xs ring-1 ring-brand-forest/10">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span className="rounded-full bg-white/90 px-2.5 py-0.5 text-[11px] font-semibold text-brand-muted ring-1 ring-brand-border">
                    Demo data
                  </span>
                </div>
                <p className="mt-3.5 text-3xl font-extrabold tracking-tight text-brand-forest">
                  {card.value}
                </p>
                <p className="mt-0.5 text-sm font-semibold text-brand-text">
                  {card.label}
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
              onChange={(event) => setSearchQuery(event.target.value)}
              leftIcon={<Search className="h-4 w-4" aria-hidden="true" />}
            />
          </div>

          <div className="lg:col-span-3">
            <Select
              aria-label="Filter by category"
              value={categoryFilter}
              onChange={(event) => setCategoryFilter(event.target.value)}
              options={[
                { value: 'All', label: 'All Categories' },
                ...FOOD_CATEGORY_OPTIONS,
              ]}
            />
          </div>

          <div className="lg:col-span-2">
            <Select
              aria-label="Filter by donation status"
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
              options={[
                { value: 'All', label: 'All Statuses' },
                ...DONATION_STATUS_OPTIONS.map((status) => ({
                  value: status,
                  label: status,
                })),
              ]}
            />
          </div>

          <div className="lg:col-span-2">
            <Select
              aria-label="Sort donations"
              value={sortOrder}
              onChange={(event) => setSortOrder(event.target.value)}
              options={[
                { value: 'newest', label: 'Sort: Newest' },
                { value: 'oldest', label: 'Sort: Oldest' },
              ]}
            />
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-brand-muted">
          <span>
            Showing <strong>{filteredDonations.length}</strong> of{' '}
            <strong>{donations.length}</strong> demo donations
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
      {filteredDonations.length === 0 ? (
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
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {filteredDonations.map((item) => {
            const isCompleted = item.status === 'Completed'
            const isCancelled = item.status === 'Cancelled'
            const isEditable = ACTIVE_STATUSES.has(item.status)
            const capacityPercent =
              item.totalQuantity > 0
                ? Math.min(
                    100,
                    Math.round(
                      (item.availableQuantity / item.totalQuantity) * 100,
                    ),
                  )
                : 0

            return (
              <Card
                key={item.id}
                padding="none"
                hoverable
                className="group flex flex-col overflow-hidden bg-white"
              >
                <div className="relative overflow-hidden">
                  <img
                    src={item.image}
                    alt={item.alt || item.foodName}
                    className="aspect-16/10 w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <span className="absolute left-3 top-3 rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-semibold text-brand-forest shadow-xs">
                    {item.category}
                  </span>
                  <div className="absolute right-3 top-3">
                    <Badge
                      variant={STATUS_BADGE_VARIANT[item.status] || 'neutral'}
                      size="sm"
                      dot
                      className="shadow-xs"
                    >
                      {item.status}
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
                          Available Quantity
                        </span>
                        <span className="font-bold text-brand-forest">
                          {item.availableQuantity} / {item.totalQuantity}{' '}
                          {item.quantityUnit}
                        </span>
                      </div>
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-brand-border">
                        <div
                          className="h-full rounded-full bg-brand-primary transition-all duration-300"
                          style={{ width: `${capacityPercent}%` }}
                        />
                      </div>
                    </div>

                    <ul className="space-y-1.5 text-xs text-brand-muted">
                      <li className="flex items-center gap-2">
                        <MapPin className="h-3.5 w-3.5 shrink-0 text-brand-primary" aria-hidden="true" />
                        <span className="truncate">{item.pickupLocation}</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <Clock className="h-3.5 w-3.5 shrink-0 text-brand-primary" aria-hidden="true" />
                        <span>{item.pickupTime}</span>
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
                        onClick={() => setDetailsDonation(item)}
                      >
                        View Details
                      </Button>

                      <Button
                        variant="secondary"
                        size="sm"
                        disabled={!isEditable}
                        title={
                          !isEditable
                            ? `${item.status} donations cannot be edited`
                            : 'Edit donation'
                        }
                        leftIcon={<Pencil className="h-3.5 w-3.5" />}
                        onClick={() => {
                          if (isEditable) setEditingDonation(item)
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
                        disabled={isCompleted || isCancelled}
                        title={
                          isCompleted
                            ? 'Completed donations cannot be cancelled'
                            : isCancelled
                              ? 'Already cancelled'
                              : 'Cancel donation'
                        }
                        leftIcon={<XCircle className="h-3.5 w-3.5" />}
                        onClick={() => {
                          if (!isCompleted && !isCancelled) {
                            setCancellingDonation(item)
                          }
                        }}
                        className={
                          isCompleted || isCancelled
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
      )}

      {/* Details Modal */}
      <DonationDetailsModal
        donation={detailsDonation}
        isOpen={Boolean(detailsDonation)}
        onClose={() => setDetailsDonation(null)}
        onEdit={(target) => {
          if (ACTIVE_STATUSES.has(target.status)) setEditingDonation(target)
        }}
        onManageRequests={(target) =>
          navigate(`/donor/requests?donation=${target.id}`)
        }
      />

      {/* Edit Modal */}
      <EditDonationModal
        key={editingDonation?.id || 'edit-modal'}
        donation={editingDonation}
        isOpen={Boolean(editingDonation)}
        onClose={() => setEditingDonation(null)}
        onSave={handleSaveEdit}
      />

      {/* Cancel Confirmation Modal */}
      <CancelDonationModal
        donation={cancellingDonation}
        isOpen={Boolean(cancellingDonation)}
        onClose={() => setCancellingDonation(null)}
        onConfirm={handleConfirmCancel}
      />
    </div>
  )
}
