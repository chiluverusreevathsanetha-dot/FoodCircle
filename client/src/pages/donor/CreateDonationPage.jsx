import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Eye,
  ImagePlus,
  Leaf,
  MapPin,
  Package,
  RefreshCw,
  Save,
  Send,
  ShieldCheck,
  Trash2,
  Truck,
} from 'lucide-react'
import {
  Badge,
  Button,
  Card,
  Input,
  Modal,
  PageHeading,
  Select,
  Textarea,
} from '../../components/common'
import {
  ALLOWED_IMAGE_TYPES,
  CONTACT_PREFERENCE_OPTIONS,
  DIETARY_TYPE_OPTIONS,
  FOOD_CATEGORY_OPTIONS,
  MAX_DONATION_IMAGES,
  MAX_IMAGE_SIZE_BYTES,
  QUANTITY_UNIT_OPTIONS,
  STORAGE_CONDITION_OPTIONS,
  TRANSPORT_PREFERENCE_OPTIONS,
} from '../../data/donationFormOptions.js'
import { formatDateTimeLabel, validateDonationForm } from '../../utils'

const INITIAL_FORM = {
  foodName: '',
  foodCategory: '',
  foodDescription: '',
  quantity: '',
  quantityUnit: 'Meals',
  preparationDateTime: '',
  ingredients: '',
  allergens: '',
  storageConditions: '',
  dietaryType: 'Vegetarian',
  pickupLocation: '',
  availableFrom: '',
  availableUntil: '',
  safeConsumptionDeadline: '',
  foodSafetyDeadline: '',
  transportationPreference: 'Receiver will collect',
  specialInstructions: '',
  contactPreference: 'In-app coordination',
}

/**
 * Create a Food Donation form inside the ShareBite Donor Dashboard Layout.
 */
