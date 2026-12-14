import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  AlertCircle,
  Building2,
  CheckCircle2,
  Clock,
  Leaf,
  MapPin,
  Package,
  RotateCcw,
  Save,
  ShieldAlert,
  Truck,
  Users,
} from 'lucide-react'
import {
  Badge,
  Button,
  Card,
  Input,
  PageHeading,
  Select,
  Textarea,
} from '../../components/common'
import {
  FOOD_CATEGORY_OPTIONS,
  QUANTITY_UNIT_OPTIONS,
} from '../../data/donationFormOptions.js'
import {
  DIETARY_RESTRICTION_OPTIONS,
  INITIAL_RECEIVER_REQUIREMENTS,
  MAX_DISTANCE_OPTIONS,
  ORGANIZATION_TYPE_OPTIONS,
  RECEIVER_DIETARY_PREFERENCES,
  TRANSPORT_CAPABILITY_OPTIONS,
} from '../../data/receiverRequirementsData.js'
import { validateReceiverRequirements } from '../../utils'

/**
 * ShareBite Receiver Food Requirements page inside the existing Receiver Dashboard Layout.
 */
export default function FoodRequirementsPage() {
  const navigate = useNavigate()

  const [form, setForm] = useState(INITIAL_RECEIVER_REQUIREMENTS)
  const [savedRequirements, setSavedRequirements] = useState(null)
  const [errors, setErrors] = useState({})
  const [statusBanner, setStatusBanner] = useState(null)

  const updateField = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }))
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }))
    }
    if (statusBanner) {
      setStatusBanner(null)
    }
  }

  const toggleMultiOption = (field, value) => {
    setForm((prev) => {
      const current = prev[field] || []
      const exists = current.includes(value)
      const next = exists
        ? current.filter((item) => item !== value)
        : [...current, value]
      return { ...prev, [field]: next }
    })
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }))
    }
    if (statusBanner) {
      setStatusBanner(null)
    }
  }

  const toggleDietaryPreference = (value) => {
    setForm((prev) => {
      const current = prev.dietaryPreferences || []
      if (value === 'No Preference') {
        return {
          ...prev,
          dietaryPreferences: current.includes('No Preference')
            ? []
            : ['No Preference'],
        }
      }
      const withoutNoPref = current.filter((item) => item !== 'No Preference')
      const next = withoutNoPref.includes(value)
        ? withoutNoPref.filter((item) => item !== value)
        : [...withoutNoPref, value]
      return { ...prev, dietaryPreferences: next }
    })
    if (errors.dietaryPreferences) {
      setErrors((prev) => ({ ...prev, dietaryPreferences: '' }))
    }
    if (statusBanner) {
      setStatusBanner(null)
    }
  }

  const handleSave = (event) => {
    event.preventDefault()
    const validationErrors = validateReceiverRequirements(form)

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors)
      setStatusBanner({
        type: 'error',
        title: 'Please review the highlighted requirement fields',
        message:
          'Some organization, preference, or quantity fields need attention before saving.',
      })
      window.scrollTo({ top: 0, behavior: 'smooth' })
      return
    }

    setErrors({})
    setSavedRequirements({
      ...form,
      savedAt: new Date().toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      }),
    })
    setStatusBanner({
      type: 'success',
      title: 'Requirements saved in local demo state',
      message:
        'Your preferences are stored for this frontend session only—backend persistence and automated matching are not connected yet.',
    })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleReset = () => {
    setForm(INITIAL_RECEIVER_REQUIREMENTS)
    setErrors({})
    setStatusBanner({
      type: 'info',
      title: 'Form reset to sample defaults',
      message: 'You can edit any fields and save your demo preferences again.',
    })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <div className="space-y-6 pb-10">
      <PageHeading
        eyebrow="Organization Preferences"
        title="Food Requirements"
        subtitle="Tell us what your organization needs so we can help connect you with suitable food donations."
        onBack={() => navigate('/receiver/dashboard')}
        backLabel="Back to Overview"
        actions={
          <Badge variant="warning" size="sm">
            Demo Form State
          </Badge>
        }
      />

      {/* Honest Demo & Future Matching Note */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-brand-border bg-brand-cream/75 px-4 py-2.5 text-xs text-brand-muted">
        <span>
          Requirements entered here are saved in local demo state only. Automated donor-receiver matching and backend storage will connect in a later phase.
        </span>
        <span className="inline-flex items-center gap-1 font-semibold text-brand-forest">
          <Leaf className="h-3.5 w-3.5 text-brand-primary" aria-hidden="true" />
          100% Free Food Rescue
        </span>
      </div>

      {statusBanner && (
        <div
          role="alert"
          className={`flex items-start gap-3 rounded-2xl border px-4 py-3.5 text-sm ${
            statusBanner.type === 'error'
              ? 'border-red-300 bg-red-50 text-red-800'
              : statusBanner.type === 'success'
                ? 'border-brand-primary/35 bg-brand-sage/75 text-brand-forest'
                : 'border-brand-forest/20 bg-brand-yellow/65 text-brand-forest'
          }`}
        >
          {statusBanner.type === 'error' ? (
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
          ) : (
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
          )}
          <div>
            <p className="font-bold">{statusBanner.title}</p>
            <p className="mt-0.5 text-xs sm:text-sm opacity-90">
              {statusBanner.message}
            </p>
          </div>
        </div>
      )}

      <form onSubmit={handleSave} noValidate className="space-y-6">
        {/* SECTION 1 — ORGANIZATION INFORMATION */}
        <Card
          title="1. Organization Information"
          subtitle="Basic details about the organization or community kitchen receiving food."
        >
          <div className="grid gap-5 sm:grid-cols-2">
            <Input
              label="Organization Name"
              required
              value={form.organizationName}
              onChange={(event) =>
                updateField('organizationName', event.target.value)
              }
              error={errors.organizationName}
              leftIcon={<Building2 className="h-4 w-4" aria-hidden="true" />}
            />

            <Select
              label="Organization Type"
              required
              value={form.organizationType}
              onChange={(event) =>
                updateField('organizationType', event.target.value)
              }
              options={ORGANIZATION_TYPE_OPTIONS}
              error={errors.organizationType}
            />

            <Input
              label="Number of People Served"
              type="number"
              min="1"
              required
              value={form.peopleServed}
              onChange={(event) =>
                updateField('peopleServed', event.target.value)
              }
              error={errors.peopleServed}
              leftIcon={<Users className="h-4 w-4" aria-hidden="true" />}
              hint="Approximate daily beneficiaries supported by your organization."
            />

            <Input
              label="Organization Location"
              required
              value={form.organizationLocation}
              onChange={(event) =>
                updateField('organizationLocation', event.target.value)
              }
              error={errors.organizationLocation}
              leftIcon={<MapPin className="h-4 w-4" aria-hidden="true" />}
              hint="Neighborhood or locality used for nearby donation discovery."
            />
          </div>
        </Card>

        {/* SECTION 2 — FOOD PREFERENCES */}
        <Card
          title="2. Food Preferences"
          subtitle="Select all food categories your organization can safely accept."
        >
          <div className="space-y-3">
            <div className="flex flex-wrap gap-2.5">
              {FOOD_CATEGORY_OPTIONS.map((category) => {
                const selected = form.foodPreferences.includes(category.value)
                return (
                  <button
                    key={category.value}
                    type="button"
                    aria-pressed={selected}
                    onClick={() =>
                      toggleMultiOption('foodPreferences', category.value)
                    }
                    className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-secondary sm:text-sm ${
                      selected
                        ? 'border-brand-primary bg-brand-sage text-brand-forest ring-1 ring-brand-primary/25'
                        : 'border-brand-border bg-white text-brand-text hover:bg-brand-cream'
                    }`}
                  >
                    {selected && (
                      <CheckCircle2 className="h-4 w-4 text-brand-primary" aria-hidden="true" />
                    )}
                    <span>{category.label}</span>
                  </button>
                )
              })}
            </div>
            {errors.foodPreferences && (
              <p className="text-xs font-medium text-red-600" role="alert">
                {errors.foodPreferences}
              </p>
            )}
          </div>
        </Card>

        {/* SECTION 3 — DIETARY REQUIREMENTS */}
        <Card
          title="3. Dietary Requirements"
          subtitle="Indicate dietary types and any allergen restrictions for your beneficiaries."
        >
          <div className="space-y-6">
            <div className="space-y-2.5">
              <span className="block text-sm font-medium text-brand-text">
                Dietary Preferences <span className="text-red-600">*</span>
              </span>
              <div className="flex flex-wrap gap-2.5">
                {RECEIVER_DIETARY_PREFERENCES.map((option) => {
                  const selected = form.dietaryPreferences.includes(option.value)
                  return (
                    <button
                      key={option.value}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => toggleDietaryPreference(option.value)}
                      className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-secondary sm:text-sm ${
                        selected
                          ? 'border-brand-primary bg-brand-sage text-brand-forest ring-1 ring-brand-primary/25'
                          : 'border-brand-border bg-white text-brand-text hover:bg-brand-cream'
                      }`}
                    >
                      {selected && (
                        <CheckCircle2 className="h-4 w-4 text-brand-primary" aria-hidden="true" />
                      )}
                      <span>{option.label}</span>
                    </button>
                  )
                })}
              </div>
              {errors.dietaryPreferences && (
                <p className="text-xs font-medium text-red-600" role="alert">
                  {errors.dietaryPreferences}
                </p>
              )}
            </div>

            <div className="space-y-3 border-t border-brand-border pt-5">
              <span className="flex items-center gap-2 text-sm font-medium text-brand-text">
                <ShieldAlert className="h-4 w-4 text-brand-primary" aria-hidden="true" />
                <span>Dietary Restrictions</span>
              </span>

              <div className="grid gap-3 sm:grid-cols-3">
                {DIETARY_RESTRICTION_OPTIONS.map((item) => {
                  const checked = form.dietaryRestrictions.includes(item.value)
                  return (
                    <label
                      key={item.value}
                      className={`flex items-center gap-2.5 rounded-2xl border px-3.5 py-2.5 text-sm font-medium cursor-pointer transition-colors ${
                        checked
                          ? 'border-brand-primary bg-brand-sage/55 text-brand-forest'
                          : 'border-brand-border bg-brand-cream/40 text-brand-text hover:bg-brand-cream'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() =>
                          toggleMultiOption('dietaryRestrictions', item.value)
                        }
                        className="h-4 w-4 rounded border-brand-border text-brand-primary focus:ring-brand-secondary accent-[#15803D]"
                      />
                      <span>{item.label}</span>
                    </label>
                  )
                })}
              </div>

              <Input
                label="Other Restrictions (Optional)"
                placeholder="e.g. Low sodium, no onion/garlic, soft foods only..."
                value={form.otherRestrictions}
                onChange={(event) =>
                  updateField('otherRestrictions', event.target.value)
                }
              />
            </div>
          </div>
        </Card>

        {/* SECTION 4 — QUANTITY REQUIREMENTS */}
        <Card
          title="4. Quantity Requirements"
          subtitle="Specify typical portion range your organization can distribute safely."
        >
          <div className="grid gap-5 sm:grid-cols-3">
            <Input
              label="Minimum Quantity Needed"
              type="number"
              min="1"
              step="any"
              required
              value={form.minQuantity}
              onChange={(event) =>
                updateField('minQuantity', event.target.value)
              }
              error={errors.minQuantity}
              leftIcon={<Package className="h-4 w-4" aria-hidden="true" />}
            />

            <Input
              label="Preferred Quantity"
              type="number"
              min="1"
              step="any"
              required
              value={form.preferredQuantity}
              onChange={(event) =>
                updateField('preferredQuantity', event.target.value)
              }
              error={errors.preferredQuantity}
              leftIcon={<Package className="h-4 w-4" aria-hidden="true" />}
            />

            <Select
              label="Quantity Unit"
              required
              value={form.quantityUnit}
              onChange={(event) =>
                updateField('quantityUnit', event.target.value)
              }
              options={QUANTITY_UNIT_OPTIONS}
              error={errors.quantityUnit}
            />
          </div>
        </Card>

        {/* SECTION 5 — PICKUP AND LOCATION */}
        <Card
          title="5. Pickup and Location"
          subtitle="Help future matching prioritize convenient distances, timing, and transport options."
        >
          <div className="space-y-5">
            <div className="grid gap-5 sm:grid-cols-2">
              <Select
                label="Maximum Preferred Distance"
                required
                value={form.maxDistanceKm}
                onChange={(event) =>
                  updateField('maxDistanceKm', event.target.value)
                }
                options={MAX_DISTANCE_OPTIONS}
                error={errors.maxDistanceKm}
              />

              <Input
                label="Preferred Pickup Time"
                required
                placeholder="e.g. 5:30 PM – 8:30 PM"
                value={form.preferredPickupTime}
                onChange={(event) =>
                  updateField('preferredPickupTime', event.target.value)
                }
                error={errors.preferredPickupTime}
                leftIcon={<Clock className="h-4 w-4" aria-hidden="true" />}
              />
            </div>

            <div className="space-y-2">
              <span className="block text-sm font-medium text-brand-text">
                Transportation Capability <span className="text-red-600">*</span>
              </span>
              <div
                role="radiogroup"
                aria-label="Transportation capability"
                className="grid gap-3 md:grid-cols-3"
              >
                {TRANSPORT_CAPABILITY_OPTIONS.map((option) => {
                  const selected =
                    form.transportationCapability === option.value
                  return (
                    <button
                      key={option.value}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      onClick={() =>
                        updateField('transportationCapability', option.value)
                      }
                      className={`flex flex-col items-start rounded-xl border p-4 text-left transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-secondary ${
                        selected
                          ? 'border-brand-primary bg-brand-sage/65 ring-1 ring-brand-primary/25'
                          : 'border-brand-border bg-brand-cream/40 hover:border-brand-primary/35 hover:bg-brand-cream'
                      }`}
                    >
                      <span className="inline-flex items-center gap-2 text-sm font-bold text-brand-forest">
                        <Truck className="h-4 w-4 text-brand-primary shrink-0" aria-hidden="true" />
                        <span>{option.label}</span>
                      </span>
                      <span className="mt-1 text-xs leading-5 text-brand-muted">
                        {option.hint}
                      </span>
                    </button>
                  )
                })}
              </div>
              {errors.transportationCapability && (
                <p className="text-xs font-medium text-red-600" role="alert">
                  {errors.transportationCapability}
                </p>
              )}
            </div>
          </div>
        </Card>

        {/* SECTION 6 — ADDITIONAL INFORMATION */}
        <Card
          title="6. Additional Information"
          subtitle="Share any extra kitchen, storage, or handover notes for donors."
        >
          <div className="grid gap-5 sm:grid-cols-2">
            <Textarea
              label="Special Requirements"
              rows={3}
              placeholder="e.g. Need sealed containers, child-friendly spice levels, or refrigeration check..."
              value={form.specialRequirements}
              onChange={(event) =>
                updateField('specialRequirements', event.target.value)
              }
            />

            <Textarea
              label="Additional Notes"
              rows={3}
              placeholder="Gate arrival instructions, volunteer coordination details, or schedule notes..."
              value={form.additionalNotes}
              onChange={(event) =>
                updateField('additionalNotes', event.target.value)
              }
            />
          </div>
        </Card>

        {/* Action Buttons */}
        <div className="flex flex-col-reverse gap-3 rounded-3xl border border-brand-border bg-white p-5 shadow-xs sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-brand-muted">
            Demo state only — saved requirements are not stored in a database yet.
          </p>

          <div className="flex flex-wrap items-center gap-3">
            <Button
              type="button"
              variant="outline"
              leftIcon={<RotateCcw className="h-4 w-4" />}
              onClick={handleReset}
            >
              Reset Form
            </Button>

            <Button
              type="submit"
              variant="primary"
              size="lg"
              leftIcon={<Save className="h-4 w-4" />}
            >
              Save Requirements
            </Button>
          </div>
        </div>
      </form>

      {/* Saved Demo Snapshot Ready for Future Matching */}
      {savedRequirements && (
        <Card
          title="Saved Demo Requirements Snapshot"
          subtitle={`Stored in current frontend session at ${savedRequirements.savedAt} — ready for future matching integration (matching not active yet).`}
          headerAction={
            <Badge variant="warning" size="sm">
              Session Demo Only
            </Badge>
          }
          className="bg-brand-cream/60"
        >
          <div className="grid gap-3 text-xs text-brand-muted sm:grid-cols-2 sm:text-sm">
            <p>
              <strong className="text-brand-text">Organization:</strong>{' '}
              {savedRequirements.organizationName} ({savedRequirements.organizationType})
            </p>
            <p>
              <strong className="text-brand-text">Food Categories:</strong>{' '}
              {savedRequirements.foodPreferences.join(', ')}
            </p>
            <p>
              <strong className="text-brand-text">Dietary:</strong>{' '}
              {savedRequirements.dietaryPreferences.join(', ')}
              {savedRequirements.dietaryRestrictions.length > 0
                ? ` (${savedRequirements.dietaryRestrictions.join(', ')})`
                : ''}
            </p>
            <p>
              <strong className="text-brand-text">Quantity Range:</strong>{' '}
              {savedRequirements.minQuantity}–{savedRequirements.preferredQuantity}{' '}
              {savedRequirements.quantityUnit} · Up to{' '}
              {savedRequirements.maxDistanceKm} km
            </p>
          </div>
        </Card>
      )}
    </div>
  )
}
