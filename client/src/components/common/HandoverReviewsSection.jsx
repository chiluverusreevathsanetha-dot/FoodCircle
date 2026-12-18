import { useCallback, useEffect, useState } from 'react'
import {
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  Package,
  RefreshCw,
  Star,
} from 'lucide-react'
import Badge from './Badge.jsx'
import Button from './Button.jsx'
import Card from './Card.jsx'
import EmptyState from './EmptyState.jsx'
import LoadingSpinner from './LoadingSpinner.jsx'
import { fetchMyReceivedReviews, fetchMySubmittedReviews } from '../../services'
import { formatDateTimeLabel } from '../../utils'

const PAGE_LIMIT = 6

/**
 * Displays authenticated user's received rating summary + received & submitted handover reviews.
 */
export default function HandoverReviewsSection() {
  const [activeTab, setActiveTab] = useState('received') // 'received' | 'submitted'
  const [page, setPage] = useState(1)
  const [summary, setSummary] = useState({
    averageRating: 0,
    totalReviews: 0,
    ratingDistribution: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 },
  })
  const [reviews, setReviews] = useState([])
  const [pagination, setPagination] = useState({
    page: 1,
    limit: PAGE_LIMIT,
    total: 0,
    totalPages: 0,
    hasNextPage: false,
    hasPrevPage: false,
  })
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')

  const loadReviews = useCallback(async () => {
    setIsLoading(true)
    setError('')
    try {
      const [receivedRes, submittedRes] = await Promise.all([
        fetchMyReceivedReviews({
          page: activeTab === 'received' ? page : 1,
          limit: PAGE_LIMIT,
        }),
        activeTab === 'submitted'
          ? fetchMySubmittedReviews({ page, limit: PAGE_LIMIT })
          : Promise.resolve(null),
      ])

      if (receivedRes?.summary) {
        setSummary(receivedRes.summary)
      }

      if (activeTab === 'received') {
        setReviews(
          Array.isArray(receivedRes?.reviews) ? receivedRes.reviews : [],
        )
        setPagination(
          receivedRes?.pagination || {
            page,
            limit: PAGE_LIMIT,
            total: 0,
            totalPages: 0,
            hasNextPage: false,
            hasPrevPage: false,
          },
        )
      } else {
        setReviews(
          Array.isArray(submittedRes?.reviews) ? submittedRes.reviews : [],
        )
        setPagination(
          submittedRes?.pagination || {
            page,
            limit: PAGE_LIMIT,
            total: 0,
            totalPages: 0,
            hasNextPage: false,
            hasPrevPage: false,
          },
        )
      }
    } catch (err) {
      setError(err?.message || 'Unable to load handover reviews right now.')
    } finally {
      setIsLoading(false)
    }
  }, [activeTab, page])

  useEffect(() => {
    let active = true
    Promise.resolve().then(() => {
      if (active) loadReviews()
    })
    return () => {
      active = false
    }
  }, [loadReviews])

  return (
    <Card
      title="Handover Ratings & Reviews"
      subtitle="Verified feedback collected after completed two-party handovers"
      headerAction={
        <Button
          variant="outline"
          size="sm"
          leftIcon={<RefreshCw className="h-3.5 w-3.5" />}
          onClick={loadReviews}
        >
          Refresh
        </Button>
      }
    >
      <div className="space-y-5">
        {/* Summary Strip */}
        <div className="grid gap-4 rounded-2xl border border-brand-border bg-brand-cream/55 p-4 sm:grid-cols-12">
          <div className="flex flex-col justify-center sm:col-span-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-brand-muted">
              Community Rating
            </p>
            <div className="mt-1 flex items-baseline gap-2">
              <span className="text-3xl font-bold tabular-nums text-brand-forest">
                {summary.totalReviews > 0 ? summary.averageRating.toFixed(1) : '—'}
              </span>
              <span className="inline-flex items-center gap-1 text-xs font-medium text-brand-muted">
                <Star className="h-4 w-4 fill-amber-400 text-amber-500" aria-hidden="true" />
                {summary.totalReviews} review{summary.totalReviews === 1 ? '' : 's'}
              </span>
            </div>
          </div>

          <div className="space-y-1 sm:col-span-8">
            {[5, 4, 3, 2, 1].map((star) => {
              const count = summary.ratingDistribution?.[star] || 0
              const pct =
                summary.totalReviews > 0
                  ? Math.round((count / summary.totalReviews) * 100)
                  : 0
              return (
                <div key={star} className="flex items-center gap-2 text-xs">
                  <span className="w-8 font-medium text-brand-muted tabular-nums">
                    {star}★
                  </span>
                  <div className="h-2 flex-1 overflow-hidden rounded-full bg-brand-cream">
                    <div
                      className="h-full rounded-full bg-brand-primary transition-all"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <span className="w-7 text-right text-brand-muted tabular-nums">
                    {count}
                  </span>
                </div>
              )
            })}
          </div>
        </div>

        {/* Tabs */}
        <div role="tablist" className="flex flex-wrap gap-2">
          {[
            { id: 'received', label: 'Reviews Received' },
            { id: 'submitted', label: 'Reviews Submitted' },
          ].map((tab) => {
            const selected = activeTab === tab.id
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => {
                  setActiveTab(tab.id)
                  setPage(1)
                }}
                className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer sm:text-sm ${
                  selected
                    ? 'border-brand-primary bg-brand-primary text-white shadow-xs'
                    : 'border-brand-border bg-white text-brand-text hover:bg-brand-cream'
                }`}
              >
                {tab.label}
              </button>
            )
          })}
        </div>

        {/* List */}
        {isLoading ? (
          <div className="py-8">
            <LoadingSpinner size="md" label="Loading handover reviews..." />
          </div>
        ) : error ? (
          <EmptyState
            icon={<AlertCircle className="h-6 w-6 text-red-600" aria-hidden="true" />}
            title="Unable to load reviews"
            description={error}
            action={
              <Button variant="outline" size="sm" onClick={loadReviews}>
                Retry
              </Button>
            }
          />
        ) : reviews.length === 0 ? (
          <EmptyState
            icon={<Star className="h-6 w-6 text-brand-primary" aria-hidden="true" />}
            title={
              activeTab === 'received'
                ? 'No reviews received yet'
                : 'No reviews submitted yet'
            }
            description={
              activeTab === 'received'
                ? 'Reviews left by partner organizations after completed handovers will appear here.'
                : 'Once a two-party handover is completed, use Leave Review on a completed pickup or request.'
            }
          />
        ) : (
          <div className="space-y-3">
            {reviews.map((rev) => {
              const partner =
                activeTab === 'received' ? rev.reviewer : rev.reviewee
              const partnerName =
                partner?.organizationName ||
                partner?.displayName ||
                partner?.fullName ||
                'Community Partner'

              return (
                <div
                  key={rev.id}
                  className="rounded-2xl border border-brand-border bg-white p-4 space-y-2"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="space-y-0.5">
                      <p className="text-sm font-bold text-brand-forest">
                        {partnerName}
                      </p>
                      {rev.donation?.foodName && (
                        <p className="inline-flex items-center gap-1 text-xs text-brand-muted">
                          <Package className="h-3.5 w-3.5 text-brand-primary" aria-hidden="true" />
                          <span>{rev.donation.foodName}</span>
                        </p>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant="success" size="sm">
                        {rev.rating} / 5 ★
                      </Badge>
                      {rev.moderationStatus && rev.moderationStatus !== 'visible' && (
                        <Badge variant="warning" size="sm">
                          {rev.moderationStatus}
                        </Badge>
                      )}
                    </div>
                  </div>

                  {rev.comment && (
                    <p className="text-xs leading-5 text-brand-text sm:text-sm">
                      &ldquo;{rev.comment}&rdquo;
                    </p>
                  )}

                  <p className="text-[11px] text-brand-muted">
                    {formatDateTimeLabel(rev.createdAt)}
                  </p>
                </div>
              )
            })}

            {pagination.totalPages > 1 && (
              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 text-xs text-brand-muted">
                <span>
                  Page {pagination.page} of {pagination.totalPages}
                </span>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={!pagination.hasPrevPage}
                    leftIcon={<ChevronLeft className="h-3.5 w-3.5" />}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                  >
                    Previous
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={!pagination.hasNextPage}
                    rightIcon={<ChevronRight className="h-3.5 w-3.5" />}
                    onClick={() => setPage((p) => p + 1)}
                  >
                    Next
                  </Button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </Card>
  )
}
