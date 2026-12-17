import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  AlertCircle,
  Building2,
  CheckCircle2,
  Clock,
  Leaf,
  Package,
  PowerOff,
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
  LoadingSpinner,
  PageHeading,
  Select,
  Textarea,
} from '../../components/common'
import { useAuth } from '../../context'
import {
  createMyFoodRequirement,
  deactivateMyFoodRequirement,
  deriveTransportCapability,
  DONATION_UNIT_API_OPTIONS,
  fetchMyFoodRequirement,
  formatCategoryLabel,
  formatUnitLabel,
  REQUIREMENT_ALLERGEN_PRESETS,
  REQUIREMENT_CATEGORY_API_OPTIONS,
  REQUIREMENT_DIETARY_API_OPTIONS,
  REQUIREMENT_DISTANCE_OPTIONS,
  REQUIREMENT_TRANSPORT_API_OPTIONS,
  transportCapabilityToFlags,
  updateMyFoodRequirement,
} from '../../services'
import { formatDateTimeLabel, validateReceiverRequirements } from '../../utils'

const PRESET_ALLERGEN_KEYS = new Set(
  REQUIREMENT_ALLERGEN_PRESETS.map((item) => item.value),
)

const EMPTY_REQUIREMENT_FORM = {
  preferredCategories: [],
  dietaryPreferences: [],
  presetAllergens: [],
  customAllergensText: '',
  expectedQuantity: '',
  quantityUnit: 'plates',
  beneficiaryCount: '',
  maxDistanceKm: '10',
  preferredPickupTimesText: '',
  transportationCapability: 'collect',
  additionalNotes: '',
}

function mapRequirementToForm(reqDoc) {
  const excluded = Array.isArray(reqDoc?.excludedAllergens)
    ? reqDoc.excludedAllergens
    : []
  const presetAllergens = excluded.filter((a) => PRESET_ALLERGEN_KEYS.has(a))
  const customAllergens = excluded.filter((a) => !PRESET_ALLERGEN_KEYS.has(a))

  return {
    preferredCategories: Array.isArray(reqDoc?.preferredCategories)
      ? reqDoc.preferredCategories
      : [],
    dietaryPreferences: Array.isArray(reqDoc?.dietaryPreferences)
      ? reqDoc.dietaryPreferences
      : [],
    presetAllergens,
    customAllergensText: customAllergens.join(', '),
    expectedQuantity:
      reqDoc?.expectedQuantity !== undefined
        ? String(reqDoc.expectedQuantity)
        : '',
    quantityUnit: reqDoc?.quantityUnit || 'plates',
    beneficiaryCount:
      reqDoc?.beneficiaryCount !== undefined
        ? String(reqDoc.beneficiaryCount)
        : '',
    maxDistanceKm:
      reqDoc?.maxDistanceKm !== undefined ? String(reqDoc.maxDistanceKm) : '10',
    preferredPickupTimesText: Array.isArray(reqDoc?.preferredPickupTimes)
      ? reqDoc.preferredPickupTimes.join(', ')
      : '',
    transportationCapability:
      deriveTransportCapability(
        Boolean(reqDoc?.canCollectFood),
        Boolean(reqDoc?.needsDelivery),
      ) || 'collect',
    additionalNotes: reqDoc?.additionalNotes || '',
  }
}

/**
 * FoodCircle Receiver Food Requirements page connected to POST/GET/PATCH/DELETE /api/v1/requirements.
 */
