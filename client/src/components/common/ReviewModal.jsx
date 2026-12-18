import { useState } from 'react'
import { Building2, Package, Star } from 'lucide-react'
import Badge from './Badge.jsx'
import Button from './Button.jsx'
import Modal from './Modal.jsx'
import Textarea from './Textarea.jsx'
import { submitHandoverReview } from '../../services'

const STAR_OPTIONS = [1, 2, 3, 4, 5]

/**
 * Interactive handover review modal backed by POST /api/v1/reviews.
 * Enforces whole-number 1-5 rating and displays backend eligibility/duplicate guards.
 */
export default function ReviewModal({
  requestId,
  donationName = '',
  counterpartName = '',
  role = 'donor',
  isOpen,
  onClose,
  onSubmitted,
}) {
  const [rating, setRating] = useState(5)
  const [comment, setComment] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState('')

  if (!requestId) return null

  const directionLabel =
    role === 'donor' ? 'Review Receiving Organization' : 'Review Food Donor'

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (isSubmitting) return

    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      setError('Please select a star rating between 1 and 5.')
      return
    }
    if (comment.trim().length > 1000) {
      setError('Written feedback cannot exceed 1000 characters.')
      return
    }

    setError('')
    setIsSubmitting(true)
    try {
      const response = await submitHandoverReview({
        requestId,
        rating,
        comment: comment.trim(),
      })
      onSubmitted?.(response)
      onClose()
    } catch (apiError) {
      setError(
        apiError?.message ||
          'Unable to submit handover review right now. Please try again.',
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={isSubmitting ? () => {} : onClose}
      title={directionLabel}
      description="Share honest feedback after this completed two-party food handover."
      size="md"
      footer={
        <>
          <Button variant="outline" disabled={isSubmitting} onClick={onClose}>
            Cancel
          </Button>
          <Button
            type="submit"
            form="handover-review-form"
            variant="primary"
            isLoading={isSubmitting}
          >
            Submit Review
          </Button>
        </>
      }
    >
      <form
        id="handover-review-form"
        onSubmit={handleSubmit}
        noValidate
        className="space-y-4"
      >
        <div className="space-y-1.5 rounded-2xl border border-brand-border bg-brand-cream/70 p-3.5 text-xs sm:text-sm">
          <p className="flex items-center gap-2 font-semibold text-brand-forest">
            <Package className="h-4 w-4 shrink-0 text-brand-primary" aria-hidden="true" />
            <span>{donationName || 'Completed Food Handover'}</span>
          </p>
          {counterpartName && (
            <p className="flex items-center gap-2 text-xs text-brand-muted">
              <Building2 className="h-3.5 w-3.5 shrink-0 text-brand-primary" aria-hidden="true" />
              <span>Partner: {counterpartName}</span>
            </p>
          )}
          <div className="pt-1">
            <Badge variant="success" size="sm">
              Eligible Completed Handover
            </Badge>
          </div>
        </div>

        <div className="space-y-2">
          <span className="block text-sm font-semibold text-brand-text">
            Overall Rating (1 to 5 Stars)
          </span>
          <div
            role="group"
            aria-label="Select rating from 1 to 5 stars"
            className="flex items-center gap-2"
          >
            {STAR_OPTIONS.map((value) => {
              const active = value <= rating
              return (
                <button
                  key={value}
                  type="button"
                  aria-pressed={rating === value}
                  aria-label={`${value} star${value === 1 ? '' : 's'}`}
                  onClick={() => {
                    setRating(value)
                    if (error) setError('')
                  }}
                  className={`flex h-11 w-11 items-center justify-center rounded-xl border transition-colors cursor-pointer ${
                    active
                      ? 'border-amber-400 bg-amber-50 text-amber-500'
                      : 'border-brand-border bg-white text-brand-muted hover:bg-brand-cream'
                  }`}
                >
                  <Star
                    className={`h-5 w-5 ${active ? 'fill-amber-400' : ''}`}
                    aria-hidden="true"
                  />
                </button>
              )
            })}
            <span className="ml-2 text-sm font-bold text-brand-forest">
              {rating} / 5
            </span>
          </div>
        </div>

        <Textarea
          label="Written Feedback (Optional)"
          rows={3}
          placeholder="Comment on punctuality, packaging/freshness, or handover communication..."
          value={comment}
          onChange={(event) => {
            setComment(event.target.value)
            if (error) setError('')
          }}
        />

        {error && (
          <p className="text-xs font-medium text-red-600" role="alert">
            {error}
          </p>
        )}
      </form>
    </Modal>
  )
}
