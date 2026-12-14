import { useState } from 'react'
import { Lock } from 'lucide-react'
import { EDIT_ACCOUNT_TYPE_OPTIONS } from '../../data/adminUsersData.js'
import { Button, Input, Modal, Select } from '../common'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

/**
 * Modal for editing sample user profile information. Password editing is strictly disallowed.
 */
export default function EditUserModal({ user, isOpen, onClose, onSave }) {
  const [form, setForm] = useState({
    fullName: user?.fullName || '',
    email: user?.email || '',
    phone: user?.phone || '',
    accountType: user?.accountType || 'Donor',
    organizationName: user?.organizationName || '',
    categoryRole: user?.categoryRole || '',
    location: user?.location || '',
  })
  const [errors, setErrors] = useState({})

  if (!user) return null

  const updateField = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }))
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }))
    }
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    const nextErrors = {}

    if (!form.fullName.trim()) {
      nextErrors.fullName = 'Full name is required.'
    }
    if (!form.email.trim() || !EMAIL_PATTERN.test(form.email.trim())) {
      nextErrors.email = 'Enter a valid email address.'
    }
    if (!form.phone.trim()) {
      nextErrors.phone = 'Phone number is required.'
    }
    if (!form.location.trim()) {
      nextErrors.location = 'Location is required.'
    }

    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    onSave?.({
      ...user,
      fullName: form.fullName.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      accountType: form.accountType,
      organizationName: form.organizationName.trim(),
      categoryRole: form.categoryRole.trim() || user.categoryRole,
      location: form.location.trim(),
    })
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Edit User Information (Demo)"
      description="Updates local sample state only. Real user accounts are not modified."
      size="md"
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form="admin-edit-user-form" variant="primary">
            Save Changes (Demo)
          </Button>
        </>
      }
    >
      <form
        id="admin-edit-user-form"
        onSubmit={handleSubmit}
        noValidate
        className="space-y-4"
      >
        <div className="flex items-start gap-2.5 rounded-xl border border-brand-border bg-brand-cream/75 px-3.5 py-2.5 text-xs text-brand-forest">
          <Lock className="mt-0.5 h-4 w-4 shrink-0 text-brand-primary" aria-hidden="true" />
          <span>
            Security policy: Administrators cannot view, reset, or edit user passwords from this panel.
          </span>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            label="Full Name"
            required
            value={form.fullName}
            onChange={(event) => updateField('fullName', event.target.value)}
            error={errors.fullName}
          />
          <Input
            label="Email Address"
            type="email"
            required
            value={form.email}
            onChange={(event) => updateField('email', event.target.value)}
            error={errors.email}
          />
          <Input
            label="Phone Number"
            required
            value={form.phone}
            onChange={(event) => updateField('phone', event.target.value)}
            error={errors.phone}
          />
          <Select
            label="Account Type"
            required
            value={form.accountType}
            onChange={(event) => updateField('accountType', event.target.value)}
            options={EDIT_ACCOUNT_TYPE_OPTIONS}
          />
          <Input
            label="Organization Name (Optional)"
            placeholder="Leave blank for individual donors"
            value={form.organizationName}
            onChange={(event) => updateField('organizationName', event.target.value)}
          />
          <Input
            label="Category / Organization Role"
            placeholder="e.g. Restaurant, Orphanage, NGO"
            value={form.categoryRole}
            onChange={(event) => updateField('categoryRole', event.target.value)}
          />
        </div>

        <Input
          label="Location (Area & City)"
          required
          value={form.location}
          onChange={(event) => updateField('location', event.target.value)}
          error={errors.location}
        />
      </form>
    </Modal>
  )
}