export default function FoodRequirementsPage() {
  const navigate = useNavigate()
  const { user } = useAuth()

  const [form, setForm] = useState(EMPTY_REQUIREMENT_FORM)
  const [savedRequirement, setSavedRequirement] = useState(null)
  const [hasActiveRequirement, setHasActiveRequirement] = useState(false)

  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [isSaving, setIsSaving] = useState(false)
  const [isDeactivating, setIsDeactivating] = useState(false)
  const [errors, setErrors] = useState({})
  const [statusBanner, setStatusBanner] = useState(null)

  const loadRequirement = useCallback(async () => {
    setIsLoading(true)
    setLoadError('')
    try {
      const response = await fetchMyFoodRequirement()
      const reqDoc = response?.requirement || null
      setSavedRequirement(reqDoc)
      setHasActiveRequirement(Boolean(reqDoc?.isActive))
      setForm(reqDoc ? mapRequirementToForm(reqDoc) : EMPTY_REQUIREMENT_FORM)
    } catch (error) {
      if (error?.status === 404) {
        setSavedRequirement(null)
        setHasActiveRequirement(false)
        setForm(EMPTY_REQUIREMENT_FORM)
      } else {
        setLoadError(
          error?.message ||
            'Unable to load your organization food requirements right now.',
        )
      }
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    let active = true
    Promise.resolve().then(() => {
      if (active) loadRequirement()
    })
    return () => {
      active = false
    }
  }, [loadRequirement])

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
      if (value === 'no_preference') {
        return {
          ...prev,
          dietaryPreferences: current.includes('no_preference')
            ? []
            : ['no_preference'],
        }
      }
      const withoutNoPref = current.filter((item) => item !== 'no_preference')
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

  const handleSave = async (event) => {
    event.preventDefault()
    if (isSaving || isDeactivating) return

    const validationErrors = validateReceiverRequirements(form)
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors)
      setStatusBanner({
        type: 'error',
        title: 'Please review the highlighted requirement fields',
        message:
          'Some quantity, beneficiary count, distance, or transport fields need attention before saving.',
      })
      window.scrollTo({ top: 0, behavior: 'smooth' })
      return
    }

    const customAllergens = String(form.customAllergensText || '')
      .split(',')
      .map((s) => s.trim().toLowerCase())
      .filter(Boolean)
    const excludedAllergens = Array.from(
      new Set([...(form.presetAllergens || []), ...customAllergens]),
    )

    const preferredPickupTimes = String(form.preferredPickupTimesText || '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)

    const { canCollectFood, needsDelivery } = transportCapabilityToFlags(
      form.transportationCapability,
    )

    const payload = {
      preferredCategories: form.preferredCategories,
      dietaryPreferences: form.dietaryPreferences,
      excludedAllergens,
      additionalNotes: form.additionalNotes.trim(),
      expectedQuantity: Number(form.expectedQuantity),
      quantityUnit: form.quantityUnit,
      beneficiaryCount: Number(form.beneficiaryCount),
      maxDistanceKm: Number(form.maxDistanceKm),
      preferredPickupTimes,
      canCollectFood,
      needsDelivery,
    }

    setErrors({})
    setIsSaving(true)
    try {
      const response = hasActiveRequirement
        ? await updateMyFoodRequirement(payload)
        : await createMyFoodRequirement(payload)

      const savedDoc = response?.requirement || null
      setSavedRequirement(savedDoc)
      setHasActiveRequirement(Boolean(savedDoc?.isActive))
      if (savedDoc) {
        setForm(mapRequirementToForm(savedDoc))
      }

      setStatusBanner({
        type: 'success',
        title: hasActiveRequirement
          ? 'Food Requirements Updated'
          : 'Food Requirements Created',
        message:
          response?.message ||
          'Your food requirements are saved and active for nearby donation matching.',
      })
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } catch (error) {
      if (Array.isArray(error?.errors) && error.errors.length > 0) {
        const mapped = {}
        const backendToFormField = {
          preferredPickupTimes: 'preferredPickupTimesText',
          canCollectFood: 'transportationCapability',
          needsDelivery: 'transportationCapability',
          excludedAllergens: 'customAllergensText',
        }
        error.errors.forEach((item) => {
          if (item?.field && item?.message) {
            const key = backendToFormField[item.field] || item.field
            if (!mapped[key]) mapped[key] = item.message
          }
        })
        if (Object.keys(mapped).length > 0) {
          setErrors((prev) => ({ ...prev, ...mapped }))
        }
      }

      setStatusBanner({
        type: 'error',
        title: 'Unable to save food requirements',
        message:
          error?.message || 'Could not save your requirements right now.',
      })
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } finally {
      setIsSaving(false)
    }
  }

  const handleDeactivate = async () => {
    if (!hasActiveRequirement || isDeactivating || isSaving) return

    setIsDeactivating(true)
    setStatusBanner(null)
    try {
      const response = await deactivateMyFoodRequirement()
      setSavedRequirement(response?.requirement || null)
      setHasActiveRequirement(false)
      setStatusBanner({
        type: 'info',
        title: 'Requirements Profile Deactivated',
        message:
          response?.message ||
          'Matching has been paused. Save the form again anytime to reactivate food requirements.',
      })
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } catch (error) {
      setStatusBanner({
        type: 'error',
        title: 'Unable to deactivate requirements',
        message:
          error?.message || 'Could not deactivate your requirements right now.',
      })
    } finally {
      setIsDeactivating(false)
    }
  }

  return (
    <div className="space-y-6 pb-10">
      <PageHeading
        eyebrow="Organization Preferences"
        title="Food Requirements"
        subtitle="Tell us what your organization needs so FoodCircle can match suitable food donations."
        onBack={() => navigate('/receiver/dashboard')}
        backLabel="Back to Overview"
        actions={
          <Badge variant={hasActiveRequirement ? 'success' : 'neutral'} size="sm" dot>
            {hasActiveRequirement ? 'Active Profile' : 'Inactive / Not Set'}
          </Badge>
        }
      />

      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-brand-border bg-brand-cream/75 px-4 py-2.5 text-xs text-brand-muted">
        <span>
          Your active Food Requirements profile guides personalized nearby food donation matching (`GET /api/v1/matching/nearby`).
        </span>
        <span className="inline-flex items-center gap-1 font-semibold text-brand-forest">
          <Leaf className="h-3.5 w-3.5 text-brand-primary" aria-hidden="true" />
          100% Free Food Rescue
        </span>
      </div>

      {loadError && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
        >
          <span className="inline-flex items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0 text-red-600" aria-hidden="true" />
            <span>{loadError}</span>
          </span>
          <Button variant="outline" size="sm" onClick={loadRequirement}>
            Retry
          </Button>
        </div>
      )}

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

      {isLoading ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-brand-border bg-white py-16 gap-3">
          <LoadingSpinner size="lg" label="Loading food requirements..." />
          <p className="text-sm text-brand-muted">
            Retrieving your saved organization requirements...
          </p>
        </div>
      ) : (
        <>
          <form onSubmit={handleSave} noValidate className="space-y-6">
            {/* SECTION 1 — ORGANIZATION CONTEXT */}
            <Card
              title="1. Organization & Beneficiary Capacity"
              subtitle="Specify the beneficiary count supported by these food requirements."
            >
              <div className="grid gap-5 sm:grid-cols-2">
                <Input
                  label="Approved Organization"
                  disabled
                  value={user?.organizationName || 'Registered Receiver Organization'}
                  leftIcon={<Building2 className="h-4 w-4" aria-hidden="true" />}
                  hint="Verified from your authenticated FoodCircle organization account."
                />

                <Input
                  label="Organization Type"
                  disabled
                  value={user?.organizationType || 'Receiver Organization'}
                  hint={`Approval status: ${user?.organizationApprovalStatus || 'pending'}`}
                />

                <div className="sm:col-span-2">
                  <Input
                    label="Beneficiary Count (People Served)"
                    type="number"
                    min="1"
                    step="1"
                    required
                    placeholder="e.g. 45"
                    value={form.beneficiaryCount}
                    onChange={(event) =>
                      updateField('beneficiaryCount', event.target.value)
                    }
                    error={errors.beneficiaryCount}
                    leftIcon={<Users className="h-4 w-4" aria-hidden="true" />}
                    hint="Whole number of people receiving meals per batch."
                  />
                </div>
              </div>
            </Card>

            {/* SECTION 2 — PREFERRED FOOD CATEGORIES */}
            <Card
              title="2. Preferred Food Categories"
              subtitle="Select the food categories your organization can safely receive and store."
            >
              <div className="flex flex-wrap gap-2.5">
                {REQUIREMENT_CATEGORY_API_OPTIONS.map((category) => {
                  const selected = form.preferredCategories.includes(
                    category.value,
                  )
                  return (
                    <button
                      key={category.value}
                      type="button"
                      aria-pressed={selected}
                      onClick={() =>
                        toggleMultiOption('preferredCategories', category.value)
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
            </Card>

            {/* SECTION 3 — DIETARY REQUIREMENTS & EXCLUDED ALLERGENS */}
            <Card
              title="3. Dietary Preferences & Excluded Allergens"
              subtitle="Excluded allergens act as strict safety filters during donation matching and requests."
            >
              <div className="space-y-6">
                <div className="space-y-2.5">
                  <span className="block text-sm font-medium text-brand-text">
                    Dietary Preferences
                  </span>
                  <div className="flex flex-wrap gap-2.5">
                    {REQUIREMENT_DIETARY_API_OPTIONS.map((option) => {
                      const selected = form.dietaryPreferences.includes(
                        option.value,
                      )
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
                </div>

                <div className="space-y-3 border-t border-brand-border pt-5">
                  <span className="flex items-center gap-2 text-sm font-medium text-brand-text">
                    <ShieldAlert className="h-4 w-4 text-brand-primary" aria-hidden="true" />
                    <span>Excluded Allergens</span>
                  </span>

                  <div className="grid gap-3 sm:grid-cols-3">
                    {REQUIREMENT_ALLERGEN_PRESETS.map((item) => {
                      const checked = form.presetAllergens.includes(item.value)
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
                              toggleMultiOption('presetAllergens', item.value)
                            }
                            className="h-4 w-4 rounded border-brand-border text-brand-primary focus:ring-brand-secondary accent-[#15803D]"
                          />
                          <span>{item.label}</span>
                        </label>
                      )
                    })}
                  </div>

                  <Input
                    label="Additional Excluded Allergens (comma-separated, optional)"
                    placeholder="e.g. peanuts, shellfish, sesame, soy"
                    value={form.customAllergensText}
                    onChange={(event) =>
                      updateField('customAllergensText', event.target.value)
                    }
                    error={errors.customAllergensText}
                  />
                </div>
              </div>
            </Card>

            {/* SECTION 4 — QUANTITY REQUIREMENTS */}
            <Card
              title="4. Expected Quantity"
              subtitle="Specify typical portion quantity your organization handles safely."
            >
              <div className="grid gap-5 sm:grid-cols-2">
                <Input
                  label="Expected Quantity Needed"
                  type="number"
                  min="0.1"
                  step="any"
                  required
                  placeholder="e.g. 25"
                  value={form.expectedQuantity}
                  onChange={(event) =>
                    updateField('expectedQuantity', event.target.value)
                  }
                  error={errors.expectedQuantity}
                  leftIcon={<Package className="h-4 w-4" aria-hidden="true" />}
                />

                <Select
                  label="Quantity Unit"
                  required
                  value={form.quantityUnit}
                  onChange={(event) =>
                    updateField('quantityUnit', event.target.value)
                  }
                  options={DONATION_UNIT_API_OPTIONS}
                  error={errors.quantityUnit}
                />
              </div>
            </Card>

            {/* SECTION 5 — PICKUP, DISTANCE & TRANSPORT */}
            <Card
              title="5. Pickup Windows, Distance & Transport"
              subtitle="Configure matching radius (up to 100 km), pickup windows, and transport capabilities."
            >
              <div className="space-y-5">
                <div className="grid gap-5 sm:grid-cols-2">
                  <Select
                    label="Maximum Matching Distance"
                    required
                    value={form.maxDistanceKm}
                    onChange={(event) =>
                      updateField('maxDistanceKm', event.target.value)
                    }
                    options={REQUIREMENT_DISTANCE_OPTIONS}
                    error={errors.maxDistanceKm}
                  />

                  <Input
                    label="Preferred Pickup Times (comma-separated, optional)"
                    placeholder="e.g. 5:30 PM – 8:30 PM, 9:00 AM – 11:00 AM"
                    value={form.preferredPickupTimesText}
                    onChange={(event) =>
                      updateField('preferredPickupTimesText', event.target.value)
                    }
                    error={errors.preferredPickupTimesText}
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
                    {REQUIREMENT_TRANSPORT_API_OPTIONS.map((option) => {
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

            {/* SECTION 6 — ADDITIONAL NOTES */}
            <Card
              title="6. Additional Notes"
              subtitle="Optional kitchen, refrigeration, or gate-access notes."
            >
              <Textarea
                label="Additional Notes"
                rows={3}
                placeholder="Mild spice levels preferred; we bring sealed insulated crates..."
                value={form.additionalNotes}
                onChange={(event) =>
                  updateField('additionalNotes', event.target.value)
                }
                error={errors.additionalNotes}
              />
            </Card>

            {/* Action Buttons */}
            <div className="flex flex-col-reverse gap-3 rounded-3xl border border-brand-border bg-white p-5 shadow-xs sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs text-brand-muted">
                {hasActiveRequirement
                  ? 'Changes update your active backend FoodRequirement profile.'
                  : 'Saving creates an active FoodRequirement profile for your organization.'}
              </p>

              <div className="flex flex-wrap items-center gap-3">
                {hasActiveRequirement && (
                  <Button
                    type="button"
                    variant="outline"
                    leftIcon={<PowerOff className="h-4 w-4" />}
                    loading={isDeactivating}
                    disabled={isDeactivating || isSaving}
                    onClick={handleDeactivate}
                    className="border-red-200 text-red-700 hover:bg-red-50 hover:border-red-300"
                  >
                    Deactivate Profile
                  </Button>
                )}

                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  loading={isSaving}
                  disabled={isSaving || isDeactivating}
                  leftIcon={<Save className="h-4 w-4" />}
                >
                  {hasActiveRequirement ? 'Update Requirements' : 'Save Requirements'}
                </Button>
              </div>
            </div>
          </form>

          {/* Saved Backend Requirements Snapshot */}
          {savedRequirement && (
            <Card
              title="Saved Food Requirements Profile"
              subtitle={`Last updated ${formatDateTimeLabel(savedRequirement.updatedAt)}`}
              headerAction={
                <Badge
                  variant={savedRequirement.isActive ? 'success' : 'neutral'}
                  size="sm"
                >
                  {savedRequirement.isActive ? 'Active' : 'Inactive'}
                </Badge>
              }
              className="bg-brand-cream/60"
            >
              <div className="grid gap-3 text-xs text-brand-muted sm:grid-cols-2 sm:text-sm">
                <p>
                  <strong className="text-brand-text">Food Categories:</strong>{' '}
                  {savedRequirement.preferredCategories?.length > 0
                    ? savedRequirement.preferredCategories
                        .map(formatCategoryLabel)
                        .join(', ')
                    : 'Any category'}
                </p>
                <p>
                  <strong className="text-brand-text">Dietary Preferences:</strong>{' '}
                  {savedRequirement.dietaryPreferences?.length > 0
                    ? savedRequirement.dietaryPreferences.join(', ')
                    : 'No restriction specified'}
                </p>
                <p>
                  <strong className="text-brand-text">Excluded Allergens:</strong>{' '}
                  {savedRequirement.excludedAllergens?.length > 0
                    ? savedRequirement.excludedAllergens.join(', ')
                    : 'None listed'}
                </p>
                <p>
                  <strong className="text-brand-text">Expected Quantity:</strong>{' '}
                  {savedRequirement.expectedQuantity}{' '}
                  {formatUnitLabel(savedRequirement.quantityUnit)} for{' '}
                  {savedRequirement.beneficiaryCount} people
                </p>
                <p>
                  <strong className="text-brand-text">Max Distance:</strong>{' '}
                  {savedRequirement.maxDistanceKm} km
                </p>
                <p>
                  <strong className="text-brand-text">Transport:</strong>{' '}
                  {savedRequirement.canCollectFood && savedRequirement.needsDelivery
                    ? 'Can collect or accept delivery'
                    : savedRequirement.canCollectFood
                      ? 'Organization collects food'
                      : 'Needs donor delivery'}
                </p>
              </div>
            </Card>
          )}
        </>
      )}
    </div>
  )
}
