import { useMemo, useState } from 'react'
import { useNavigate, useOutletContext } from 'react-router-dom'
import {
  Ban,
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
  StickyNote,
  Truck,
} from 'lucide-react'
import { AdminSummaryCard } from '../../components/admin'
import {
  Badge,
  Button,
  Card,
  EmptyState,
  Input,
  Modal,
  PageHeading,
  Select,
  Textarea,
} from '../../components/common'
import {
  ADMIN_DONATION_FLAG_OPTIONS,
  ADMIN_DONATION_STATUS_BADGE,
  DEMO_ADMIN_DONATIONS,
} from '../../data/adminDonationsData.js'
import { FOOD_CATEGORY_OPTIONS } from '../../data/donationFormOptions.js'
import { DONATION_STATUS_OPTIONS } from '../../data/donorDonationsData.js'

const PAGE_SIZE = 5

/**
 * FoodCircle Admin Donation Management page for overseeing food listings, safety deadlines,
 * and moderation status using demo state without bypassing donor or receiver roles.
 */
export default function DonationManagementPage() {
  const navigate = useNavigate()
  const { headerSearch = '', setHeaderSearch } = useOutletContext() || {}

  const [donations, setDonations] = useState(DEMO_ADMIN_DONATIONS)
  const [searchInput, setSearchInput] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('All')
  const [statusFilter, setStatusFilter] = useState('All')
  const [flagFilter, setFlagFilter] = useState('All')
  const [currentPage, setCurrentPage] = useState(1)

  const [viewingDonation, setViewingDonation] = useState(null)
  const [moderationModal, setModerationModal] = useState(null)
  const [noteInput, setNoteInput] = useState('')
  const [feedbackBanner, setFeedbackBanner] = useState(null)

  const summaryCounts = useMemo(() => {
    const active = donations.filter(
      (item) =>
        item.status === 'Available' ||
        item.status === 'Partially Reserved' ||
        item.status === 'Fully Reserved',
    ).length
    const completed = donations.filter(
      (item) => item.status === 'Completed',
    ).length
    const flagged = donations.filter(
      (item) => item.flagged || item.status === 'Suspended',
    ).length

    return {
      total: donations.length,
      active,
      completed,
      flagged,
    }
  }, [donations])

  const filteredDonations = useMemo(() => {
    const query = (searchInput.trim() || headerSearch.trim()).toLowerCase()

    return donations.filter((item) => {
      if (query) {
        const matchesId = item.id.toLowerCase().includes(query)
        const matchesFood = item.foodName.toLowerCase().includes(query)
        const matchesDonor = item.donorName.toLowerCase().includes(query)
        const matchesLoc = item.location.toLowerCase().includes(query)
        if (!matchesId && !matchesFood && !matchesDonor && !matchesLoc) {
          return false
        }
      }
      if (categoryFilter !== 'All' && item.category !== categoryFilter) {
        return false
      }
      if (statusFilter !== 'All' && item.status !== statusFilter) {
        return false
      }
      if (flagFilter === 'Flagged' && !item.flagged) return false
      if (flagFilter === 'Unflagged' && item.flagged) return false
      return true
    })
  }, [
    donations,
    searchInput,
    headerSearch,
    categoryFilter,
    statusFilter,
    flagFilter,
  ])

  const totalPages = Math.max(1, Math.ceil(filteredDonations.length / PAGE_SIZE))
  const safePage = Math.min(currentPage, totalPages)
  const startIndex = (safePage - 1) * PAGE_SIZE
  const paginatedDonations = filteredDonations.slice(
    startIndex,
    startIndex + PAGE_SIZE,
  )

  const hasActiveFilters =
    Boolean(searchInput.trim() || headerSearch.trim()) ||
    categoryFilter !== 'All' ||
    statusFilter !== 'All' ||
    flagFilter !== 'All'

  const handleResetFilters = () => {
    setSearchInput('')
    setHeaderSearch?.('')
    setCategoryFilter('All')
    setStatusFilter('All')
    setFlagFilter('All')
    setCurrentPage(1)
  }

  const openModerationModal = (donation, mode) => {
    setModerationModal({ donation, mode })
    setNoteInput('')
  }

  const handleConfirmModeration = () => {
    if (!moderationModal) return
    const { donation, mode } = moderationModal
    const trimmed = noteInput.trim()

    setDonations((prev) =>
      prev.map((item) => {
        if (item.id !== donation.id) return item

        const updatedNotes = trimmed
          ? [
              ...item.adminNotes,
              {
                id: `adm-note-${Date.now()}`,
                author: 'Admin Moderator (Demo)',
                createdAt: 'Just now (Demo)',
                text: trimmed,
              },
            ]
          : item.adminNotes

        if (mode === 'flag') {
          const nextFlagged = !item.flagged
          return {
            ...item,
            flagged: nextFlagged,
            flagReason: nextFlagged
              ? trimmed || 'Flagged for admin food safety inspection (Demo).'
              : '',
            adminNotes: updatedNotes,
          }
        }

        if (mode === 'suspend') {
          return {
            ...item,
            previousStatus: item.status,
            status: 'Suspended',
            flagged: true,
            flagReason:
              trimmed ||
              'Suspended by admin moderation for safety review (Demo).',
            adminNotes: updatedNotes,
          }
        }

        if (mode === 'restore') {
          return {
            ...item,
            status: item.previousStatus || 'Available',
            flagged: false,
            flagReason: '',
            adminNotes: updatedNotes,
          }
        }

        return {
          ...item,
          adminNotes: updatedNotes,
        }
      }),
    )

    if (mode === 'flag') {
      setFeedbackBanner(
        donation.flagged
          ? `Removed review flag from "${donation.foodName}" (Demo state).`
          : `Flagged "${donation.foodName}" for safety review (Demo state).`,
      )
    } else if (mode === 'suspend') {
      setFeedbackBanner(
        `Listing "${donation.foodName}" marked Suspended in this demo workspace.`,
      )
    } else if (mode === 'restore') {
      setFeedbackBanner(
        `Restored "${donation.foodName}" to active monitoring status (Demo state).`,
      )
    } else {
      setFeedbackBanner(`Added moderation note to "${donation.foodName}" (Demo state).`)
    }

    setModerationModal(null)
    setNoteInput('')
  }

  return (
    <div className="space-y-6 pb-10">
      <PageHeading
        eyebrow="Admin Workspace"
        title="Donation Management"
        subtitle="Monitor surplus food listings, safety deadlines, and moderation alerts across FoodCircle."
        onBack={() => navigate('/admin/dashboard')}
        backLabel="Back to Admin Overview"
        actions={
          <Badge variant="warning" size="sm">
            Demo Monitoring Only
          </Badge>
        }
      />

      {/* Role Separation & Demo Notice */}
      <div className="flex items-start gap-3 rounded-2xl border border-brand-yellow bg-brand-yellow/45 px-4 py-3 text-xs text-brand-forest sm:text-sm">
        <ShieldAlert
          className="mt-0.5 h-4 w-4 shrink-0 text-amber-700"
          aria-hidden="true"
        />
        <p>
          <strong>Oversight Mode:</strong> Administrators inspect food safety deadlines, flag listings, and suspend unsafe posts—donors retain ownership of quantities and transportation arrangements.
        </p>
      </div>

      {/* Summary Cards */}
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <AdminSummaryCard
          icon={Package}
          label="Total Listings"
          value={`${summaryCounts.total} (Demo)`}
          note="All monitored listings"
          tint="bg-brand-cream border-brand-border"
        />
        <AdminSummaryCard
          icon={Clock}
          label="Active / Reserved"
          value={`${summaryCounts.active} (Demo)`}
          note="Within food rescue window"
          tint="bg-brand-sage/55 border-brand-primary/20"
        />
        <AdminSummaryCard
          icon={CheckCircle2}
          label="Completed"
          value={`${summaryCounts.completed} (Demo)`}
          note="Handover verified"
          tint="bg-white border-brand-border"
        />
        <AdminSummaryCard
          icon={Flag}
          label="Flagged / Suspended"
          value={`${summaryCounts.flagged} (Demo)`}
          note="Requires safety review"
          tint="bg-brand-yellow/45 border-brand-yellow"
        />
      </section>

      {feedbackBanner && (
        <div
          role="status"
          className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-brand-primary/25 bg-brand-sage/65 px-4 py-3 text-xs font-medium text-brand-forest sm:text-sm"
        >
          <span>{feedbackBanner}</span>
          <button
            type="button"
            onClick={() => setFeedbackBanner(null)}
            className="text-xs font-bold underline hover:no-underline cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Search & Filters */}
      <Card className="bg-white space-y-4">
        <div className="grid gap-4 md:grid-cols-4">
          <Input
            label="Search Listings"
            placeholder="Food name, donor, area, or ID..."
            value={searchInput}
            onChange={(e) => {
              setSearchInput(e.target.value)
              setCurrentPage(1)
            }}
          />
          <Select
            label="Food Category"
            options={[
              { value: 'All', label: 'All Categories' },
              ...FOOD_CATEGORY_OPTIONS,
            ]}
            value={categoryFilter}
            onChange={(e) => {
              setCategoryFilter(e.target.value)
              setCurrentPage(1)
            }}
          />
          <Select
            label="Listing Status"
            options={[
              { value: 'All', label: 'All Statuses' },
              ...DONATION_STATUS_OPTIONS.map((status) => ({
                value: status,
                label: status,
              })),
              { value: 'Suspended', label: 'Suspended' },
            ]}
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value)
              setCurrentPage(1)
            }}
          />
          <Select
            label="Moderation Flags"
            options={ADMIN_DONATION_FLAG_OPTIONS}
            value={flagFilter}
            onChange={(e) => {
              setFlagFilter(e.target.value)
              setCurrentPage(1)
            }}
          />
        </div>

        {hasActiveFilters && (
          <div className="flex items-center justify-between border-t border-brand-border pt-3 text-xs text-brand-muted">
            <span>
              Showing <strong className="text-brand-text">{filteredDonations.length}</strong>{' '}
              matching sample donations
            </span>
            <Button
              variant="ghost"
              size="sm"
              leftIcon={<RotateCcw className="h-3.5 w-3.5" />}
              onClick={handleResetFilters}
            >
              Reset Filters
            </Button>
          </div>
        )}
      </Card>

      {/* Donations Table */}
      {paginatedDonations.length === 0 ? (
        <EmptyState
          icon={<Package className="h-7 w-7 text-brand-primary" aria-hidden="true" />}
          title="No Matching Donations Found"
          description="Try clearing your search text or status filters to inspect all sample listings."
          action={
            <Button variant="outline" onClick={handleResetFilters}>
              Reset Filters
            </Button>
          }
        />
      ) : (
        <Card padding="none" className="overflow-hidden bg-white">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] text-left text-sm">
              <thead className="border-b border-brand-border bg-brand-cream/75 text-xs font-bold uppercase tracking-wider text-brand-muted">
                <tr>
                  <th className="px-4 py-3.5">Donation</th>
                  <th className="px-4 py-3.5">Donor &amp; Location</th>
                  <th className="px-4 py-3.5">Quantity</th>
                  <th className="px-4 py-3.5">Safety Window</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-4 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-border">
                {paginatedDonations.map((item) => (
                  <tr
                    key={item.id}
                    className="transition-colors hover:bg-brand-cream/35"
                  >
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-3">
                        <img
                          src={item.image}
                          alt={item.alt || item.foodName}
                          loading="lazy"
                          decoding="async"
                          className="h-11 w-14 shrink-0 rounded-lg object-cover ring-1 ring-brand-border"
                        />
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className="truncate font-bold text-brand-text">
                              {item.foodName}
                            </span>
                            {item.flagged && (
                              <Badge variant="danger" size="sm">
                                Flagged
                              </Badge>
                            )}
                          </div>
                          <p className="text-xs text-brand-muted">
                            {item.id} · {item.category}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-4 py-3.5">
                      <p className="font-medium text-brand-text">{item.donorName}</p>
                      <p className="flex items-center gap-1 text-xs text-brand-muted">
                        <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span>{item.location}</span>
                      </p>
                    </td>

                    <td className="px-4 py-3.5 text-xs sm:text-sm">
                      <p className="font-semibold text-brand-forest tabular-nums">
                        {item.availableQuantity} / {item.totalQuantity}{' '}
                        {item.quantityUnit}
                      </p>
                      <p className="text-xs text-brand-muted">
                        {item.transportationPreference}
                      </p>
                    </td>

                    <td className="px-4 py-3.5 text-xs text-brand-muted">
                      <p className="font-medium text-brand-text">{item.pickupWindow}</p>
                      <p>Safety: {item.safetyDeadline}</p>
                    </td>

                    <td className="px-4 py-3.5">
                      <Badge
                        variant={ADMIN_DONATION_STATUS_BADGE[item.status] || 'neutral'}
                        size="sm"
                        dot
                      >
                        {item.status}
                      </Badge>
                    </td>

                    <td className="px-4 py-3.5">
                      <div className="flex flex-wrap justify-end gap-1.5">
                        <Button
                          variant="outline"
                          size="sm"
                          leftIcon={<Eye className="h-3.5 w-3.5" />}
                          onClick={() => setViewingDonation(item)}
                        >
                          Inspect
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          leftIcon={<Flag className="h-3.5 w-3.5" />}
                          onClick={() => openModerationModal(item, 'flag')}
                        >
                          {item.flagged ? 'Unflag' : 'Flag'}
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          leftIcon={<StickyNote className="h-3.5 w-3.5" />}
                          onClick={() => openModerationModal(item, 'note')}
                        >
                          Note
                        </Button>
                        {item.status === 'Suspended' ? (
                          <Button
                            variant="secondary"
                            size="sm"
                            leftIcon={<ShieldCheck className="h-3.5 w-3.5" />}
                            onClick={() => openModerationModal(item, 'restore')}
                          >
                            Restore
                          </Button>
                        ) : (
                          item.status !== 'Completed' &&
                          item.status !== 'Cancelled' && (
                            <Button
                              variant="danger"
                              size="sm"
                              leftIcon={<Ban className="h-3.5 w-3.5" />}
                              onClick={() => openModerationModal(item, 'suspend')}
                            >
                              Suspend
                            </Button>
                          )
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {totalPages > 1 && (
            <div className="flex items-center justify-between border-t border-brand-border px-4 py-3 text-xs text-brand-muted">
              <span>
                Page {safePage} of {totalPages} ({filteredDonations.length} listings)
              </span>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={safePage <= 1}
                  leftIcon={<ChevronLeft className="h-3.5 w-3.5" />}
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                >
                  Previous
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={safePage >= totalPages}
                  rightIcon={<ChevronRight className="h-3.5 w-3.5" />}
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                >
                  Next
                </Button>
              </div>
            </div>
          )}
        </Card>
      )}

      {/* Inspection Details Modal */}
      {viewingDonation && (
        <Modal
          isOpen={Boolean(viewingDonation)}
          onClose={() => setViewingDonation(null)}
          title={viewingDonation.foodName}
          description={`${viewingDonation.id} · Demo admin listing inspection`}
          size="lg"
          footer={
            <>
              <Button variant="outline" onClick={() => setViewingDonation(null)}>
                Close
              </Button>
              <Button
                variant="secondary"
                onClick={() => {
                  const target = viewingDonation
                  setViewingDonation(null)
                  openModerationModal(target, 'note')
                }}
              >
                Add Moderation Note
              </Button>
            </>
          }
        >
          <div className="space-y-4">
            <img
              src={viewingDonation.image}
              alt={viewingDonation.alt || viewingDonation.foodName}
              className="aspect-16/9 w-full rounded-2xl border border-brand-border object-cover"
            />

            <div className="flex flex-wrap items-center gap-2">
              <Badge
                variant={
                  ADMIN_DONATION_STATUS_BADGE[viewingDonation.status] || 'neutral'
                }
                dot
              >
                {viewingDonation.status}
              </Badge>
              <Badge variant="neutral">{viewingDonation.category}</Badge>
              <Badge variant="primary">FREE FOOD DONATION</Badge>
              {viewingDonation.flagged && (
                <Badge variant="danger">Flagged for Review</Badge>
              )}
            </div>

            {viewingDonation.flagged && viewingDonation.flagReason && (
              <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-800">
                <strong>Flag Reason:</strong> {viewingDonation.flagReason}
              </div>
            )}

            <p className="text-sm leading-6 text-brand-muted">
              {viewingDonation.description}
            </p>

            <div className="grid gap-3 rounded-2xl border border-brand-border bg-brand-cream/60 p-4 text-xs sm:grid-cols-2 sm:text-sm">
              <div>
                <strong>Donor:</strong> {viewingDonation.donorName} (
                {viewingDonation.donorType})
              </div>
              <div>
                <strong>Quantity:</strong> {viewingDonation.availableQuantity} /{' '}
                {viewingDonation.totalQuantity} {viewingDonation.quantityUnit}
              </div>
              <div>
                <strong>Approx. Location:</strong> {viewingDonation.location}
              </div>
              <div>
                <strong>Pickup Window:</strong> {viewingDonation.pickupWindow}
              </div>
              <div>
                <strong>Storage Conditions:</strong>{' '}
                {viewingDonation.storageConditions}
              </div>
              <div>
                <strong>Safety Deadline:</strong> {viewingDonation.safetyDeadline}
              </div>
              <div className="sm:col-span-2 flex items-center gap-2">
                <Truck className="h-4 w-4 text-brand-primary" aria-hidden="true" />
                <span>
                  <strong>Donor Transportation Choice (Read-Only):</strong>{' '}
                  {viewingDonation.transportationPreference}
                </span>
              </div>
              <div>
                <strong>Ingredients:</strong> {viewingDonation.ingredients}
              </div>
              <div>
                <strong>Allergens:</strong> {viewingDonation.allergens}
              </div>
            </div>

            {viewingDonation.adminNotes.length > 0 && (
              <div className="space-y-2">
                <p className="text-xs font-bold uppercase tracking-wider text-brand-muted">
                  Admin Moderation Notes
                </p>
                {viewingDonation.adminNotes.map((note) => (
                  <div
                    key={note.id}
                    className="rounded-xl border border-brand-border bg-brand-cream/40 px-3.5 py-2.5 text-xs"
                  >
                    <p className="font-semibold text-brand-text">
                      {note.author} · {note.createdAt}
                    </p>
                    <p className="mt-1 text-brand-muted">{note.text}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </Modal>
      )}

      {/* Moderation Confirmation Modal */}
      {moderationModal && (
        <Modal
          isOpen={Boolean(moderationModal)}
          onClose={() => setModerationModal(null)}
          title={
            moderationModal.mode === 'suspend'
              ? 'Suspend Food Listing (Demo)'
              : moderationModal.mode === 'restore'
                ? 'Restore Food Listing (Demo)'
                : moderationModal.mode === 'flag'
                  ? moderationModal.donation.flagged
                    ? 'Clear Safety Flag (Demo)'
                    : 'Flag Food Listing for Review (Demo)'
                  : 'Add Admin Moderation Note (Demo)'
          }
          description="Frontend demo moderation — no real donor listing is modified."
          size="sm"
          footer={
            <>
              <Button variant="outline" onClick={() => setModerationModal(null)}>
                Cancel
              </Button>
              <Button
                variant={
                  moderationModal.mode === 'suspend' ? 'danger' : 'primary'
                }
                onClick={handleConfirmModeration}
              >
                Confirm Action
              </Button>
            </>
          }
        >
          <div className="space-y-4">
            <p className="text-sm text-brand-muted">
              Target listing:{' '}
              <strong className="text-brand-text">
                {moderationModal.donation.foodName}
              </strong>{' '}
              ({moderationModal.donation.id})
            </p>
            <Textarea
              label="Moderation Note / Reason (Optional)"
              rows={3}
              placeholder="Record a safety inspection or review note..."
              value={noteInput}
              onChange={(e) => setNoteInput(e.target.value)}
            />
          </div>
        </Modal>
      )}
    </div>
  )
}
