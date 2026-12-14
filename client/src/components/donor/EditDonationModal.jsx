import { useState } from 'react'
import { Button, Input, Modal, Select, Textarea } from '../common'
import {
  FOOD_CATEGORY_OPTIONS,
  QUANTITY_UNIT_OPTIONS,
  TRANSPORT_PREFERENCE_OPTIONS,
} from '../../data/donationFormOptions.js'

/**
 * Prefilled edit modal for updating a sample donor donation in frontend demo state.
 */
export default function EditDonationModal({
  donation,
  isOpen,
  onClose,
  onSave,
}) {
  const [form, setForm] = useState(() => ({
    foodName: donation?.foodName || '',
    category: donation?.category || 'Cooked Meals',
    description: donation?.description || '',
    availableQuantity: String(donation?.availableQuantity ?? ''),
    totalQuantity: String(donation?.totalQuantity ?? ''),
    quantityUnit: donation?.quantityUnit || 'Meals',
    pickupLocation: donation?.pickupLocation || '',
    pickupTime: donation?.pickupTime || '',
    transportationPreference:
      donation?.transportationPreference || 'Receiver will collect',
  }))
  const [errors, setErrors] = useState({})

  if (!donation) return null

  const updateField = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }))
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }))
    }
  }

  const isLocked =
    donation.status === 'Completed' ||
    donation.status === 'Expired' ||
    donation.status === 'Cancelled'

  const handleSubmit = (event) => {
    event.preventDefault()
    if (isLocked) return

    const nextErrors = {}
    const total = Number(form.totalQuantity)
    const available = Number(form.availableQuantity)

    if (!form.foodName.trim()) {
      nextErrors.foodName = 'Food name is required.'
    }
    if (!form.category) {
      nextErrors.category = 'Category is required.'
    }
    if (!form.description.trim()) {
      nextErrors.description = 'Description is required.'
    }
    if (Number.isNaN(total) || total <= 0) {
      nextErrors.totalQuantity = 'Total quantity must be greater than 0.'
    }
    if (Number.isNaN(available) || available < 0) {
      nextErrors.availableQuantity = 'Available quantity cannot be negative.'
    } else if (!Number.isNaN(total) && available > total) {
      nextErrors.availableQuantity =
        'Available quantity cannot exceed total quantity.'
    }
    if (!form.pickupLocation.trim()) {
      nextErrors.pickupLocation = 'Pickup location is required.'
    }
    if (!form.pickupTime.trim()) {
      nextErrors.pickupTime = 'Pickup time is required.'
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      return
    }

    let nextStatus = donation.status
    if (available === 0) {
      nextStatus = 'Fully Reserved'
    } else if (available < total) {
      nextStatus = 'Partially Reserved'
    } else {
      nextStatus = 'Available'
    }

    onSave({
      ...donation,
      foodName: form.foodName.trim(),
      category: form.category,
      description: form.description.trim(),
      availableQuantity: available,
      totalQuantity: total,
      quantityUnit: form.quantityUnit,
      pickupLocation: form.pickupLocation.trim(),
      pickupTime: form.pickupTime.trim(),
      transportationPreference: form.transportationPreference,
      status: nextStatus,
    })
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Edit Food Donation (Demo)"
      description="Changes update this session's sample data only — no backend API is connected."
      size="lg"
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form="edit-donation-form" variant="primary">
            Save Changes
          </Button>
        </>
      }
    >
      <form
        id="edit-donation-form"
        onSubmit={handleSubmit}
        noValidate
        className="space-y-4"
      >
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
            options={FOOD_CATEGORY_OPTIONS}
            error={errors.category}
          />
        </div>

        <Textarea
          label="Description"
          required
          rows={3}
          value={form.description}
          onChange={(event) => updateField('description', event.target.value)}
          error={errors.description}
        />

        <div className="grid gap-4 sm:grid-cols-3">
          <Input
            label="Available Quantity"
            type="number"
            min="0"
            step="any"
            required
            value={form.availableQuantity}
            onChange={(event) =>
              updateField('availableQuantity', event.target.value)
            }
            error={errors.availableQuantity}
          />
          <Input
            label="Total Quantity"
            type="number"
            min="0.1"
            step="any"
            required
            value={form.totalQuantity}
            onChange={(event) =>
              updateField('totalQuantity', event.target.value)
            }
            error={errors.totalQuantity}
          />
          <Select
            label="Unit"
            required
            value={form.quantityUnit}
            onChange={(event) => updateField('quantityUnit', event.target.value)}
            options={QUANTITY_UNIT_OPTIONS}
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            label="Pickup Location"
            required
            value={form.pickupLocation}
            onChange={(event) =>
              updateField('pickupLocation', event.target.value)
            }
            error={errors.pickupLocation}
          />
          <Input
            label="Pickup Time"
            required
            value={form.pickupTime}
            onChange={(event) => updateField('pickupTime', event.target.value)}
            error={errors.pickupTime}
          />
        </div>

        <Select
          label="Transportation Preference"
          value={form.transportationPreference}
          onChange={(event) =>
            updateField('transportationPreference', event.target.value)
          }
          options={TRANSPORT_PREFERENCE_OPTIONS.map((opt) => ({
            value: opt.value,
            label: opt.label,
          }))}
        />
      </form>
    </Modal>
  )
}
