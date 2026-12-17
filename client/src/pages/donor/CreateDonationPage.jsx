import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Compass,
  Eye,
  ImagePlus,
  Leaf,
  Link2,
  MapPin,
  Package,
  Plus,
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
  MAX_DONATION_IMAGES,
  MAX_IMAGE_SIZE_BYTES,
  STORAGE_CONDITION_OPTIONS,
} from '../../data/donationFormOptions.js'
import {
  createDonation,
  DONATION_CATEGORY_API_OPTIONS,
  DONATION_FOOD_TYPE_API_OPTIONS,
  DONATION_TRANSPORT_API_OPTIONS,
  DONATION_UNIT_API_OPTIONS,
  formatCategoryLabel,
  formatFoodTypeLabel,
  formatTransportLabel,
  formatUnitLabel,
} from '../../services'
import { formatDateTimeLabel, validateDonationForm } from '../../utils'

const INITIAL_FORM = {
  foodName: '',
  foodCategory: '',
  foodDescription: '',
  quantity: '',
  quantityUnit: 'plates',
  preparationDateTime: '',
  ingredients: '',
  allergens: '',
  storageConditions: '',
  dietaryType: 'vegetarian',
  pickupLocation: '',
  latitude: '',
  longitude: '',
  availableFrom: '',
  availableUntil: '',
  safeConsumptionDeadline: '',
  foodSafetyDeadline: '',
  transportationPreference: 'receiver_collection',
  specialInstructions: '',
  contactPreference: 'In-app coordination',
}

function isValidHttpUrl(raw) {
  try {
    const parsed = new URL(raw)
    return parsed.protocol === 'http:' || parsed.protocol === 'https:'
  } catch {
    return false
  }
}

/**
 * Create a Food Donation page integrated with POST /api/v1/donations.
 */
