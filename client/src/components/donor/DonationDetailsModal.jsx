import {
  AlertCircle,
  Calendar,
  Clock,
  MapPin,
  Package,
  ShieldCheck,
  Truck,
} from 'lucide-react'
import { Badge, Button, LoadingSpinner, Modal } from '../common'
import {
  formatCategoryLabel,
  formatFoodTypeLabel,
  formatPickupWindow,
  formatTransportLabel,
  formatUnitLabel,
  getDonationStatusMeta,
  getDonationThumbnail,
} from '../../services'
import { formatDateTimeLabel } from '../../utils'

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
 * Modal displaying live backend details for a single donor food donation.
 */
export default function DonationDetailsModal({
  donation,
  isOpen,
  isLoading = false,
  error = '',
  onRetry,
  onClose,
  onEdit,
  onManageRequests,
}) {
  if (!isOpen) return null

  const statusMeta = donation ? getDonationStatusMeta(donation.status) : null
  const isEditable = Boolean(statusMeta?.editable)
  const unitLabel = donation ? formatUnitLabel(donation.unit) : ''
  const allergensList = Array.isArray(donation?.allergens)
    ? donation.allergens.filter(Boolean)
    : []

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={donation?.foodName || 'Donation Details'}
      description={
        donation
          ? `Published ${formatCreatedDate(donation.createdAt)}`
          : 'Loading donation record...'
      }
      size="lg"
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>
          {donation && isEditable && (
            <Button
              variant="secondary"
              onClick={() => {
                onClose()
                onEdit?.(donation)
              }}
            >
              Edit Donation
            </Button>
          )}
          {donation && (
            <Button
              variant="primary"
              onClick={() => {
                onClose()
                onManageRequests?.(donation)
              }}
            >
              Manage Requests
            </Button>
          )}
        </>
      }
    >
      {isLoading ? (
        <div className="flex flex-col items-center justify-center py-10 gap-3">
          <LoadingSpinner size="lg" label="Loading donation details..." />
          <p className="text-xs text-brand-muted">
            Fetching latest donation record from FoodCircle...
          </p>
        </div>
      ) : error ? (
        <div className="space-y-4 py-4 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-600">
            <AlertCircle className="h-6 w-6" aria-hidden="true" />
          </div>
          <p className="text-sm font-medium text-red-700" role="alert">
            {error}
          </p>
          {onRetry && (
            <Button variant="outline" size="sm" onClick={onRetry}>
              Retry
            </Button>
          )}
        </div>
      ) : donation ? (
        <div className="space-y-5">
          <div className="overflow-hidden rounded-2xl border border-brand-border">
            <img
              src={getDonationThumbnail(donation)}
              alt={donation.foodName}
              className="aspect-16/9 w-full object-cover"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Badge variant={statusMeta.badgeVariant} dot>
              {statusMeta.label}
            </Badge>
            <Badge variant="neutral">
              {formatCategoryLabel(donation.category)}
            </Badge>
            <Badge variant="primary">FREE FOOD DONATION</Badge>
            {donation.foodType && (
              <Badge variant="info">
                {formatFoodTypeLabel(donation.foodType)}
              </Badge>
            )}
          </div>

          {donation.description && (
            <p className="text-sm leading-6 text-brand-muted">
              {donation.description}
            </p>
          )}

          <div className="grid gap-3 rounded-2xl border border-brand-border bg-brand-cream/65 p-4 text-xs sm:grid-cols-2 sm:text-sm">
            <div className="flex items-center gap-2">
              <Package className="h-4 w-4 shrink-0 text-brand-primary" aria-hidden="true" />
              <span>
                <strong>Remaining:</strong> {donation.remainingQuantity} /{' '}
                {donation.quantity} {unitLabel}
                {donation.reservedQuantity > 0 &&
                  ` (${donation.reservedQuantity} reserved)`}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4 shrink-0 text-brand-primary" aria-hidden="true" />
              <span>
                <strong>Location:</strong>{' '}
                {donation.pickupAddress || donation.approximateLocation}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 shrink-0 text-brand-primary" aria-hidden="true" />
              <span>
                <strong>Pickup Window:</strong>{' '}
                {formatPickupWindow(
                  donation.pickupStartTime,
                  donation.pickupEndTime,
                )}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 shrink-0 text-brand-primary" aria-hidden="true" />
              <span>
                <strong>Safety Deadline:</strong>{' '}
                {formatDateTimeLabel(donation.safetyDeadline)}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 shrink-0 text-brand-primary" aria-hidden="true" />
              <span>
                <strong>Prepared At:</strong>{' '}
                {donation.preparedAt
                  ? formatDateTimeLabel(donation.preparedAt)
                  : 'Not specified'}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Truck className="h-4 w-4 shrink-0 text-brand-primary" aria-hidden="true" />
              <span>
                <strong>Transport:</strong>{' '}
                {formatTransportLabel(donation.transportationPreference)}
              </span>
            </div>
          </div>

          {(donation.storageInstructions ||
            donation.ingredients ||
            allergensList.length > 0 ||
            donation.cancellationReason) && (
            <div className="space-y-1.5 rounded-2xl border border-brand-border bg-white p-4 text-xs text-brand-muted sm:text-sm">
              {donation.storageInstructions && (
                <p>
                  <strong className="text-brand-text">Storage:</strong>{' '}
                  {donation.storageInstructions}
                </p>
              )}
              {donation.ingredients && (
                <p>
                  <strong className="text-brand-text">Ingredients:</strong>{' '}
                  {donation.ingredients}
                </p>
              )}
              {allergensList.length > 0 && (
                <p>
                  <strong className="text-brand-text">Allergens:</strong>{' '}
                  {allergensList.join(', ')}
                </p>
              )}
              {donation.cancellationReason && (
                <p className="text-red-700">
                  <strong>Cancellation Reason:</strong>{' '}
                  {donation.cancellationReason}
                </p>
              )}
            </div>
          )}
        </div>
      ) : null}
    </Modal>
  )
}
