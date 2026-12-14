import { useMemo, useState } from 'react'
import { useNavigate, useOutletContext } from 'react-router-dom'
import {
  AlertTriangle,
  CalendarClock,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Eye,
  RotateCcw,
  ShieldAlert,
  StickyNote,
  Truck,
} from 'lucide-react'
import {
  AdminSummaryCard,
  PickupIssueNoteModal,
  PickupMonitorDetailsModal,
} from '../../components/admin'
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
  ADMIN_PICKUP_STATUS_OPTIONS,
  ADMIN_PICKUP_TRANSPORT_OPTIONS,
  DEMO_ADMIN_PICKUPS,
} from '../../data/adminPickupsData.js'

const PAGE_SIZE = 5

const PICKUP_STATUS_BADGE = {
  Scheduled: 'neutral',
  'Ready for Collection': 'primary',
  'In Progress': 'warning',
  Completed: 'success',
  Delayed: 'warning',
  Cancelled: 'neutral',
  Disputed: 'danger',
}

/**
 * ShareBite Admin Pickup Monitoring page using sample data inside Admin Dashboard Layout.
 */
export default function PickupMonitoringPage() {
  const navigate = useNavigate()
  const { headerSearch = '', setHeaderSearch } = useOutletContext() || {}

  const [pickups, setPickups] = useState(DEMO_ADMIN_PICKUPS)
  const [statusFilter, setStatusFilter] = useState('All')
  const [transportFilter, setTransportFilter] = useState('All')
  const [dateFilter, setDateFilter] = useState('')
  const [currentPage, setCurrentPage] = useState(1)

  const [viewingPickup, setViewingPickup] = useState(null)
  const [notePickup, setNotePickup] = useState(null)
  const [feedbackBanner, setFeedbackBanner] = useState(null)

  const summaryCounts = useMemo(() => {
    return {
      total: pickups.length,
      scheduled: pickups.filter(
        (p) =>
          p.pickupStatus === 'Scheduled' ||
          p.pickupStatus === 'Ready for Collection',
      ).length,
      inProgress: pickups.filter((p) => p.pickupStatus === 'In Progress').length,
      completed: pickups.filter((p) => p.pickupStatus === 'Completed').length,
      delayed: pickups.filter((p) => p.pickupStatus === 'Delayed').length,
      disputed: pickups.filter((p) => p.pickupStatus === 'Disputed').length,
    }
  }, [pickups])

  const filteredPickups = useMemo(() => {
    const query = headerSearch.trim().toLowerCase()
    return pickups.filter((item) => {
      if (query) {
        const matchesId = item.id.toLowerCase().includes(query)
        const matchesFood = item.donationName.toLowerCase().includes(query)
        const matchesDonor = item.donorName.toLowerCase().includes(query)
        const matchesOrg = item.receiverName.toLowerCase().includes(query)
        if (!matchesId && !matchesFood && !matchesDonor && !matchesOrg) {
          return false
        }
      }
      if (statusFilter !== 'All' && item.pickupStatus !== statusFilter) {
        return false
      }
      if (
        transportFilter !== 'All' &&
        item.transportationArrangement !== transportFilter
      ) {
        return false
      }
      if (dateFilter && item.pickupDate !== dateFilter) {
        return false
      }
      return true
    })
  }, [pickups, headerSearch, statusFilter, transportFilter, dateFilter])

  const totalPages = Math.max(1, Math.ceil(filteredPickups.length / PAGE_SIZE))
  const safePage = Math.min(currentPage, totalPages)
  const startIndex = (safePage - 1) * PAGE_SIZE
  const paginatedPickups = filteredPickups.slice(startIndex, startIndex + PAGE_SIZE)

  const hasActiveFilters =
    Boolean(headerSearch.trim()) ||
    statusFilter !== 'All' ||
    transportFilter !== 'All' ||
    Boolean(dateFilter)

  const handleResetFilters = () => {
    setHeaderSearch?.('')
    setStatusFilter('All')
    setTransportFilter('All')
    setDateFilter('')
    setCurrentPage(1)
  }

  const handleFilterChange = (setter) => (event) => {
    setter(event.target.value)
    setCurrentPage(1)
  }

  const handleSaveMonitoringNote = (targetPickup, text) => {
    const newNote = {
      id: `pnote-${Date.now()}`,
      author: 'Admin Operations (Demo)',
      createdAt: `Today · ${new Date().toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      })}`,
      text,
    }

    setPickups((prev) =>
      prev.map((item) =>
        item.id === targetPickup.id
          ? { ...item, adminNotes: [...item.adminNotes, newNote] }
          : item,
      ),
    )
    setNotePickup(null)
    setFeedbackBanner({
      title: `Monitoring note added to ${targetPickup.id} (Demo only)`,
      message:
        'Saved in local demo state. Exact donor address privacy and transportation settings remain protected.',
    })
  }

  return (
    <div className="space-y-6 pb-10">
      <PageHeading
        eyebrow="Admin Workspace"
        title="Pickup Monitoring"
        subtitle="Monitor food collection, delivery, and successful handovers."
        onBack={() => navigate('/admin/dashboard')}
        backLabel="Back to Admin Overview"
        actions={
          <Badge variant="warning" size="sm">
            Demo Data Only
          </Badge>
        }
      />

      {/* Demo & Privacy Notice */}
      <div className="flex items-start gap-3 rounded-2xl border border-brand-yellow bg-brand-yellow/45 px-4 py-3 text-xs text-brand-forest sm:text-sm">
        <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
        <p>
          <strong>Pickup Oversight &amp; Address Privacy (Demo):</strong> Exact donor street
          addresses remain hidden in general monitoring views. Donor transportation arrangements are
          read-only, and all statuses shown here use sample frontend data only.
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

      {/* Six Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <AdminSummaryCard
          icon={Truck}
          label="Total Pickups"
          value={`${summaryCounts.total} (Demo)`}
          note="Sample count"
          tint="bg-brand-cream border-brand-border"
        />
        <AdminSummaryCard
          icon={CalendarClock}
          label="Scheduled Pickups"
          value={`${summaryCounts.scheduled} (Demo)`}
          note="Includes Ready for Collection"
          tint="bg-brand-sage/55 border-brand-primary/20"
        />
        <AdminSummaryCard
          icon={Clock}
          label="In Progress"
          value={`${summaryCounts.inProgress} (Demo)`}
          note="Sample count"
          tint="bg-white border-brand-border"
        />
        <AdminSummaryCard
          icon={CheckCircle2}
          label="Successfully Completed"
          value={`${summaryCounts.completed} (Demo)`}
          note="Sample count"
          tint="bg-brand-sage/45 border-brand-primary/20"
        />
        <AdminSummaryCard
          icon={AlertTriangle}
          label="Delayed Pickups"
          value={`${summaryCounts.delayed} (Demo)`}
          note="Sample count"
          tint="bg-brand-yellow/45 border-brand-yellow"
        />
        <AdminSummaryCard
          icon={ShieldAlert}
          label="Disputed Pickups"
          value={`${summaryCounts.disputed} (Demo)`}
          note="Sample count"
          tint="bg-white border-brand-border"
        />
      </div>

      {/* Filters Card */}
      <Card
        title="Filter Pickups"
        subtitle="Filter sample food collections and deliveries by status, transportation mode, or date."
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
        <div className="grid gap-4 sm:grid-cols-3">
          <Select
            label="Pickup Status"
            value={statusFilter}
            onChange={handleFilterChange(setStatusFilter)}
            options={ADMIN_PICKUP_STATUS_OPTIONS}
          />
          <Select
            label="Transportation Arrangement"
            value={transportFilter}
            onChange={handleFilterChange(setTransportFilter)}
            options={ADMIN_PICKUP_TRANSPORT_OPTIONS}
          />
          <Input
            label="Pickup Date"
            type="date"
            value={dateFilter}
            onChange={handleFilterChange(setDateFilter)}
          />
        </div>
      </Card>

      {/* Pickup Monitoring Table */}
      <Card
        title="Pickup & Handover Schedule (Sample Data)"
        subtitle={`Showing ${filteredPickups.length} matching sample pickup${
          filteredPickups.length === 1 ? '' : 's'
        }`}
        padding="none"
      >
        {filteredPickups.length === 0 ? (
          <div className="p-6">
            <EmptyState
              icon={<Truck className="h-7 w-7 text-brand-primary" aria-hidden="true" />}
              title="No sample pickups match your filters"
              description="Try clearing the status, transport arrangement, or date filters to view sample pickups."
              action={
                <Button variant="secondary" size="sm" onClick={handleResetFilters}>
                  Reset Filters
                </Button>
              }
            />
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[1160px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-brand-border bg-brand-cream/75 text-xs font-bold uppercase tracking-wider text-brand-muted">
                    <th className="px-4 py-3.5">Pickup ID</th>
                    <th className="px-4 py-3.5">Donation Name</th>
                    <th className="px-4 py-3.5">Donor</th>
                    <th className="px-4 py-3.5">Receiver Organization</th>
                    <th className="px-4 py-3.5">Allocated Quantity</th>
                    <th className="px-4 py-3.5">Pickup Date</th>
                    <th className="px-4 py-3.5">Scheduled Time</th>
                    <th className="px-4 py-3.5">Transportation Arrangement</th>
                    <th className="px-4 py-3.5">Pickup Status</th>
                    <th className="px-4 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-brand-border bg-white">
                  {paginatedPickups.map((item) => (
                    <tr
                      key={item.id}
                      className={`transition-colors hover:bg-brand-cream/40 ${
                        item.pickupStatus === 'Disputed' ? 'bg-red-50/35' : ''
                      }`}
                    >
                      <td className="px-4 py-3.5 whitespace-nowrap font-bold text-brand-forest">
                        {item.id}
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="font-semibold text-brand-text">
                          {item.donationName}
                        </p>
                        <p className="text-xs text-brand-muted">
                          {item.foodCategory}
                        </p>
                      </td>
                      <td className="px-4 py-3.5 text-xs font-medium text-brand-text sm:text-sm">
                        {item.donorName}
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="font-medium text-brand-text">
                          {item.receiverName}
                        </p>
                        <p className="text-xs text-brand-muted">
                          {item.receiverType}
                        </p>
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap font-semibold text-brand-forest">
                        {item.allocatedQuantity}
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap text-xs text-brand-muted sm:text-sm">
                        {item.pickupDate}
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap text-xs text-brand-muted sm:text-sm">
                        {item.scheduledTime}
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <Badge variant="neutral" size="sm">
                          {item.transportationArrangement}
                        </Badge>
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <Badge
                          variant={PICKUP_STATUS_BADGE[item.pickupStatus] || 'neutral'}
                          size="sm"
                          dot
                        >
                          {item.pickupStatus}
                        </Badge>
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex items-center justify-end gap-1.5">
                          <Button
                            variant="outline"
                            size="sm"
                            leftIcon={<Eye className="h-3.5 w-3.5" />}
                            onClick={() => setViewingPickup(item)}
                          >
                            View Details
                          </Button>
                          <Button
                            variant="secondary"
                            size="sm"
                            leftIcon={<StickyNote className="h-3.5 w-3.5" />}
                            onClick={() => setNotePickup(item)}
                          >
                            Note
                            {item.adminNotes.length > 0
                              ? ` (${item.adminNotes.length})`
                              : ''}
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination Footer */}
            <div className="flex flex-col gap-3 border-t border-brand-border bg-brand-cream/40 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs text-brand-muted sm:text-sm">
                Showing{' '}
                <strong className="text-brand-text">
                  {startIndex + 1}–{Math.min(startIndex + PAGE_SIZE, filteredPickups.length)}
                </strong>{' '}
                of <strong className="text-brand-text">{filteredPickups.length}</strong> sample
                pickups
              </p>

              <div className="flex items-center gap-1.5">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={safePage <= 1}
                  leftIcon={<ChevronLeft className="h-4 w-4" />}
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                >
                  Previous
                </Button>

                {Array.from({ length: totalPages }, (_, idx) => idx + 1).map((pageNum) => (
                  <button
                    key={pageNum}
                    type="button"
                    aria-current={pageNum === safePage ? 'page' : undefined}
                    onClick={() => setCurrentPage(pageNum)}
                    className={`h-8 min-w-8 rounded-lg px-2.5 text-xs font-semibold transition-colors cursor-pointer ${
                      pageNum === safePage
                        ? 'bg-brand-primary text-white shadow-xs'
                        : 'border border-brand-border bg-white text-brand-text hover:bg-brand-surface'
                    }`}
                  >
                    {pageNum}
                  </button>
                ))}

                <Button
                  variant="outline"
                  size="sm"
                  disabled={safePage >= totalPages}
                  rightIcon={<ChevronRight className="h-4 w-4" />}
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                >
                  Next
                </Button>
              </div>
            </div>
          </>
        )}
      </Card>

      {/* Pickup Details Modal */}
      <PickupMonitorDetailsModal
        pickup={viewingPickup}
        isOpen={Boolean(viewingPickup)}
        onClose={() => setViewingPickup(null)}
        onAddNote={(p) => setNotePickup(p)}
      />

      {/* Add Monitoring Note Modal */}
      <PickupIssueNoteModal
        key={notePickup?.id || 'pickup-note-closed'}
        pickup={notePickup}
        isOpen={Boolean(notePickup)}
        onClose={() => setNotePickup(null)}
        onSaveNote={handleSaveMonitoringNote}
      />
    </div>
  )
}