export default function CreateDonationPage() {
  const navigate = useNavigate()

  const [form, setForm] = useState(INITIAL_FORM)
  const [images, setImages] = useState([])
  const [imageError, setImageError] = useState('')
  const [errors, setErrors] = useState({})
  const [statusBanner, setStatusBanner] = useState(null)
  const [previewOpen, setPreviewOpen] = useState(false)

  const addInputRef = useRef(null)
  const replaceInputRef = useRef(null)
  const replaceIndexRef = useRef(null)
  const imageUrlsRef = useRef([])

  useEffect(() => {
    imageUrlsRef.current = images.map((item) => item.previewUrl)
  }, [images])

  useEffect(() => {
    return () => {
      imageUrlsRef.current.forEach((url) => URL.revokeObjectURL(url))
    }
  }, [])

  const updateField = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }))
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }))
    }
    if (statusBanner) {
      setStatusBanner(null)
    }
  }

  const validateImageFile = (file) => {
    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      return `"${file.name}" is not supported. Please upload JPG, PNG, or WebP images.`
    }
    if (file.size > MAX_IMAGE_SIZE_BYTES) {
      return `"${file.name}" exceeds the 5 MB size limit.`
    }
    return ''
  }

  const handleAddImages = (event) => {
    const files = Array.from(event.target.files || [])
    event.target.value = ''
    if (!files.length) return

    setImageError('')
    const remainingSlots = MAX_DONATION_IMAGES - images.length
    if (remainingSlots <= 0) {
      setImageError(`You can attach up to ${MAX_DONATION_IMAGES} food photographs.`)
      return
    }

    const accepted = []
    for (const file of files.slice(0, remainingSlots)) {
      const err = validateImageFile(file)
      if (err) {
        setImageError(err)
        continue
      }
      accepted.push({
        id: `${file.name}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        file,
        name: file.name,
        sizeKb: Math.round(file.size / 1024),
        previewUrl: URL.createObjectURL(file),
      })
    }

    if (files.length > remainingSlots) {
      setImageError(
        `Only ${MAX_DONATION_IMAGES} images are allowed; extra files were skipped.`,
      )
    }

    if (accepted.length > 0) {
      setImages((prev) => [...prev, ...accepted])
    }
  }

  const handleTriggerReplace = (index) => {
    replaceIndexRef.current = index
    replaceInputRef.current?.click()
  }

  const handleReplaceImage = (event) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    const targetIndex = replaceIndexRef.current
    replaceIndexRef.current = null

    if (!file || targetIndex === null || targetIndex < 0) return

    const err = validateImageFile(file)
    if (err) {
      setImageError(err)
      return
    }

    setImageError('')
    setImages((prev) =>
      prev.map((item, idx) => {
        if (idx !== targetIndex) return item
        URL.revokeObjectURL(item.previewUrl)
        return {
          id: `${file.name}-${Date.now()}`,
          file,
          name: file.name,
          sizeKb: Math.round(file.size / 1024),
          previewUrl: URL.createObjectURL(file),
        }
      }),
    )
  }

  const handleRemoveImage = (index) => {
    setImageError('')
    setImages((prev) => {
      const target = prev[index]
      if (target) {
        URL.revokeObjectURL(target.previewUrl)
      }
      return prev.filter((_, idx) => idx !== index)
    })
  }

  const handleSaveDraft = () => {
    setErrors({})
    setStatusBanner({
      type: 'draft',
      title: 'Draft saved for this session (Demo)',
      message:
        'Your donation draft is held in local page state for preview. Backend draft persistence is not connected yet.',
    })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handlePublish = (event) => {
    event.preventDefault()
    const validationErrors = validateDonationForm(form)

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors)
      setStatusBanner({
        type: 'error',
        title: 'Please review the highlighted fields',
        message:
          'Some required details, quantities, or safety deadline checks need your attention before publishing.',
      })
      window.scrollTo({ top: 0, behavior: 'smooth' })
      return
    }

    setErrors({})
    setStatusBanner({
      type: 'demo-published',
      title: 'Donation validated (Demo only — not yet published)',
      message:
        'All food details and safety deadline checks passed frontend validation. Publishing is not connected to the ShareBite backend API yet.',
    })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <div className="space-y-6 pb-10">
      <PageHeading
        eyebrow="Donor Donation Form"
        title="Create a Food Donation"
        subtitle="Share your surplus food and help nourish someone in your community."
        onBack={() => navigate('/donor/dashboard')}
        backLabel="Back to Overview"
        actions={
          <Badge variant="primary" dot icon={<Leaf className="h-3.5 w-3.5" />}>
            FREE FOOD DONATION
          </Badge>
        }
      />

      {statusBanner && (
        <div
          role="alert"
          className={`flex items-start gap-3 rounded-2xl border px-4 py-3.5 text-sm ${
            statusBanner.type === 'error'
              ? 'border-red-300 bg-red-50 text-red-800'
              : statusBanner.type === 'demo-published'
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

      <form onSubmit={handlePublish} noValidate className="space-y-6">
        {/* 1. FOOD DETAILS */}
        <Card
          title="1. Food Details"
          subtitle="Tell nearby receivers what surplus food is available."
        >
          <div className="grid gap-5 sm:grid-cols-2">
            <Input
              label="Food Name"
              required
              placeholder="e.g. Vegetarian Rice & Curry Packs"
              value={form.foodName}
              onChange={(event) => updateField('foodName', event.target.value)}
              error={errors.foodName}
            />

            <Select
              label="Food Category"
              required
              placeholder="Select food category"
              value={form.foodCategory}
              onChange={(event) => updateField('foodCategory', event.target.value)}
              options={FOOD_CATEGORY_OPTIONS}
              error={errors.foodCategory}
            />

            <div className="sm:col-span-2">
              <Textarea
                label="Food Description"
                required
                rows={3}
                placeholder="Describe the dishes, packaging, freshness, and who this batch is suitable for..."
                value={form.foodDescription}
                onChange={(event) =>
                  updateField('foodDescription', event.target.value)
                }
                error={errors.foodDescription}
                hint="Clear descriptions help receivers confirm food compatibility quickly."
              />
            </div>

            <Input
              label="Available Quantity"
              type="number"
              min="0.1"
              step="any"
              required
              placeholder="e.g. 25"
              value={form.quantity}
              onChange={(event) => updateField('quantity', event.target.value)}
              error={errors.quantity}
              leftIcon={<Package className="h-4 w-4" aria-hidden="true" />}
            />

            <Select
              label="Quantity Unit"
              required
              value={form.quantityUnit}
              onChange={(event) => updateField('quantityUnit', event.target.value)}
              options={QUANTITY_UNIT_OPTIONS}
              error={errors.quantityUnit}
            />
          </div>
        </Card>

        {/* 2. FOOD IMAGE */}
        <Card
          title="2. Food Image"
          subtitle="Upload clear photos of the packaged or prepared food."
        >
          <div className="space-y-4">
            <input
              ref={addInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              multiple
              onChange={handleAddImages}
              className="hidden"
            />
            <input
              ref={replaceInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleReplaceImage}
              className="hidden"
            />

            <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-brand-border bg-brand-cream/55 px-6 py-8 text-center">
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-sage text-brand-forest">
                <ImagePlus className="h-6 w-6" aria-hidden="true" />
              </span>
              <p className="mt-3 text-sm font-semibold text-brand-text">
                Add food photographs ({images.length}/{MAX_DONATION_IMAGES})
              </p>
              <p className="mt-1 text-xs text-brand-muted">
                Supported formats: JPG, PNG, WebP · Maximum 5 MB per photo
              </p>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                className="mt-4"
                leftIcon={<ImagePlus className="h-4 w-4" />}
                onClick={() => addInputRef.current?.click()}
                disabled={images.length >= MAX_DONATION_IMAGES}
              >
                Upload Food Photos
              </Button>
            </div>

            {imageError && (
              <p className="text-xs font-medium text-red-600" role="alert">
                {imageError}
              </p>
            )}

            {images.length > 0 && (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {images.map((item, index) => (
                  <div
                    key={item.id}
                    className="overflow-hidden rounded-2xl border border-brand-border bg-white shadow-xs"
                  >
                    <img
                      src={item.previewUrl}
                      alt={`Uploaded food preview ${index + 1}`}
                      className="aspect-4/3 w-full object-cover"
                    />
                    <div className="p-3 space-y-2">
                      <p className="truncate text-xs font-semibold text-brand-text">
                        {item.name}
                      </p>
                      <p className="text-[11px] text-brand-muted">
                        {item.sizeKb} KB
                      </p>
                      <div className="flex items-center gap-2 pt-1">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          fullWidth
                          leftIcon={<RefreshCw className="h-3.5 w-3.5" />}
                          onClick={() => handleTriggerReplace(index)}
                        >
                          Replace
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          aria-label={`Remove ${item.name}`}
                          onClick={() => handleRemoveImage(index)}
                          className="text-red-600 hover:bg-red-50 px-2.5"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </Card>

        {/* 3. FOOD INFORMATION */}
        <Card
          title="3. Food Information"
          subtitle="Provide preparation, dietary, and storage details to keep recipients safe."
        >
          <div className="grid gap-5 sm:grid-cols-2">
            <Input
              label="Preparation Date and Time"
              type="datetime-local"
              required
              value={form.preparationDateTime}
              onChange={(event) =>
                updateField('preparationDateTime', event.target.value)
              }
              error={errors.preparationDateTime}
            />

            <Select
              label="Food Storage Conditions"
              required
              placeholder="Select storage condition"
              value={form.storageConditions}
              onChange={(event) =>
                updateField('storageConditions', event.target.value)
              }
              options={STORAGE_CONDITION_OPTIONS}
              error={errors.storageConditions}
            />

            <Input
              label="Ingredients"
              placeholder="e.g. Basmati rice, lentils, mixed vegetables, mild spices"
              value={form.ingredients}
              onChange={(event) => updateField('ingredients', event.target.value)}
              hint="List key ingredients used in preparation."
            />

            <Input
              label="Allergens"
              placeholder="e.g. Dairy, nuts, gluten, or None known"
              value={form.allergens}
              onChange={(event) => updateField('allergens', event.target.value)}
              hint="Flag common allergens clearly for safe distribution."
            />

            <div className="sm:col-span-2 space-y-2">
              <span className="block text-sm font-medium text-brand-text">
                Vegetarian / Non-Vegetarian <span className="text-red-600">*</span>
              </span>
              <div
                role="radiogroup"
                aria-label="Vegetarian or Non-Vegetarian"
                className="flex flex-wrap gap-3"
              >
                {DIETARY_TYPE_OPTIONS.map((option) => {
                  const selected = form.dietaryType === option.value
                  return (
                    <button
                      key={option.value}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      onClick={() => updateField('dietaryType', option.value)}
                      className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-secondary ${
                        selected
                          ? 'border-brand-primary bg-brand-sage text-brand-forest ring-1 ring-brand-primary/25'
                          : 'border-brand-border bg-white text-brand-text hover:bg-brand-cream'
                      }`}
                    >
                      <span
                        className={`h-2.5 w-2.5 rounded-full ${
                          option.value === 'Vegetarian'
                            ? 'bg-brand-primary'
                            : 'bg-amber-600'
                        }`}
                        aria-hidden="true"
                      />
                      <span>{option.label}</span>
                    </button>
                  )
                })}
              </div>
              {errors.dietaryType && (
                <p className="text-xs font-medium text-red-600" role="alert">
                  {errors.dietaryType}
                </p>
              )}
            </div>
          </div>
        </Card>

        {/* 4. PICKUP DETAILS */}
        <Card
          title="4. Pickup Details"
          subtitle="Set pickup location, timing window, safety deadlines, and transportation preference."
        >
          <div className="grid gap-5 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <Input
                label="Pickup Location"
                required
                placeholder="e.g. Indiranagar 12th Main, Bengaluru"
                value={form.pickupLocation}
                onChange={(event) =>
                  updateField('pickupLocation', event.target.value)
                }
                error={errors.pickupLocation}
                leftIcon={<MapPin className="h-4 w-4" aria-hidden="true" />}
              />
            </div>

            <Input
              label="Available From"
              type="datetime-local"
              required
              value={form.availableFrom}
              onChange={(event) =>
                updateField('availableFrom', event.target.value)
              }
              error={errors.availableFrom}
            />

            <Input
              label="Available Until"
              type="datetime-local"
              required
              min={form.availableFrom || undefined}
              max={form.foodSafetyDeadline || undefined}
              value={form.availableUntil}
              onChange={(event) =>
                updateField('availableUntil', event.target.value)
              }
              error={errors.availableUntil}
            />

            <Input
              label="Actual Safe-Consumption Deadline"
              type="datetime-local"
              required
              value={form.safeConsumptionDeadline}
              onChange={(event) =>
                updateField('safeConsumptionDeadline', event.target.value)
              }
              error={errors.safeConsumptionDeadline}
              hint="Actual time after which the food is no longer safe to consume."
            />

            <Input
              label="Food Safety Deadline"
              type="datetime-local"
              required
              max={form.safeConsumptionDeadline || undefined}
              value={form.foodSafetyDeadline}
              onChange={(event) =>
                updateField('foodSafetyDeadline', event.target.value)
              }
              error={errors.foodSafetyDeadline}
              hint="Must not be later than the actual safe-consumption deadline."
            />

            <div className="sm:col-span-2 space-y-2">
              <span className="block text-sm font-medium text-brand-text">
                Transportation Preference <span className="text-red-600">*</span>
              </span>
              <div
                role="radiogroup"
                aria-label="Transportation preference"
                className="grid gap-3 md:grid-cols-3"
              >
                {TRANSPORT_PREFERENCE_OPTIONS.map((option) => {
                  const selected = form.transportationPreference === option.value
                  return (
                    <button
                      key={option.value}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      onClick={() =>
                        updateField('transportationPreference', option.value)
                      }
                      className={`flex flex-col items-start rounded-xl border p-4 text-left transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-secondary ${
                        selected
                          ? 'border-brand-primary bg-brand-sage/65 ring-1 ring-brand-primary/25'
                          : 'border-brand-border bg-brand-cream/40 hover:border-brand-primary/35 hover:bg-brand-cream'
                      }`}
                    >
                      <span className="inline-flex items-center gap-2 text-sm font-bold text-brand-forest">
                        <Truck className="h-4 w-4 text-brand-primary" aria-hidden="true" />
                        <span>{option.label}</span>
                      </span>
                      <span className="mt-1 text-xs leading-5 text-brand-muted">
                        {option.hint}
                      </span>
                    </button>
                  )
                })}
              </div>
              {errors.transportationPreference && (
                <p className="text-xs font-medium text-red-600" role="alert">
                  {errors.transportationPreference}
                </p>
              )}
            </div>
          </div>
        </Card>

        {/* 5. ADDITIONAL INFORMATION */}
        <Card
          title="5. Additional Information"
          subtitle="Optional instructions and preferred coordination method."
        >
          <div className="grid gap-5 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <Textarea
                label="Special Instructions"
                rows={3}
                placeholder="Gate access notes, whether receivers should bring insulated containers, or parking guidance..."
                value={form.specialInstructions}
                onChange={(event) =>
                  updateField('specialInstructions', event.target.value)
                }
              />
            </div>

            <Select
              label="Contact Preference"
              value={form.contactPreference}
              onChange={(event) =>
                updateField('contactPreference', event.target.value)
              }
              options={CONTACT_PREFERENCE_OPTIONS}
              hint="Avoid sharing sensitive personal details publicly; coordination occurs after acceptance."
            />
          </div>
        </Card>

        {/* Action Buttons */}
        <div className="flex flex-col-reverse gap-3 rounded-3xl border border-brand-border bg-white p-5 shadow-xs sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-brand-muted">
            Demo form only — publishing is not yet connected to the backend server.
          </p>

          <div className="flex flex-wrap items-center gap-3">
            <Button
              type="button"
              variant="outline"
              leftIcon={<Save className="h-4 w-4" />}
              onClick={handleSaveDraft}
            >
              Save as Draft
            </Button>

            <Button
              type="button"
              variant="secondary"
              leftIcon={<Eye className="h-4 w-4" />}
              onClick={() => setPreviewOpen(true)}
            >
              Preview Donation
            </Button>

            <Button
              type="submit"
              variant="primary"
              rightIcon={<Send className="h-4 w-4" />}
            >
              Publish Donation
            </Button>
          </div>
        </div>
      </form>

      {/* Donation Preview Modal */}
      <Modal
        isOpen={previewOpen}
        onClose={() => setPreviewOpen(false)}
        title="Donation Listing Preview"
        description="Preview how your free food donation will appear to eligible community receivers."
        size="lg"
        footer={
          <>
            <Button variant="outline" onClick={() => setPreviewOpen(false)}>
              Continue Editing
            </Button>
            <Button
              variant="primary"
              rightIcon={<Send className="h-4 w-4" />}
              onClick={(event) => {
                setPreviewOpen(false)
                handlePublish(event)
              }}
            >
              Publish Donation
            </Button>
          </>
        }
      >
        <div className="space-y-5">
          {images.length > 0 ? (
            <div className="overflow-hidden rounded-2xl border border-brand-border">
              <img
                src={images[0].previewUrl}
                alt="Donation preview"
                className="aspect-16/9 w-full object-cover"
              />
            </div>
          ) : (
            <div className="flex aspect-16/9 items-center justify-center rounded-2xl border border-dashed border-brand-border bg-brand-cream text-xs text-brand-muted">
              No food photo uploaded yet
            </div>
          )}

          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="primary" size="sm">
              FREE FOOD DONATION
            </Badge>
            {form.foodCategory && (
              <Badge variant="neutral" size="sm">
                {form.foodCategory}
              </Badge>
            )}
            <Badge variant="success" size="sm">
              {form.dietaryType}
            </Badge>
          </div>

          <div>
            <h3 className="text-xl font-bold text-brand-forest">
              {form.foodName.trim() || 'Untitled Food Donation'}
            </h3>
            <p className="mt-1.5 text-sm leading-6 text-brand-muted">
              {form.foodDescription.trim() ||
                'No description entered yet.'}
            </p>
          </div>

          <div className="grid gap-3 rounded-2xl border border-brand-border bg-brand-cream/65 p-4 text-xs sm:grid-cols-2 sm:text-sm">
            <div className="flex items-center gap-2">
              <Package className="h-4 w-4 shrink-0 text-brand-primary" aria-hidden="true" />
              <span>
                <strong>Quantity:</strong>{' '}
                {form.quantity ? `${form.quantity} ${form.quantityUnit}` : 'Not set'}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4 shrink-0 text-brand-primary" aria-hidden="true" />
              <span>
                <strong>Pickup:</strong> {form.pickupLocation || 'Not set'}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 shrink-0 text-brand-primary" aria-hidden="true" />
              <span>
                <strong>Window:</strong>{' '}
                {form.availableFrom
                  ? `${formatDateTimeLabel(form.availableFrom)} – ${formatDateTimeLabel(form.availableUntil)}`
                  : 'Not set'}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 shrink-0 text-brand-primary" aria-hidden="true" />
              <span>
                <strong>Safety Deadline:</strong>{' '}
                {formatDateTimeLabel(form.foodSafetyDeadline)}
              </span>
            </div>
            <div className="flex items-center gap-2 sm:col-span-2">
              <Truck className="h-4 w-4 shrink-0 text-brand-primary" aria-hidden="true" />
              <span>
                <strong>Transport:</strong> {form.transportationPreference}
              </span>
            </div>
          </div>

          {(form.ingredients || form.allergens || form.storageConditions || form.specialInstructions) && (
            <div className="space-y-1.5 text-xs text-brand-muted sm:text-sm">
              {form.storageConditions && (
                <p>
                  <strong className="text-brand-text">Storage:</strong>{' '}
                  {form.storageConditions}
                </p>
              )}
              {form.ingredients && (
                <p>
                  <strong className="text-brand-text">Ingredients:</strong>{' '}
                  {form.ingredients}
                </p>
              )}
              {form.allergens && (
                <p>
                  <strong className="text-brand-text">Allergens:</strong>{' '}
                  {form.allergens}
                </p>
              )}
              {form.specialInstructions && (
                <p>
                  <strong className="text-brand-text">Instructions:</strong>{' '}
                  {form.specialInstructions}
                </p>
              )}
            </div>
          )}
        </div>
      </Modal>
    </div>
  )
}
