import { useState } from 'react'
import { AlertCircle } from 'lucide-react'
import { Button, Input, LoadingSpinner, Modal, Select, Textarea } from '../common'
import {
  DONATION_CATEGORY_API_OPTIONS,
  DONATION_FOOD_TYPE_API_OPTIONS,
  DONATION_TRANSPORT_API_OPTIONS,
  DONATION_UNIT_API_OPTIONS,
  getDonationStatusMeta,
} from '../../services'

function toDateTimeLocalValue(isoValue) {
  if (!isoValue) return ''
  const parsed = new Date(isoValue)
  if (Number.isNaN(parsed.getTime())) return ''
  const offsetMs = parsed.getTimezoneOffset() * 60000
  const local = new Date(parsed.getTime() - offsetMs)
  return local.toISOString().slice(0, 16)
}

/**
 * Prefilled modal for editing an eligible donor donation via PATCH /api/v1/donations/:id.
 */
export default function EditDonationModal({
  donation,
  isOpen,
  isLoading = false,
  isSubmitting = false,
  submitError = '',
  onClose,
  onSave,
}) {
  const [form, setForm] = useState(() => ({
    foodName: donation?.foodName || '',
    category: donation?.category || 'meals',
    description: donation?.description || '',
    quantity: donation?.quantity !== undefined ? String(donation.quantity) : '',
    unit: donation?.unit || 'plates',
    foodType: donation?.foodType || 'vegetarian',
    ingredients: donation?.ingredients || '',
    allergensText: Array.isArray(donation?.allergens)
      ? donation.allergens.join(', ')
      : '',
    storageInstructions: donation?.storageInstructions || '',
    preparedAt: toDateTimeLocalValue(donation?.preparedAt),
    safetyDeadline: toDateTimeLocalValue(donation?.safetyDeadline),
    pickupAddress: donation?.pickupAddress || '',
    pickupStartTime: toDateTimeLocalValue(donation?.pickupStartTime),
    pickupEndTime: toDateTimeLocalValue(donation?.pickupEndTime),
    transportationPreference:
      donation?.transportationPreference || 'receiver_collection',
    publishDraft: false,
  }))
  const [errors, setErrors] = useState({})

  if (!isOpen) return null

  const statusMeta = donation ? getDonationStatusMeta(donation.status) : null
  const isLocked = donation ? !statusMeta?.editable : true
  const isPartiallyReserved = donation?.status === 'partially_reserved'
  const isDraft = donation?.status === 'draft'

  const updateField = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }))
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }))
    }
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    if (!donation || isLocked || isSubmitting) return

    const nextErrors = {}
    const numericQuantity = Number(form.quantity)
    const minReserved = Number(donation.reservedQuantity || 0)

    const cleanName = form.foodName.trim()
    if (!cleanName || cleanName.length < 2 || cleanName.length > 150) {
      nextErrors.foodName = 'Food name must be between 2 and 150 characters.'
    }
    if (!form.category) {
      nextErrors.category = 'Category is required.'
    }
    if (form.description.trim().length > 1500) {
      nextErrors.description = 'Description cannot exceed 1500 characters.'
    }
    if (!Number.isFinite(numericQuantity) || numericQuantity <= 0) {
      nextErrors.quantity = 'Total quantity must be greater than 0.'
    } else if (isPartiallyReserved && numericQuantity < minReserved) {
      nextErrors.quantity = `Total quantity cannot be below the reserved amount (${minReserved}).`
    }

    const cleanAddr = form.pickupAddress.trim()
    if (!cleanAddr || cleanAddr.length < 5 || cleanAddr.length > 300) {
      nextErrors.pickupAddress =
        'Pickup address must be between 5 and 300 characters.'
    }

    const prepMs = form.preparedAt ? new Date(form.preparedAt).getTime() : NaN
    const startMs = form.pickupStartTime
      ? new Date(form.pickupStartTime).getTime()
      : NaN
    const endMs = form.pickupEndTime
      ? new Date(form.pickupEndTime).getTime()
      : NaN
    const safetyMs = form.safetyDeadline
      ? new Date(form.safetyDeadline).getTime()
      : NaN

    if (!Number.isFinite(startMs)) {
      nextErrors.pickupStartTime = 'Valid pickup start time is required.'
    }
    if (!Number.isFinite(endMs)) {
      nextErrors.pickupEndTime = 'Valid pickup end time is required.'
    }
    if (!Number.isFinite(safetyMs)) {
      nextErrors.safetyDeadline = 'Valid safety deadline is required.'
    }

    if (
      Number.isFinite(prepMs) &&
      Number.isFinite(safetyMs) &&
      safetyMs <= prepMs
    ) {
      nextErrors.safetyDeadline =
        'Food safety deadline must be later than preparation time.'
    }
    if (
      Number.isFinite(startMs) &&
      Number.isFinite(endMs) &&
      endMs <= startMs
    ) {
      nextErrors.pickupEndTime =
        'Pickup end time must be after pickup start time.'
    }
    if (
      Number.isFinite(startMs) &&
      Number.isFinite(safetyMs) &&
      startMs > safetyMs
    ) {
      nextErrors.pickupStartTime =
        'Pickup start time cannot be later than safety deadline.'
    }
    if (
      Number.isFinite(endMs) &&
      Number.isFinite(safetyMs) &&
      endMs > safetyMs
    ) {
      nextErrors.pickupEndTime =
        'Pickup window cannot extend past the safety deadline.'
    }

    const willPublish = !isDraft || form.publishDraft
    if (willPublish) {
      const nowMs = Date.now()
      if (Number.isFinite(safetyMs) && safetyMs <= nowMs) {
        nextErrors.safetyDeadline =
          'Published donations must have a future safety deadline.'
      }
      if (Number.isFinite(endMs) && endMs <= nowMs) {
        nextErrors.pickupEndTime =
          'Published donations must have a pickup window ending in the future.'
      }
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      return
    }

    const allergens = form.allergensText
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean)

    const payload = {
      foodName: cleanName,
      category: form.category,
      description: form.description.trim(),
      quantity: numericQuantity,
      ...(isPartiallyReserved ? {} : { unit: form.unit }),
      foodType: form.foodType,
      ingredients: form.ingredients.trim(),
      allergens,
      storageInstructions: form.storageInstructions.trim(),
      preparedAt: form.preparedAt ? new Date(form.preparedAt).toISOString() : null,
      safetyDeadline: new Date(form.safetyDeadline).toISOString(),
      pickupAddress: cleanAddr,
      pickupStartTime: new Date(form.pickupStartTime).toISOString(),
      pickupEndTime: new Date(form.pickupEndTime).toISOString(),
      transportationPreference: form.transportationPreference,
      ...(isDraft && form.publishDraft ? { action: 'publish' } : {}),
    }

    onSave(donation.id, payload)
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={isSubmitting ? () => {} : onClose}
      title={donation ? `Edit: ${donation.foodName}` : 'Edit Food Donation'}
      description={
        isLocked
          ? `Donations with status "${statusMeta?.label}" are locked and cannot be modified.`
          : isPartiallyReserved
            ? `Currently ${donation.reservedQuantity} ${donation.unit} reserved — total quantity cannot drop below ${donation.reservedQuantity}.`
            : 'Update donation details. Changes are validated and saved on the backend.'
      }
      size="lg"
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={isSubmitting}>
            Cancel
          </Button>
          {!isLocked && !isLoading && (
            <Button
              type="submit"
              form="edit-donation-form"
              variant="primary"
              loading={isSubmitting}
            >
              {isDraft && form.publishDraft ? 'Save & Publish' : 'Save Changes'}
            </Button>
          )}
        </>
      }
    >
      {isLoading ? (
        <div className="flex flex-col items-center justify-center py-10 gap-3">
          <LoadingSpinner size="lg" label="Loading editable donation..." />
          <p className="text-xs text-brand-muted">
            Retrieving current reservation counts and safety deadlines...
          </p>
        </div>
      ) : !donation ? null : isLocked ? (
        <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-brand-yellow/60 p-4 text-sm text-brand-forest">
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
          <p>
            This donation is currently <strong>{statusMeta?.label}</strong> and cannot be modified.
          </p>
        </div>
      ) : (
        <form
          id="edit-donation-form"
          onSubmit={handleSubmit}
          noValidate
          className="space-y-4"
        >
          {submitError && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-800 sm:text-sm"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" aria-hidden="true" />
              <span>{submitError}</span>
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Food Name"
              required
              value={form.foodName}
              onChange={(event) => updateField('foodName', event.target.value)}
              error={errors.foodName}
            />
            <Select
              label="Category"
              required
              value={form.category}
              onChange={(event) => updateField('category', event.target.value)}
              options={DONATION_CATEGORY_API_OPTIONS}
              error={errors.category}
            />
          </div>

          <Textarea
            label="Description"
            rows={3}
            value={form.description}
            onChange={(event) => updateField('description', event.target.value)}
            error={errors.description}
          />

          <div className="grid gap-4 sm:grid-cols-3">
            <Input
              label="Total Quantity"
              type="number"
              min={isPartiallyReserved ? donation.reservedQuantity : 0.1}
              step="any"
              required
              value={form.quantity}
              onChange={(event) => updateField('quantity', event.target.value)}
              error={errors.quantity}
              hint={
                isPartiallyReserved
                  ? `${donation.reservedQuantity} reserved (remaining: ${donation.remainingQuantity})`
                  : undefined
              }
            />
            <Select
              label="Unit"
              required
              disabled={isPartiallyReserved}
              value={form.unit}
              onChange={(event) => updateField('unit', event.target.value)}
              options={DONATION_UNIT_API_OPTIONS}
            />
            <Select
              label="Dietary Type"
              required
              value={form.foodType}
              onChange={(event) => updateField('foodType', event.target.value)}
              options={DONATION_FOOD_TYPE_API_OPTIONS}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Ingredients"
              value={form.ingredients}
              onChange={(event) => updateField('ingredients', event.target.value)}
            />
            <Input
              label="Allergens (comma-separated)"
              value={form.allergensText}
              onChange={(event) => updateField('allergensText', event.target.value)}
            />
          </div>

          <Input
            label="Storage Instructions"
            value={form.storageInstructions}
            onChange={(event) =>
              updateField('storageInstructions', event.target.value)
            }
          />

          <Input
            label="Pickup Address"
            required
            value={form.pickupAddress}
            onChange={(event) => updateField('pickupAddress', event.target.value)}
            error={errors.pickupAddress}
          />

          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Pickup Start Time"
              type="datetime-local"
              required
              value={form.pickupStartTime}
              onChange={(event) =>
                updateField('pickupStartTime', event.target.value)
              }
              error={errors.pickupStartTime}
            />
            <Input
              label="Pickup End Time"
              type="datetime-local"
              required
              value={form.pickupEndTime}
              onChange={(event) =>
                updateField('pickupEndTime', event.target.value)
              }
              error={errors.pickupEndTime}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Preparation Time"
              type="datetime-local"
              value={form.preparedAt}
              onChange={(event) => updateField('preparedAt', event.target.value)}
            />
            <Input
              label="Food Safety Deadline"
              type="datetime-local"
              required
              value={form.safetyDeadline}
              onChange={(event) =>
                updateField('safetyDeadline', event.target.value)
              }
              error={errors.safetyDeadline}
            />
          </div>

          <Select
            label="Transportation Preference"
            value={form.transportationPreference}
            onChange={(event) =>
              updateField('transportationPreference', event.target.value)
            }
            options={DONATION_TRANSPORT_API_OPTIONS.map((opt) => ({
              value: opt.value,
              label: opt.label,
            }))}
          />

          {isDraft && (
            <label className="inline-flex items-center gap-2 text-sm font-medium text-brand-forest cursor-pointer select-none">
              <input
                type="checkbox"
                checked={form.publishDraft}
                onChange={(event) =>
                  updateField('publishDraft', event.target.checked)
                }
                className="h-4 w-4 rounded border-brand-border text-brand-primary accent-[#15803D]"
              />
              <span>Publish this draft immediately so nearby receivers can find it</span>
            </label>
          )}
        </form>
      )}
    </Modal>
  )
}
