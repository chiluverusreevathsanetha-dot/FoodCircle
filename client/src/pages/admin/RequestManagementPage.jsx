import { useMemo, useState } from 'react'
import { useNavigate, useOutletContext } from 'react-router-dom'
import {
  Ban,
  Building2,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Clock,
  Eye,
  Flag,
  Package,
  RotateCcw,
  Scale,
  ShieldAlert,
  StickyNote,
  ThumbsUp,
  XCircle,
} from 'lucide-react'
import {
  AdminSummaryCard,
  RequestMonitorDetailsModal,
  RequestNoteFlagModal,
  RequestRelatedModal,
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
  ADMIN_FLAG_FILTER_OPTIONS,
  ADMIN_REQUEST_STATUS_OPTIONS,
  DEMO_ADMIN_REQUESTS,
} from '../../data/adminRequestsData.js'

const PAGE_SIZE = 5

const REQUEST_STATUS_BADGE = {
  Pending: 'warning',
  Approved: 'success',
  'Partially Allocated': 'primary',
  Rejected: 'danger',
  Cancelled: 'neutral',
  Completed: 'success',
  Expired: 'danger',
}

/**
 * ShareBite Admin Request Management page for monitoring food requests and allocation fairness.
 */
export default function RequestManagementPage() {
  const navigate = useNavigate()
  const { headerSearch = '', setHeaderSearch } = useOutletContext() || {}

  const [requests, setRequests] = useState(DEMO_ADMIN_REQUESTS)
  const [statusFilter, setStatusFilter] = useState('All')
  const [dateFilter, setDateFilter] = useState('')
  const [orgFilter, setOrgFilter] = useState('All')
  const [flagFilter, setFlagFilter] = useState('All')
  const [currentPage, setCurrentPage] = useState(1)

  const [viewingRequest, setViewingRequest] = useState(null)
  const [relatedView, setRelatedView] = useState(null)
  const [actionModal, setActionModal] = useState(null)
  const [feedbackBanner, setFeedbackBanner] = useState(null)

  const receiverOrgOptions = useMemo(() => {
    const uniqueNames = Array.from(
      new Set(requests.map((item) => item.receiverOrg.name)),
    )
    return [
      { value: 'All', label: 'All Receiver Organizations' },
      ...uniqueNames.map((name) => ({ value: name, label: name })),
    ]
  }, [requests])

  const summaryCounts = useMemo(() => {
    return {
      total: requests.length,
      pending: requests.filter((r) => r.requestStatus === 'Pending').length,
      approved: requests.filter(
        (r) =>
          r.requestStatus === 'Approved' ||
          r.requestStatus === 'Partially Allocated',
      ).length,
      rejected: requests.filter((r) => r.requestStatus === 'Rejected').length,
      cancelled: requests.filter((r) => r.requestStatus === 'Cancelled').length,
      completed: requests.filter((r) => r.requestStatus === 'Completed').length,
    }
  }, [requests])

  const filteredRequests = useMemo(() => {
    const query = headerSearch.trim().toLowerCase()
    return requests.filter((req) => {
      if (query) {
        const matchesId = req.id.toLowerCase().includes(query)
        const matchesFood = req.donation.title.toLowerCase().includes(query)
        const matchesOrg = req.receiverOrg.name.toLowerCase().includes(query)
        if (!matchesId && !matchesFood && !matchesOrg) return false
      }
      if (statusFilter !== 'All' && req.requestStatus !== statusFilter) {
        return false
      }
      if (dateFilter && req.requestDate !== dateFilter) {
        return false
      }
      if (orgFilter !== 'All' && req.receiverOrg.name !== orgFilter) {
        return false
      }
      if (flagFilter === 'Flagged' && !req.flagged) {
        return false
      }
      if (flagFilter === 'Unflagged' && req.flagged) {
        return false
      }
      return true
    })
  }, [requests, headerSearch, statusFilter, dateFilter, orgFilter, flagFilter])

  const totalPages = Math.max(1, Math.ceil(filteredRequests.length / PAGE_SIZE))
  const safePage = Math.min(currentPage, totalPages)
  const startIndex = (safePage - 1) * PAGE_SIZE
  const paginatedRequests = filteredRequests.slice(startIndex, startIndex + PAGE_SIZE)

  const hasActiveFilters =
    Boolean(headerSearch.trim()) ||
    statusFilter !== 'All' ||
    Boolean(dateFilter) ||
    orgFilter !== 'All' ||
    flagFilter !== 'All'

  const handleResetFilters = () => {
    setHeaderSearch?.('')
    setStatusFilter('All')
    setDateFilter('')
    setOrgFilter('All')
    setFlagFilter('All')
    setCurrentPage(1)
  }

  const handleFilterChange = (setter) => (event) => {
    setter(event.target.value)
    setCurrentPage(1)
  }

  const handleSubmitNote = (targetRequest, noteText) => {
    const nowLabel = `Today · ${new Date().toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    })}`

    const newNote = {
      id: `note-${Date.now()}`,
      author: 'Admin Reviewer (Demo)',
      createdAt: nowLabel,
      text: noteText,
    }

    setRequests((prev) =>
      prev.map((item) =>
        item.id === targetRequest.id
          ? { ...item, adminNotes: [...item.adminNotes, newNote] }
          : item,
      ),
    )
    setActionModal(null)
    setFeedbackBanner({
      title: `Admin note added to ${targetRequest.id} (Demo only)`,
      message:
        'Saved in local preview state. Donor allocation choices and reservation state remain untouched.',
    })
  }

  const handleSubmitFlag = (targetRequest, reasonText) => {
    const nextFlagged = !targetRequest.flagged

    setRequests((prev) =>
      prev.map((item) =>
        item.id === targetRequest.id
          ? {
              ...item,
              flagged: nextFlagged,
              flagReason: nextFlagged ? reasonText : '',
            }
          : item,
      ),
    )
    setActionModal(null)
    setFeedbackBanner({
      title: nextFlagged
        ? `Request ${targetRequest.id} flagged for review (Demo only)`
        : `Flag cleared on ${targetRequest.id} (Demo only)`,
      message: nextFlagged
        ? `Marked for oversight check ("${reasonText}"). Donor allocation control was not modified.`
        : 'Removed review flag in local sample state.',
    })
  }

  return (
    <div className="space-y-6 pb-10">
      <PageHeading
        eyebrow="Admin Workspace"
        title="Request Management"
        subtitle="Monitor food requests and oversee fair food allocation."
        onBack={() => navigate('/admin/dashboard')}
        backLabel="Back to Admin Overview"
        actions={
          <Badge variant="warning" size="sm">
            Demo Data Only
          </Badge>
        }
      />

      {/* Governance & Monitoring Notice */}
      <div className="flex items-start gap-3 rounded-2xl border border-brand-yellow bg-brand-yellow/45 px-4 py-3 text-xs text-brand-forest sm:text-sm">
        <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
        <p>
          <strong>Oversight Role (Demo):</strong> Administrators monitor requests, split
          allocations, and flags for fairness—without requesting food or overriding a donor&apos;s
          decision to accept a single receiver or split quantities across organizations.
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
          icon={ClipboardList}
          label="Total Requests"
          value={`${summaryCounts.total} (Demo)`}
          note="Sample count"
          tint="bg-brand-cream border-brand-border"
        />
        <AdminSummaryCard
          icon={Clock}
          label="Pending Requests"
          value={`${summaryCounts.pending} (Demo)`}
          note="Sample count"
          tint="bg-brand-yellow/45 border-brand-yellow"
        />
        <AdminSummaryCard
          icon={ThumbsUp}
          label="Approved Requests"
          value={`${summaryCounts.approved} (Demo)`}
          note="Includes partial splits"
          tint="bg-brand-sage/55 border-brand-primary/20"
        />
        <AdminSummaryCard
          icon={XCircle}
          label="Rejected Requests"
          value={`${summaryCounts.rejected} (Demo)`}
          note="Sample count"
          tint="bg-white border-brand-border"
        />
        <AdminSummaryCard
          icon={Ban}
          label="Cancelled Requests"
          value={`${summaryCounts.cancelled} (Demo)`}
          note="Sample count"
          tint="bg-white border-brand-border"
        />
        <AdminSummaryCard
          icon={CheckCircle2}
          label="Completed Requests"
          value={`${summaryCounts.completed} (Demo)`}
          note="Sample count"
          tint="bg-brand-sage/45 border-brand-primary/20"
        />
      </div>

      {/* Filters Card */}
      <Card
        title="Filter Requests"
        subtitle="Filter sample requests by status, submission date, receiver organization, or oversight flags."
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
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Select
            label="Request Status"
            value={statusFilter}
            onChange={handleFilterChange(setStatusFilter)}
            options={ADMIN_REQUEST_STATUS_OPTIONS}
          />
          <Input
            label="Date"
            type="date"
            value={dateFilter}
            onChange={handleFilterChange(setDateFilter)}
          />
          <Select
            label="Receiver Organization"
            value={orgFilter}
            onChange={handleFilterChange(setOrgFilter)}
            options={receiverOrgOptions}
          />
          <Select
            label="Flagged Requests"
            value={flagFilter}
            onChange={handleFilterChange(setFlagFilter)}
            options={ADMIN_FLAG_FILTER_OPTIONS}
          />
        </div>
      </Card>

      {/* Request Management Table */}
      <Card
        title="Food Requests Directory (Sample Data)"
        subtitle={`Showing ${filteredRequests.length} matching sample request${
          filteredRequests.length === 1 ? '' : 's'
        }`}
        padding="none"
      >
        {filteredRequests.length === 0 ? (
          <div className="p-6">
            <EmptyState
              icon={<ClipboardList className="h-7 w-7 text-brand-primary" aria-hidden="true" />}
              title="No sample requests match your filters"
              description="Try clearing the date, status, organization, or flag filters to view sample requests."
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
              <table className="w-full min-w-[1140px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-brand-border bg-brand-cream/75 text-xs font-bold uppercase tracking-wider text-brand-muted">
                    <th className="px-4 py-3.5">Request ID</th>
                    <th className="px-4 py-3.5">Food Donation</th>
                    <th className="px-4 py-3.5">Receiver Organization</th>
                    <th className="px-4 py-3.5">Requested Quantity</th>
                    <th className="px-4 py-3.5">Beneficiary Count</th>
                    <th className="px-4 py-3.5">Request Date</th>
                    <th className="px-4 py-3.5">Preferred Pickup Time</th>
                    <th className="px-4 py-3.5">Request Status</th>
                    <th className="px-4 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-brand-border bg-white">
                  {paginatedRequests.map((req) => (
                    <tr
                      key={req.id}
                      className={`transition-colors hover:bg-brand-cream/40 ${
                        req.flagged ? 'bg-amber-50/40' : ''
                      }`}
                    >
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <p className="font-bold text-brand-forest">{req.id}</p>
                        {req.flagged && (
                          <Badge
                            variant="danger"
                            size="sm"
                            icon={<Flag className="h-3 w-3" />}
                            className="mt-1"
                          >
                            Flagged
                          </Badge>
                        )}
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="font-semibold text-brand-text">
                          {req.donation.title}
                        </p>
                        <p className="text-xs text-brand-muted">
                          {req.donation.donorName} · {req.donation.category}
                        </p>
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="font-medium text-brand-text">
                          {req.receiverOrg.name}
                        </p>
                        <p className="text-xs text-brand-muted">
                          {req.receiverOrg.type}
                        </p>
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <p className="font-semibold text-brand-text">
                          {req.requestedQuantity}
                        </p>
                        {req.requestStatus === 'Partially Allocated' && (
                          <p className="text-xs font-medium text-brand-forest">
                            Allocated: {req.allocatedQuantity}
                          </p>
                        )}
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap text-xs text-brand-muted sm:text-sm">
                        {req.beneficiaryCount} beneficiaries
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap text-xs text-brand-muted sm:text-sm">
                        {req.requestDate}
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap text-xs text-brand-muted sm:text-sm">
                        {req.preferredPickupTime}
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <Badge
                          variant={REQUEST_STATUS_BADGE[req.requestStatus] || 'neutral'}
                          size="sm"
                          dot
                        >
                          {req.requestStatus}
                        </Badge>
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex flex-wrap items-center justify-end gap-1">
                          <Button
                            variant="ghost"
                            size="sm"
                            title="View Request"
                            aria-label={`View request ${req.id}`}
                            onClick={() => setViewingRequest(req)}
                          >
                            <Eye className="h-4 w-4" aria-hidden="true" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            title="View Donation"
                            aria-label={`View donation for ${req.id}`}
                            onClick={() =>
                              setRelatedView({ request: req, viewMode: 'donation' })
                            }
                          >
                            <Package className="h-4 w-4" aria-hidden="true" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            title="View Receiver Organization"
                            aria-label={`View receiver organization for ${req.id}`}
                            onClick={() =>
                              setRelatedView({ request: req, viewMode: 'organization' })
                            }
                          >
                            <Building2 className="h-4 w-4" aria-hidden="true" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            title="View Allocation Details"
                            aria-label={`View allocation details for ${req.id}`}
                            onClick={() =>
                              setRelatedView({ request: req, viewMode: 'allocation' })
                            }
                          >
                            <Scale className="h-4 w-4" aria-hidden="true" />
                          </Button>
                          <Button
                            variant={req.flagged ? 'outline' : 'ghost'}
                            size="sm"
                            title={req.flagged ? 'Clear Flag' : 'Flag Request'}
                            aria-label={
                              req.flagged
                                ? `Clear flag on ${req.id}`
                                : `Flag request ${req.id}`
                            }
                            onClick={() => setActionModal({ request: req, mode: 'flag' })}
                          >
                            <Flag
                              className={`h-4 w-4 ${
                                req.flagged ? 'text-red-600' : 'text-brand-muted'
                              }`}
                              aria-hidden="true"
                            />
                          </Button>
                          <Button
                            variant="secondary"
                            size="sm"
                            leftIcon={<StickyNote className="h-3.5 w-3.5" />}
                            onClick={() => setActionModal({ request: req, mode: 'note' })}
                          >
                            Note
                            {req.adminNotes.length > 0
                              ? ` (${req.adminNotes.length})`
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
                  {startIndex + 1}–{Math.min(startIndex + PAGE_SIZE, filteredRequests.length)}
                </strong>{' '}
                of <strong className="text-brand-text">{filteredRequests.length}</strong> sample
                requests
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

      {/* Full Request Monitoring Details Modal */}
      <RequestMonitorDetailsModal
        request={viewingRequest}
        isOpen={Boolean(viewingRequest)}
        onClose={() => setViewingRequest(null)}
        onOpenNote={(req) => setActionModal({ request: req, mode: 'note' })}
        onToggleFlag={(req) => setActionModal({ request: req, mode: 'flag' })}
      />

      {/* View Donation / Receiver Organization / Allocation Details Snapshot Modal */}
      <RequestRelatedModal
        request={relatedView?.request || null}
        viewMode={relatedView?.viewMode || null}
        isOpen={Boolean(relatedView)}
        onClose={() => setRelatedView(null)}
      />

      {/* Add Admin Note / Flag Request Modal */}
      <RequestNoteFlagModal
        key={
          actionModal
            ? `${actionModal.request.id}-${actionModal.mode}`
            : 'req-action-closed'
        }
        request={actionModal?.request || null}
        mode={actionModal?.mode || null}
        isOpen={Boolean(actionModal)}
        onClose={() => setActionModal(null)}
        onSubmitNote={handleSubmitNote}
        onSubmitFlag={handleSubmitFlag}
      />
    </div>
  )
}