export default function CreateDonationPage() {
  const navigate = useNavigate()

  const [form, setForm] = useState(INITIAL_FORM)
  const [images, setImages] = useState([])
  const [imageUrlInput, setImageUrlInput] = useState('')
  const [imageUrls, setImageUrls] = useState([])
  const [imageError, setImageError] = useState('')
  const [errors, setErrors] = useState({})
  const [statusBanner, setStatusBanner] = useState(null)
  const [previewOpen, setPreviewOpen] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)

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
    if (errors.coordinates && (field === 'latitude' || field === 'longitude')) {
      setErrors((prev) => ({ ...prev, coordinates: '' }))
    }
    if (statusBanner) {
      setStatusBanner(null)
    }
  }

  const validateImageFile = (file) => {
    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      return `"${file.name}" is not supported. Please select JPG, PNG, or WebP images.`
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
      setImageError(`You can preview up to ${MAX_DONATION_IMAGES} local photographs.`)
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

  const handleAddImageUrl = () => {
    const trimmed = imageUrlInput.trim()
    setImageError('')
    if (!trimmed) return

    if (!isValidHttpUrl(trimmed)) {
      setImageError('Please enter a valid http:// or https:// image URL.')
      return
    }
    if (imageUrls.length >= 10) {
      setImageError('You can attach up to 10 image URLs.')
      return
    }
    if (imageUrls.includes(trimmed)) {
      setImageError('This image URL is already added.')
      return
    }

    setImageUrls((prev) => [...prev, trimmed])
    setImageUrlInput('')
  }

  const handleRemoveImageUrl = (index) => {
    setImageUrls((prev) => prev.filter((_, idx) => idx !== index))
  }

  const handleUseCurrentCoordinates = () => {
    if (!navigator.geolocation) {
      setErrors((prev) => ({
        ...prev,
        coordinates: 'Geolocation is not supported by your browser.',
      }))
      return
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        updateField('latitude', position.coords.latitude.toFixed(6))
        updateField('longitude', position.coords.longitude.toFixed(6))
      },
      () => {
        setErrors((prev) => ({
          ...prev,
          coordinates:
            'Unable to retrieve your current coordinates. You can enter them manually or leave them blank.',
        }))
      },
    )
  }

  const buildBackendPayload = (actionMode) => {
    const combinedDescription = form.specialInstructions.trim()
      ? `${form.foodDescription.trim()}\n\nSpecial instructions: ${form.specialInstructions.trim()}`
      : form.foodDescription.trim()

    const allergens = form.allergens
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean)

    const payload = {
      foodName: form.foodName.trim(),
      category: form.foodCategory,
      description: combinedDescription.slice(0, 1500),
      quantity: Number(form.quantity),
      unit: form.quantityUnit,
      images: imageUrls,
      foodType: form.dietaryType,
      ingredients: form.ingredients.trim(),
      allergens,
      storageInstructions: form.storageConditions,
      preparedAt: new Date(form.preparationDateTime).toISOString(),
      safetyDeadline: new Date(form.foodSafetyDeadline).toISOString(),
      pickupAddress: form.pickupLocation.trim(),
      pickupStartTime: new Date(form.availableFrom).toISOString(),
      pickupEndTime: new Date(form.availableUntil).toISOString(),
      transportationPreference: form.transportationPreference,
      action: actionMode,
    }

    if (form.latitude && form.longitude) {
      payload.location = {
        type: 'Point',
        coordinates: [Number(form.longitude), Number(form.latitude)],
      }
    }

    return payload
  }

  const submitToBackend = async (actionMode) => {
    if (isSubmitting) return

    const validationErrors = validateDonationForm(form, { mode: actionMode })
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors)
      setStatusBanner({
        type: 'error',
        title: 'Please review the highlighted fields',
        message:
          'Some required details, quantities, or safety deadline checks need your attention before submitting.',
      })
      window.scrollTo({ top: 0, behavior: 'smooth' })
      return
    }

    setErrors({})
    setIsSubmitting(true)
    try {
      const payload = buildBackendPayload(actionMode)
      const response = await createDonation(payload)

      imageUrlsRef.current.forEach((url) => URL.revokeObjectURL(url))
      setImages([])
      setImageUrls([])
      setImageUrlInput('')
      setForm(INITIAL_FORM)

      setStatusBanner({
        type: actionMode === 'draft' ? 'draft' : 'published',
        title:
          actionMode === 'draft'
            ? 'Donation Draft Saved'
            : 'Donation Published',
        message:
          response?.message ||
          (actionMode === 'draft'
            ? 'Your draft donation has been saved to your account.'
            : 'Your food donation is now live for nearby verified receivers.'),
        createdId: response?.donation?.id || null,
      })
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } catch (error) {
      if (Array.isArray(error?.errors) && error.errors.length > 0) {
        const mapped = {}
        const backendToFormField = {
          category: 'foodCategory',
          description: 'foodDescription',
          unit: 'quantityUnit',
          preparedAt: 'preparationDateTime',
          safetyDeadline: 'foodSafetyDeadline',
          pickupAddress: 'pickupLocation',
          pickupStartTime: 'availableFrom',
          pickupEndTime: 'availableUntil',
          foodType: 'dietaryType',
          location: 'coordinates',
        }
        error.errors.forEach((item) => {
          if (item?.field && item?.message) {
            const targetKey = backendToFormField[item.field] || item.field
            if (!mapped[targetKey]) mapped[targetKey] = item.message
          }
        })
        if (Object.keys(mapped).length > 0) {
          setErrors((prev) => ({ ...prev, ...mapped }))
        }
      }

      setStatusBanner({
        type: 'error',
        title: 'Unable to save donation',
        message:
          error?.message ||
          'Could not submit your donation right now. Please try again.',
      })
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleSaveDraft = () => submitToBackend('draft')
  const handlePublish = (event) => {
    event?.preventDefault?.()
    submitToBackend('publish')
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
          className={`flex flex-wrap items-start justify-between gap-3 rounded-2xl border px-4 py-3.5 text-sm ${
            statusBanner.type === 'error'
              ? 'border-red-300 bg-red-50 text-red-800'
              : statusBanner.type === 'published'
                ? 'border-brand-primary/35 bg-brand-sage/75 text-brand-forest'
                : 'border-brand-forest/20 bg-brand-yellow/65 text-brand-forest'
          }`}
        >
          <div className="flex items-start gap-3">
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

          {statusBanner.type !== 'error' && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => navigate('/donor/donations')}
            >
              View My Donations
            </Button>
          )}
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
              options={DONATION_CATEGORY_API_OPTIONS}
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
              options={DONATION_UNIT_API_OPTIONS}
              error={errors.quantityUnit}
            />
          </div>
        </Card>

        {/* 2. FOOD IMAGE */}
        <Card
          title="2. Food Images"
          subtitle="Attach verified http(s) photo URLs or preview local photos before publishing."
        >
          <div className="space-y-4">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-end">
              <div className="flex-1">
                <Input
                  label="Food Photo URL (optional)"
                  type="url"
                  placeholder="https://example.com/photos/food-donation.jpg"
                  value={imageUrlInput}
                  onChange={(event) => {
                    setImageUrlInput(event.target.value)
                    if (imageError) setImageError('')
                  }}
                  leftIcon={<Link2 className="h-4 w-4" aria-hidden="true" />}
                  hint="Public http(s) image URLs are saved with your donation listing."
                />
              </div>
              <Button
                type="button"
                variant="secondary"
                size="md"
                leftIcon={<Plus className="h-4 w-4" />}
                onClick={handleAddImageUrl}
              >
                Add URL
              </Button>
            </div>

            {imageUrls.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {imageUrls.map((url, idx) => (
                  <span
                    key={url}
                    className="inline-flex items-center gap-2 rounded-full border border-brand-border bg-brand-cream px-3 py-1 text-xs text-brand-forest"
                  >
                    <span className="max-w-xs truncate">{url}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveImageUrl(idx)}
                      aria-label={`Remove URL ${idx + 1}`}
                      className="text-red-600 hover:text-red-800 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </span>
                ))}
              </div>
            )}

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

            <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-brand-border bg-brand-cream/55 px-6 py-6 text-center">
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-brand-sage text-brand-forest">
                <ImagePlus className="h-5 w-5" aria-hidden="true" />
              </span>
              <p className="mt-2.5 text-sm font-semibold text-brand-text">
                Local photo preview ({images.length}/{MAX_DONATION_IMAGES})
              </p>
              <p className="mt-1 text-xs text-brand-muted">
                Note: Binary file upload storage is not enabled yet — only http(s) URLs above are submitted to the server.
              </p>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="mt-3"
                leftIcon={<ImagePlus className="h-4 w-4" />}
                onClick={() => addInputRef.current?.click()}
                disabled={images.length >= MAX_DONATION_IMAGES}
              >
                Preview Local Photos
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
                      alt={`Local food preview ${index + 1}`}
                      className="aspect-4/3 w-full object-cover"
                    />
                    <div className="p-3 space-y-2">
                      <p className="truncate text-xs font-semibold text-brand-text">
                        {item.name}
                      </p>
                      <p className="text-[11px] text-brand-muted">
                        {item.sizeKb} KB (preview only)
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
              label="Allergens (comma-separated)"
              placeholder="e.g. Dairy, Nuts, Gluten"
              value={form.allergens}
              onChange={(event) => updateField('allergens', event.target.value)}
              hint="Separate multiple allergens with commas; leave empty if none."
            />

            <div className="sm:col-span-2 space-y-2">
              <span className="block text-sm font-medium text-brand-text">
                Dietary Classification <span className="text-red-600">*</span>
              </span>
              <div
                role="radiogroup"
                aria-label="Dietary classification"
                className="flex flex-wrap gap-3"
              >
                {DONATION_FOOD_TYPE_API_OPTIONS.map((option) => {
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
                          option.value === 'vegetarian' || option.value === 'vegan'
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
          subtitle="Set pickup address, optional coordinates, timing window, safety deadlines, and transportation preference."
        >
          <div className="grid gap-5 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <Input
                label="Pickup Location / Full Address"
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
              label="Latitude (Optional, for distance matching)"
              type="number"
              step="any"
              placeholder="e.g. 12.9716"
              value={form.latitude}
              onChange={(event) => updateField('latitude', event.target.value)}
            />

            <div className="space-y-1.5">
              <Input
                label="Longitude (Optional)"
                type="number"
                step="any"
                placeholder="e.g. 77.5946"
                value={form.longitude}
                onChange={(event) => updateField('longitude', event.target.value)}
              />
              <button
                type="button"
                onClick={handleUseCurrentCoordinates}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-primary hover:underline cursor-pointer"
              >
                <Compass className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Fill with current browser location</span>
              </button>
            </div>

            {errors.coordinates && (
              <p className="sm:col-span-2 text-xs font-medium text-red-600" role="alert">
                {errors.coordinates}
              </p>
            )}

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
                {DONATION_TRANSPORT_API_OPTIONS.map((option) => {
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
          subtitle="Optional handover notes included with your listing description."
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
              hint="Exact pickup address stays private until a request is approved."
            />
          </div>
        </Card>

        {/* Action Buttons */}
        <div className="flex flex-col-reverse gap-3 rounded-3xl border border-brand-border bg-white p-5 shadow-xs sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-brand-muted">
            All published listings automatically respect your food safety deadline.
          </p>

          <div className="flex flex-wrap items-center gap-3">
            <Button
              type="button"
              variant="outline"
              leftIcon={<Save className="h-4 w-4" />}
              loading={isSubmitting}
              disabled={isSubmitting}
              onClick={handleSaveDraft}
            >
              Save as Draft
            </Button>

            <Button
              type="button"
              variant="secondary"
              leftIcon={<Eye className="h-4 w-4" />}
              disabled={isSubmitting}
              onClick={() => setPreviewOpen(true)}
            >
              Preview Donation
            </Button>

            <Button
              type="submit"
              variant="primary"
              loading={isSubmitting}
              disabled={isSubmitting}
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
              loading={isSubmitting}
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
          {imageUrls.length > 0 ? (
            <div className="overflow-hidden rounded-2xl border border-brand-border">
              <img
                src={imageUrls[0]}
                alt="Donation preview"
                className="aspect-16/9 w-full object-cover"
              />
            </div>
          ) : images.length > 0 ? (
            <div className="overflow-hidden rounded-2xl border border-brand-border">
              <img
                src={images[0].previewUrl}
                alt="Local donation preview"
                className="aspect-16/9 w-full object-cover"
              />
            </div>
          ) : (
            <div className="flex aspect-16/9 items-center justify-center rounded-2xl border border-dashed border-brand-border bg-brand-cream text-xs text-brand-muted">
              No food photo attached yet
            </div>
          )}

          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="primary" size="sm">
              FREE FOOD DONATION
            </Badge>
            {form.foodCategory && (
              <Badge variant="neutral" size="sm">
                {formatCategoryLabel(form.foodCategory)}
              </Badge>
            )}
            <Badge variant="success" size="sm">
              {formatFoodTypeLabel(form.dietaryType)}
            </Badge>
          </div>

          <div>
            <h3 className="text-xl font-bold text-brand-forest">
              {form.foodName.trim() || 'Untitled Food Donation'}
            </h3>
            <p className="mt-1.5 text-sm leading-6 text-brand-muted">
              {form.foodDescription.trim() || 'No description entered yet.'}
            </p>
          </div>

          <div className="grid gap-3 rounded-2xl border border-brand-border bg-brand-cream/65 p-4 text-xs sm:grid-cols-2 sm:text-sm">
            <div className="flex items-center gap-2">
              <Package className="h-4 w-4 shrink-0 text-brand-primary" aria-hidden="true" />
              <span>
                <strong>Quantity:</strong>{' '}
                {form.quantity
                  ? `${form.quantity} ${formatUnitLabel(form.quantityUnit)}`
                  : 'Not set'}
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
                <strong>Transport:</strong>{' '}
                {formatTransportLabel(form.transportationPreference)}
              </span>
            </div>
          </div>

          {(form.ingredients ||
            form.allergens ||
            form.storageConditions ||
            form.specialInstructions) && (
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
