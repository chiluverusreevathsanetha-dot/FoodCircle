import { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import {
  AlertCircle,
  Bell,
  Building2,
  Camera,
  CheckCircle2,
  Clock,
  Eye,
  EyeOff,
  KeyRound,
  LogOut,
  Mail,
  MapPin,
  Phone,
  Save,
  ShieldCheck,
  SlidersHorizontal,
  Trash2,
  User,
  Users,
  UtensilsCrossed,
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
  FOOD_CATEGORY_OPTIONS,
  MAX_IMAGE_SIZE_BYTES,
} from '../../data/donationFormOptions.js'
import {
  INITIAL_RECEIVER_PROFILE,
  RECEIVER_NOTIFICATION_OPTIONS,
} from '../../data/receiverProfileData.js'
import {
  DIETARY_RESTRICTION_OPTIONS,
  MAX_DISTANCE_OPTIONS,
  ORGANIZATION_TYPE_OPTIONS,
  RECEIVER_DIETARY_PREFERENCES,
  TRANSPORT_CAPABILITY_OPTIONS,
} from '../../data/receiverRequirementsData.js'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const PIN_PATTERN = /^\d{6}$/
const PHONE_PATTERN = /^[+\d\s()-]{8,18}$/

/**
 * Reusable pill multi-select group for food categories and dietary preferences.
 */
function PreferencePillGroup({ icon: Icon, label, options, selectedValues, onToggle, error }) {
  return (
    <div className="space-y-2.5">
      <span className="flex items-center gap-2 text-sm font-medium text-brand-text">
        {Icon && <Icon className="h-4 w-4 text-brand-primary" aria-hidden="true" />}
        <span>{label}</span>
      </span>
      <div className="flex flex-wrap gap-2.5">
        {options.map((option) => {
          const isSelected = selectedValues.includes(option.value)
          return (
            <button
              key={option.value}
              type="button"
              aria-pressed={isSelected}
              onClick={() => onToggle(option.value)}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-secondary sm:text-sm ${
                isSelected
                  ? 'border-brand-primary bg-brand-sage text-brand-forest'
                  : 'border-brand-border bg-white text-brand-muted hover:bg-brand-cream hover:text-brand-text'
              }`}
            >
              {isSelected && (
                <CheckCircle2 className="h-3.5 w-3.5 text-brand-primary" aria-hidden="true" />
              )}
              <span>{option.label}</span>
            </button>
          )
        })}
      </div>
      {error && (
        <p className="text-xs font-medium text-red-600" role="alert">
          {error}
        </p>
      )}
    </div>
  )
}

/**
 * Validates organization profile, location, and receiving preference fields.
 */
function validateReceiverProfileForm(profile) {
  const errors = {}

  if (!profile.organizationName.trim()) {
    errors.organizationName = 'Organization name is required.'
  }
  if (!profile.organizationType) {
    errors.organizationType = 'Please select an organization type.'
  }
  if (!profile.contactPersonName.trim()) {
    errors.contactPersonName = 'Contact person name is required.'
  }

  const trimmedEmail = profile.email.trim()
  if (!trimmedEmail) {
    errors.email = 'Registered email address is required.'
  } else if (!EMAIL_PATTERN.test(trimmedEmail)) {
    errors.email = 'Please enter a valid email address.'
  }

  const trimmedPhone = profile.phone.trim()
  if (!trimmedPhone) {
    errors.phone = 'Phone number is required.'
  } else if (!PHONE_PATTERN.test(trimmedPhone)) {
    errors.phone = 'Please enter a valid phone number.'
  }

  const peopleCount = Number(profile.peopleServed)
  if (!profile.peopleServed || Number.isNaN(peopleCount) || peopleCount <= 0) {
    errors.peopleServed = 'Enter a valid number of people served (greater than 0).'
  }

  if (!profile.state.trim()) {
    errors.state = 'State is required.'
  }
  if (!profile.city.trim()) {
    errors.city = 'City is required.'
  }
  if (!profile.area.trim()) {
    errors.area = 'Area / Locality is required.'
  }
  if (!profile.fullAddress.trim()) {
    errors.fullAddress = 'Full address is required.'
  }
  if (!PIN_PATTERN.test(profile.pinCode.trim())) {
    errors.pinCode = 'Enter a valid 6-digit PIN code.'
  }

  if (profile.preferredFoodCategories.length === 0) {
    errors.preferredFoodCategories = 'Select at least one preferred food category.'
  }
  if (profile.dietaryRequirements.length === 0) {
    errors.dietaryRequirements = 'Select at least one dietary requirement.'
  }
  if (!profile.preferredPickupTime.trim()) {
    errors.preferredPickupTime = 'Preferred pickup time is required.'
  }

  return errors
}

/**
 * FoodCircle Receiver Organization Profile & Settings page inside Receiver Dashboard Layout.
 */
export default function ReceiverProfileSettingsPage() {
  const navigate = useNavigate()
  const location = useLocation()

  const [profile, setProfile] = useState(INITIAL_RECEIVER_PROFILE)
  const [logoPreview, setLogoPreview] = useState(null)
  const [logoError, setLogoError] = useState('')
  const [errors, setErrors] = useState({})
  const [statusBanner, setStatusBanner] = useState(null)
  const [lastSavedLabel, setLastSavedLabel] = useState('Not saved yet (demo defaults)')

  const [logoutModalOpen, setLogoutModalOpen] = useState(false)
  const [passwordModalOpen, setPasswordModalOpen] = useState(false)
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  })
  const [showPasswords, setShowPasswords] = useState(false)
  const [passwordError, setPasswordError] = useState('')

  const logoInputRef = useRef(null)
  const logoUrlRef = useRef(null)
  const accountSectionRef = useRef(null)

  useEffect(() => {
    logoUrlRef.current = logoPreview?.url || null
  }, [logoPreview])

  useEffect(() => {
    return () => {
      if (logoUrlRef.current) {
        URL.revokeObjectURL(logoUrlRef.current)
      }
    }
  }, [])

  useEffect(() => {
    if (location.pathname.endsWith('/settings')) {
      accountSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }, [location.pathname])

  const updateField = (field, value) => {
    setProfile((prev) => ({ ...prev, [field]: value }))
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }))
    }
    if (statusBanner) {
      setStatusBanner(null)
    }
  }

  const toggleArrayField = (field, value) => {
    setProfile((prev) => {
      const current = prev[field]
      if (field === 'dietaryRequirements') {
        if (value === 'No Preference') {
          return {
            ...prev,
            dietaryRequirements: current.includes('No Preference')
              ? []
              : ['No Preference'],
          }
        }
        const withoutNoPref = current.filter((item) => item !== 'No Preference')
        const next = withoutNoPref.includes(value)
          ? withoutNoPref.filter((item) => item !== value)
          : [...withoutNoPref, value]
        return { ...prev, dietaryRequirements: next }
      }

      const next = current.includes(value)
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

  const toggleNotificationPref = (key) => {
    setProfile((prev) => ({
      ...prev,
      notifications: {
        ...prev.notifications,
        [key]: !prev.notifications[key],
      },
    }))
    if (statusBanner) setStatusBanner(null)
  }

  const handleLogoChange = (event) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return

    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      setLogoError('Please choose a JPG, PNG, or WebP organization logo.')
      return
    }
    if (file.size > MAX_IMAGE_SIZE_BYTES) {
      setLogoError('Organization logo must be 5 MB or smaller.')
      return
    }

    setLogoError('')
    if (logoPreview?.url) {
      URL.revokeObjectURL(logoPreview.url)
    }
    setLogoPreview({
      url: URL.createObjectURL(file),
      name: file.name,
    })
  }

  const handleRemoveLogo = () => {
    setLogoError('')
    if (logoPreview?.url) {
      URL.revokeObjectURL(logoPreview.url)
    }
    setLogoPreview(null)
  }

  const handleSaveProfile = (event) => {
    event.preventDefault()
    const nextErrors = validateReceiverProfileForm(profile)
    setErrors(nextErrors)

    if (Object.keys(nextErrors).length > 0) {
      setStatusBanner({
        type: 'error',
        title: 'Please fix the highlighted organization fields',
        message: 'Check required contact, location, or food preference fields before saving.',
      })
      window.scrollTo({ top: 0, behavior: 'smooth' })
      return
    }

    setLastSavedLabel(
      `Saved in demo state at ${new Date().toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      })}`,
    )
    setStatusBanner({
      type: 'success',
      title: 'Organization profile & preferences saved (Demo only)',
      message:
        'Changes are stored in local session state for preview. Connect the backend API to persist organization settings.',
    })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handlePasswordSubmit = (event) => {
    event.preventDefault()
    const { currentPassword, newPassword, confirmPassword } = passwordForm

    if (!currentPassword || !newPassword || !confirmPassword) {
      setPasswordError('Please fill in all password fields.')
      return
    }
    if (newPassword.length < 8) {
      setPasswordError('New password must be at least 8 characters long.')
      return
    }
    if (newPassword !== confirmPassword) {
      setPasswordError('New password and confirmation do not match.')
      return
    }

    setPasswordError('')
    setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' })
    setPasswordModalOpen(false)
    setStatusBanner({
      type: 'success',
      title: 'Password form validated (Demo only)',
      message:
        'No actual password was changed or stored. Connect the backend authentication API to update account credentials.',
    })
  }

  const initials = (profile.organizationName || 'FC')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('')

  return (
    <div className="space-y-6 pb-10">
      <PageHeading
        eyebrow="Receiver Organization"
        title="Organization Profile & Settings"
        subtitle="Manage your organization information, food requirements and account preferences."
        onBack={() => navigate('/receiver/dashboard')}
        backLabel="Back to Overview"
        actions={
          <Badge variant="warning" size="sm">
            Demo Profile State
          </Badge>
        }
      />

      {statusBanner && (
        <div
          role="alert"
          className={`flex items-start gap-3 rounded-2xl border px-4 py-3.5 text-sm ${
            statusBanner.type === 'error'
              ? 'border-red-300 bg-red-50 text-red-800'
              : 'border-brand-primary/35 bg-brand-sage/70 text-brand-forest'
          }`}
        >
          {statusBanner.type === 'error' ? (
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
          ) : (
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
          )}
          <div>
            <p className="font-bold">{statusBanner.title}</p>
            <p className="mt-0.5 text-xs opacity-90 sm:text-sm">
              {statusBanner.message}
            </p>
          </div>
        </div>
      )}

      <form onSubmit={handleSaveProfile} noValidate className="space-y-6">
        {/* SECTION 1 — ORGANIZATION PROFILE */}
        <Card
          title="1. Organization Profile"
          subtitle="Keep your receiving organization’s identity and primary contact details accurate for donors."
        >
          <div className="space-y-6">
            {/* Organization Logo / Profile Image */}
            <div className="flex flex-col gap-4 rounded-2xl border border-brand-border bg-brand-cream/55 p-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-4">
                {logoPreview ? (
                  <img
                    src={logoPreview.url}
                    alt="Organization logo preview"
                    className="h-18 w-18 shrink-0 rounded-2xl object-cover ring-2 ring-brand-primary/25"
                  />
                ) : (
                  <span className="flex h-18 w-18 shrink-0 items-center justify-center rounded-2xl bg-brand-primary text-xl font-bold text-white shadow-xs">
                    {initials || 'FC'}
                  </span>
                )}
                <div>
                  <p className="text-sm font-bold text-brand-text">
                    Organization Logo / Profile Image
                  </p>
                  <p className="mt-0.5 text-xs text-brand-muted">
                    JPG, PNG, or WebP · Max 5 MB
                  </p>
                  {logoError && (
                    <p className="mt-1 text-xs font-medium text-red-600" role="alert">
                      {logoError}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <input
                  ref={logoInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleLogoChange}
                  className="hidden"
                />
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  leftIcon={<Camera className="h-4 w-4" />}
                  onClick={() => logoInputRef.current?.click()}
                >
                  {logoPreview ? 'Replace Image' : 'Upload Image'}
                </Button>
                {logoPreview && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={handleRemoveLogo}
                    className="text-red-600 hover:bg-red-50"
                    leftIcon={<Trash2 className="h-4 w-4" />}
                  >
                    Remove
                  </Button>
                )}
              </div>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <Input
                label="Organization Name"
                required
                value={profile.organizationName}
                onChange={(event) => updateField('organizationName', event.target.value)}
                error={errors.organizationName}
                leftIcon={<Building2 className="h-4 w-4" aria-hidden="true" />}
              />

              <Select
                label="Organization Type"
                required
                value={profile.organizationType}
                onChange={(event) => updateField('organizationType', event.target.value)}
                options={ORGANIZATION_TYPE_OPTIONS}
                error={errors.organizationType}
              />

              <Input
                label="Contact Person Name"
                required
                value={profile.contactPersonName}
                onChange={(event) => updateField('contactPersonName', event.target.value)}
                error={errors.contactPersonName}
                leftIcon={<User className="h-4 w-4" aria-hidden="true" />}
              />

              <Input
                label="Registered Email Address"
                type="email"
                required
                value={profile.email}
                onChange={(event) => updateField('email', event.target.value)}
                error={errors.email}
                leftIcon={<Mail className="h-4 w-4" aria-hidden="true" />}
              />

              <Input
                label="Phone Number"
                type="tel"
                required
                value={profile.phone}
                onChange={(event) => updateField('phone', event.target.value)}
                error={errors.phone}
                leftIcon={<Phone className="h-4 w-4" aria-hidden="true" />}
              />

              <Input
                label="Number of People Served"
                type="number"
                min="1"
                required
                value={profile.peopleServed}
                onChange={(event) => updateField('peopleServed', event.target.value)}
                error={errors.peopleServed}
                leftIcon={<Users className="h-4 w-4" aria-hidden="true" />}
              />

              <div className="sm:col-span-2">
                <Textarea
                  label="Organization Description"
                  rows={3}
                  placeholder="Share who your organization supports and how rescued food helps your community..."
                  value={profile.organizationDescription}
                  onChange={(event) =>
                    updateField('organizationDescription', event.target.value)
                  }
                />
              </div>
            </div>
          </div>
        </Card>

        {/* SECTION 2 — LOCATION DETAILS */}
        <Card
          title="2. Location Details"
          subtitle="Helps FoodCircle display nearby food donations and estimate collection distance."
        >
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            <Input
              label="State"
              required
              value={profile.state}
              onChange={(event) => updateField('state', event.target.value)}
              error={errors.state}
            />

            <Input
              label="City"
              required
              value={profile.city}
              onChange={(event) => updateField('city', event.target.value)}
              error={errors.city}
            />

            <Input
              label="Area / Locality"
              required
              value={profile.area}
              onChange={(event) => updateField('area', event.target.value)}
              error={errors.area}
              leftIcon={<MapPin className="h-4 w-4" aria-hidden="true" />}
            />

            <div className="sm:col-span-2">
              <Input
                label="Full Address"
                required
                value={profile.fullAddress}
                onChange={(event) => updateField('fullAddress', event.target.value)}
                error={errors.fullAddress}
              />
            </div>

            <Input
              label="PIN Code"
              required
              maxLength={6}
              inputMode="numeric"
              value={profile.pinCode}
              onChange={(event) => updateField('pinCode', event.target.value)}
              error={errors.pinCode}
            />
          </div>
        </Card>

        {/* SECTION 3 — FOOD AND RECEIVING PREFERENCES */}
        <Card
          title="3. Food and Receiving Preferences"
          subtitle="Specify the surplus food types, dietary needs, pickup window, and transport capability of your organization."
        >
          <div className="space-y-6">
            <PreferencePillGroup
              icon={SlidersHorizontal}
              label="Preferred Food Categories"
              options={FOOD_CATEGORY_OPTIONS}
              selectedValues={profile.preferredFoodCategories}
              onToggle={(val) => toggleArrayField('preferredFoodCategories', val)}
              error={errors.preferredFoodCategories}
            />

            <PreferencePillGroup
              icon={UtensilsCrossed}
              label="Dietary Requirements"
              options={RECEIVER_DIETARY_PREFERENCES}
              selectedValues={profile.dietaryRequirements}
              onToggle={(val) => toggleArrayField('dietaryRequirements', val)}
              error={errors.dietaryRequirements}
            />

            <PreferencePillGroup
              label="Specific Dietary Restrictions (Optional)"
              options={DIETARY_RESTRICTION_OPTIONS}
              selectedValues={profile.dietaryRestrictions}
              onToggle={(val) => toggleArrayField('dietaryRestrictions', val)}
            />

            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              <Select
                label="Maximum Preferred Distance"
                required
                value={profile.maxPreferredDistanceKm}
                onChange={(event) =>
                  updateField('maxPreferredDistanceKm', event.target.value)
                }
                options={MAX_DISTANCE_OPTIONS}
              />

              <Input
                label="Preferred Pickup Time"
                required
                placeholder="e.g. 5:30 PM – 8:30 PM"
                value={profile.preferredPickupTime}
                onChange={(event) =>
                  updateField('preferredPickupTime', event.target.value)
                }
                error={errors.preferredPickupTime}
                leftIcon={<Clock className="h-4 w-4" aria-hidden="true" />}
              />

              <Select
                label="Transportation Capability"
                required
                value={profile.transportationCapability}
                onChange={(event) =>
                  updateField('transportationCapability', event.target.value)
                }
                options={TRANSPORT_CAPABILITY_OPTIONS.map((item) => ({
                  value: item.value,
                  label: item.label,
                }))}
              />
            </div>
          </div>

          <div className="mt-6 flex flex-col gap-3 border-t border-brand-border pt-5 sm:flex-row sm:items-center sm:justify-between">
            <span className="text-xs text-brand-muted">{lastSavedLabel}</span>
            <Button
              type="submit"
              variant="primary"
              size="lg"
              leftIcon={<Save className="h-4 w-4" />}
            >
              Save Organization Profile
            </Button>
          </div>
        </Card>
      </form>

      {/* SECTION 4 — ACCOUNT SETTINGS */}
      <div ref={accountSectionRef}>
        <Card
          title="4. Account Settings"
          subtitle="Manage password security, email verification status, notification preferences, and session controls."
        >
          <div className="space-y-6">
            {/* Notification Preferences */}
            <div className="space-y-2.5">
              <span className="flex items-center gap-2 text-sm font-semibold text-brand-text">
                <Bell className="h-4 w-4 text-brand-primary" aria-hidden="true" />
                <span>Notification Preferences (Demo State)</span>
              </span>
              <div className="grid gap-3 sm:grid-cols-2">
                {RECEIVER_NOTIFICATION_OPTIONS.map((item) => (
                  <label
                    key={item.key}
                    className="flex items-start gap-3 rounded-2xl border border-brand-border bg-brand-cream/55 p-3.5 cursor-pointer hover:border-brand-primary/35"
                  >
                    <input
                      type="checkbox"
                      checked={Boolean(profile.notifications[item.key])}
                      onChange={() => toggleNotificationPref(item.key)}
                      className="mt-0.5 h-4 w-4 rounded border-brand-border text-brand-primary focus:ring-brand-secondary accent-[#15803D]"
                    />
                    <span className="text-xs sm:text-sm">
                      <span className="block font-semibold text-brand-text">
                        {item.label}
                      </span>
                      <span className="mt-0.5 block text-xs text-brand-muted">
                        {item.description}
                      </span>
                    </span>
                  </label>
                ))}
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              {/* Change Password */}
              <div className="flex flex-col justify-between gap-4 rounded-2xl border border-brand-border bg-brand-cream/55 p-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-sm font-bold text-brand-text">
                    <KeyRound className="h-4 w-4 text-brand-primary" aria-hidden="true" />
                    <span>Change Password</span>
                  </div>
                  <p className="text-xs leading-5 text-brand-muted">
                    Update your organization password regularly to keep your FoodCircle receiver account secure.
                  </p>
                </div>
                <div>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setPasswordError('')
                      setPasswordModalOpen(true)
                    }}
                  >
                    Change Password
                  </Button>
                </div>
              </div>

              {/* Email Verification Status */}
              <div className="flex flex-col justify-between gap-4 rounded-2xl border border-brand-border bg-brand-cream/55 p-4">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-2 text-sm font-bold text-brand-text">
                      <ShieldCheck className="h-4 w-4 text-brand-primary" aria-hidden="true" />
                      <span>Email Verification Status</span>
                    </span>
                    <Badge
                      variant={profile.emailVerifiedDemo ? 'success' : 'warning'}
                      size="sm"
                    >
                      {profile.emailVerifiedDemo
                        ? 'Verified (Demo)'
                        : 'Pending Verification (Demo)'}
                    </Badge>
                  </div>
                  <p className="text-xs leading-5 text-brand-muted">
                    Verified organization emails reassure donors that food requests come from active community partners.
                  </p>
                </div>
                <div>
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={() =>
                      navigate('/verify-email', { state: { email: profile.email } })
                    }
                  >
                    Open Email Verification
                  </Button>
                </div>
              </div>

              {/* Account Information */}
              <div className="space-y-2 rounded-2xl border border-brand-border bg-white p-4 text-xs sm:text-sm">
                <p className="font-bold text-brand-text">Account Summary</p>
                <p className="text-brand-muted">
                  Account Role:{' '}
                  <strong className="text-brand-text">{profile.accountRole}</strong>
                </p>
                <p className="text-brand-muted">
                  Session Mode:{' '}
                  <strong className="text-brand-forest">Frontend Demo Preview</strong>
                </p>
                <p className="text-brand-muted">
                  Backend Sync:{' '}
                  <strong className="text-brand-text">Not connected yet</strong>
                </p>
              </div>

              {/* Session Logout */}
              <div className="flex flex-col justify-between gap-4 rounded-2xl border border-red-200 bg-red-50/60 p-4">
                <div className="space-y-1">
                  <p className="text-sm font-bold text-red-800">Session Logout</p>
                  <p className="text-xs leading-5 text-red-700/90">
                    End your current organization preview session and return to the FoodCircle login page.
                  </p>
                </div>
                <div>
                  <Button
                    type="button"
                    variant="danger"
                    size="sm"
                    leftIcon={<LogOut className="h-4 w-4" />}
                    onClick={() => setLogoutModalOpen(true)}
                  >
                    Logout
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </Card>
      </div>

      {/* Change Password Modal (Demo Validation Only) */}
      <Modal
        isOpen={passwordModalOpen}
        onClose={() => setPasswordModalOpen(false)}
        title="Change Password (Demo)"
        description="Validates password rules locally without storing passwords in browser storage or backend."
        size="sm"
        footer={
          <>
            <Button variant="outline" onClick={() => setPasswordModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" form="receiver-change-password-form" variant="primary">
              Update Password
            </Button>
          </>
        }
      >
        <form
          id="receiver-change-password-form"
          onSubmit={handlePasswordSubmit}
          noValidate
          className="space-y-4"
        >
          <Input
            label="Current Password"
            type={showPasswords ? 'text' : 'password'}
            required
            value={passwordForm.currentPassword}
            onChange={(event) => {
              setPasswordForm((prev) => ({
                ...prev,
                currentPassword: event.target.value,
              }))
              if (passwordError) setPasswordError('')
            }}
          />
          <Input
            label="New Password"
            type={showPasswords ? 'text' : 'password'}
            required
            hint="Minimum 8 characters."
            value={passwordForm.newPassword}
            onChange={(event) => {
              setPasswordForm((prev) => ({
                ...prev,
                newPassword: event.target.value,
              }))
              if (passwordError) setPasswordError('')
            }}
          />
          <Input
            label="Confirm New Password"
            type={showPasswords ? 'text' : 'password'}
            required
            value={passwordForm.confirmPassword}
            onChange={(event) => {
              setPasswordForm((prev) => ({
                ...prev,
                confirmPassword: event.target.value,
              }))
              if (passwordError) setPasswordError('')
            }}
            rightIcon={
              <button
                type="button"
                onClick={() => setShowPasswords((prev) => !prev)}
                aria-label={showPasswords ? 'Hide passwords' : 'Show passwords'}
                className="cursor-pointer p-1 text-brand-muted hover:text-brand-forest"
              >
                {showPasswords ? (
                  <EyeOff className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Eye className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            }
          />
          {passwordError && (
            <p className="text-xs font-medium text-red-600" role="alert">
              {passwordError}
            </p>
          )}
        </form>
      </Modal>

      {/* Logout Confirmation Modal */}
      <Modal
        isOpen={logoutModalOpen}
        onClose={() => setLogoutModalOpen(false)}
        title="Confirm Logout"
        description="Are you sure you want to log out of your FoodCircle organization session?"
        size="sm"
        footer={
          <>
            <Button variant="outline" onClick={() => setLogoutModalOpen(false)}>
              Stay Signed In
            </Button>
            <Button
              variant="danger"
              leftIcon={<LogOut className="h-4 w-4" />}
              onClick={() => {
                setLogoutModalOpen(false)
                navigate('/login')
              }}
            >
              Confirm Logout
            </Button>
          </>
        }
      >
        <p className="text-sm text-brand-muted">
          Any unsaved demo edits in this session will be cleared when leaving the dashboard.
        </p>
      </Modal>
    </div>
  )
}
