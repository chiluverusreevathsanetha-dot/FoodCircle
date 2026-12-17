import { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import {
  AlertCircle,
  Bell,
  Camera,
  CheckCircle2,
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
  DONOR_NOTIFICATION_OPTIONS,
  DONOR_PICKUP_PREFERENCES,
  DONOR_TYPE_OPTIONS,
  INITIAL_DONOR_PROFILE,
} from '../../data/donorProfileData.js'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const PIN_PATTERN = /^\d{6}$/
const PHONE_PATTERN = /^[+\d\s()-]{8,18}$/

/**
 * FoodCircle Donor Profile & Settings page inside the existing Donor Dashboard Layout.
 */
export default function DonorProfileSettingsPage() {
  const navigate = useNavigate()
  const location = useLocation()

  const [profile, setProfile] = useState(INITIAL_DONOR_PROFILE)
  const [avatarPreview, setAvatarPreview] = useState(null)
  const [avatarError, setAvatarError] = useState('')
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

  const avatarInputRef = useRef(null)
  const avatarUrlRef = useRef(null)
  const accountSectionRef = useRef(null)

  useEffect(() => {
    avatarUrlRef.current = avatarPreview?.url || null
  }, [avatarPreview])

  useEffect(() => {
    return () => {
      if (avatarUrlRef.current) {
        URL.revokeObjectURL(avatarUrlRef.current)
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

  const toggleCategory = (categoryValue) => {
    setProfile((prev) => {
      const exists = prev.preferredCategories.includes(categoryValue)
      const nextCategories = exists
        ? prev.preferredCategories.filter((item) => item !== categoryValue)
        : [...prev.preferredCategories, categoryValue]
      return { ...prev, preferredCategories: nextCategories }
    })
    if (statusBanner) setStatusBanner(null)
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

  const handleAvatarChange = (event) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return

    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      setAvatarError('Please choose a JPG, PNG, or WebP profile image.')
      return
    }
    if (file.size > MAX_IMAGE_SIZE_BYTES) {
      setAvatarError('Profile photograph must be 5 MB or smaller.')
      return
    }

    setAvatarError('')
    if (avatarPreview?.url) {
      URL.revokeObjectURL(avatarPreview.url)
    }
    setAvatarPreview({
      url: URL.createObjectURL(file),
      name: file.name,
    })
  }

  const handleRemoveAvatar = () => {
    setAvatarError('')
    if (avatarPreview?.url) {
      URL.revokeObjectURL(avatarPreview.url)
    }
    setAvatarPreview(null)
  }

  const validateProfile = () => {
    const nextErrors = {}

    if (!profile.fullName.trim()) {
      nextErrors.fullName = 'Full name is required.'
    }

    const trimmedEmail = profile.email.trim()
    if (!trimmedEmail) {
      nextErrors.email = 'Email address is required.'
    } else if (!EMAIL_PATTERN.test(trimmedEmail)) {
      nextErrors.email = 'Please enter a valid email address.'
    }

    const trimmedPhone = profile.phone.trim()
    if (!trimmedPhone) {
      nextErrors.phone = 'Phone number is required.'
    } else if (!PHONE_PATTERN.test(trimmedPhone)) {
      nextErrors.phone = 'Please enter a valid phone number.'
    }

    if (!profile.donorType) {
      nextErrors.donorType = 'Please select a donor type.'
    }

    if (!profile.state.trim()) {
      nextErrors.state = 'State is required.'
    }
    if (!profile.city.trim()) {
      nextErrors.city = 'City is required.'
    }
    if (!profile.area.trim()) {
      nextErrors.area = 'Area / Locality is required.'
    }
    if (!profile.fullAddress.trim()) {
      nextErrors.fullAddress = 'Full address is required.'
    }
    if (!PIN_PATTERN.test(profile.pinCode.trim())) {
      nextErrors.pinCode = 'Enter a valid 6-digit PIN code.'
    }

    setErrors(nextErrors)
    return Object.keys(nextErrors).length === 0
  }

  const handleSaveProfile = (event) => {
    event.preventDefault()

    if (!validateProfile()) {
      setStatusBanner({
        type: 'error',
        title: 'Please fix the highlighted profile fields',
        message: 'Required contact or location fields need valid values before saving.',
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
      title: 'Profile & preferences saved (Demo only)',
      message:
        'Your updates are saved in local session state for preview. Connect the backend API to persist profile data.',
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
        'No actual password was changed or stored. Connect the backend authentication API to update passwords.',
    })
  }

  const initials = (profile.fullName || 'FC')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('')

  return (
    <div className="space-y-6 pb-10">
      <PageHeading
        eyebrow="Donor Account"
        title="My Profile & Settings"
        subtitle="Manage your account information and donation preferences."
        onBack={() => navigate('/donor/dashboard')}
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
            <p className="mt-0.5 text-xs sm:text-sm opacity-90">
              {statusBanner.message}
            </p>
          </div>
        </div>
      )}

      <form onSubmit={handleSaveProfile} noValidate className="space-y-6">
        {/* SECTION 1 — PROFILE INFORMATION */}
        <Card
          title="1. Profile Information"
          subtitle="Keep your donor contact details and organization summary accurate."
        >
          <div className="space-y-6">
            {/* Profile Photograph */}
            <div className="flex flex-col gap-4 rounded-2xl border border-brand-border bg-brand-cream/55 p-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-4">
                {avatarPreview ? (
                  <img
                    src={avatarPreview.url}
                    alt="Profile preview"
                    className="h-18 w-18 shrink-0 rounded-2xl object-cover ring-2 ring-brand-primary/25"
                  />
                ) : (
                  <span className="flex h-18 w-18 shrink-0 items-center justify-center rounded-2xl bg-brand-primary text-xl font-bold text-white shadow-xs">
                    {initials || 'FC'}
                  </span>
                )}
                <div>
                  <p className="text-sm font-bold text-brand-text">
                    Profile Photograph
                  </p>
                  <p className="mt-0.5 text-xs text-brand-muted">
                    JPG, PNG, or WebP · Max 5 MB
                  </p>
                  {avatarError && (
                    <p className="mt-1 text-xs font-medium text-red-600" role="alert">
                      {avatarError}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <input
                  ref={avatarInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleAvatarChange}
                  className="hidden"
                />
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  leftIcon={<Camera className="h-4 w-4" />}
                  onClick={() => avatarInputRef.current?.click()}
                >
                  {avatarPreview ? 'Replace Photo' : 'Upload Photo'}
                </Button>
                {avatarPreview && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={handleRemoveAvatar}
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
                label="Full Name"
                required
                value={profile.fullName}
                onChange={(event) => updateField('fullName', event.target.value)}
                error={errors.fullName}
                leftIcon={<User className="h-4 w-4" aria-hidden="true" />}
              />

              <Input
                label="Email Address"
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

              <Select
                label="Donor Type"
                required
                value={profile.donorType}
                onChange={(event) => updateField('donorType', event.target.value)}
                options={DONOR_TYPE_OPTIONS}
                error={errors.donorType}
              />

              <div className="sm:col-span-2">
                <Input
                  label="Organization / Business Name (Optional)"
                  placeholder="e.g. GreenLeaf Kitchen or Community Hostel"
                  value={profile.organizationName}
                  onChange={(event) =>
                    updateField('organizationName', event.target.value)
                  }
                />
              </div>

              <div className="sm:col-span-2">
                <Textarea
                  label="Short Description"
                  rows={3}
                  placeholder="Share a brief note about the types of surplus food you usually donate..."
                  value={profile.shortDescription}
                  onChange={(event) =>
                    updateField('shortDescription', event.target.value)
                  }
                />
              </div>
            </div>
          </div>
        </Card>

        {/* SECTION 2 — LOCATION DETAILS */}
        <Card
          title="2. Location Details"
          subtitle="Used to match your surplus donations with nearby eligible receivers."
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
                onChange={(event) =>
                  updateField('fullAddress', event.target.value)
                }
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

        {/* SECTION 3 — DONATION PREFERENCES */}
        <Card
          title="3. Donation Preferences"
          subtitle="Choose your typical food categories, pickup style, and alert settings."
        >
          <div className="space-y-6">
            {/* Preferred Food Categories */}
            <div className="space-y-2.5">
              <span className="flex items-center gap-2 text-sm font-medium text-brand-text">
                <SlidersHorizontal className="h-4 w-4 text-brand-primary" aria-hidden="true" />
                <span>Preferred Food Categories</span>
              </span>
              <div className="flex flex-wrap gap-2.5">
                {FOOD_CATEGORY_OPTIONS.map((option) => {
                  const selected = profile.preferredCategories.includes(
                    option.value,
                  )
                  return (
                    <button
                      key={option.value}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => toggleCategory(option.value)}
                      className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-secondary sm:text-sm ${
                        selected
                          ? 'border-brand-primary bg-brand-sage text-brand-forest'
                          : 'border-brand-border bg-white text-brand-muted hover:bg-brand-cream hover:text-brand-text'
                      }`}
                    >
                      {selected && (
                        <CheckCircle2 className="h-3.5 w-3.5 text-brand-primary" aria-hidden="true" />
                      )}
                      <span>{option.label}</span>
                    </button>
                  )
                })}
              </div>
            </div>

            <div className="max-w-md">
              <Select
                label="Preferred Pickup Arrangements"
                value={profile.preferredPickupArrangement}
                onChange={(event) =>
                  updateField('preferredPickupArrangement', event.target.value)
                }
                options={DONOR_PICKUP_PREFERENCES}
              />
            </div>

            {/* Notification Preferences */}
            <div className="space-y-2.5">
              <span className="flex items-center gap-2 text-sm font-medium text-brand-text">
                <Bell className="h-4 w-4 text-brand-primary" aria-hidden="true" />
                <span>Notification Preferences</span>
              </span>
              <div className="grid gap-3 sm:grid-cols-2">
                {DONOR_NOTIFICATION_OPTIONS.map((item) => (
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
                      <span className="block mt-0.5 text-xs text-brand-muted">
                        {item.description}
                      </span>
                    </span>
                  </label>
                ))}
              </div>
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
              Save Profile &amp; Preferences
            </Button>
          </div>
        </Card>
      </form>

      {/* SECTION 4 — ACCOUNT SETTINGS */}
      <div ref={accountSectionRef}>
        <Card
          title="4. Account Settings"
          subtitle="Security status, account summary, and session controls."
        >
          <div className="grid gap-4 md:grid-cols-2">
            {/* Change Password */}
            <div className="flex flex-col justify-between gap-4 rounded-2xl border border-brand-border bg-brand-cream/55 p-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-sm font-bold text-brand-text">
                  <KeyRound className="h-4 w-4 text-brand-primary" aria-hidden="true" />
                  <span>Password &amp; Security</span>
                </div>
                <p className="text-xs leading-5 text-brand-muted">
                  Update your password regularly to keep your FoodCircle donor account protected.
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
                  Verification helps receivers trust food listings from verified donor accounts.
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
            <div className="rounded-2xl border border-brand-border bg-white p-4 space-y-2 text-xs sm:text-sm">
              <p className="font-bold text-brand-text">Account Information</p>
              <p className="text-brand-muted">
                Account Role:{' '}
                <strong className="text-brand-text">{profile.accountType}</strong>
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

            {/* Logout */}
            <div className="flex flex-col justify-between gap-4 rounded-2xl border border-red-200 bg-red-50/60 p-4">
              <div className="space-y-1">
                <p className="text-sm font-bold text-red-800">Session Logout</p>
                <p className="text-xs leading-5 text-red-700/90">
                  End your current donor preview session and return to the FoodCircle login page.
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
        </Card>
      </div>

      {/* Change Password Modal (Demo Validation Only) */}
      <Modal
        isOpen={passwordModalOpen}
        onClose={() => setPasswordModalOpen(false)}
        title="Change Password (Demo)"
        description="Validates password rules locally without saving passwords to browser storage or backend."
        size="sm"
        footer={
          <>
            <Button
              variant="outline"
              onClick={() => setPasswordModalOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" form="change-password-form" variant="primary">
              Update Password
            </Button>
          </>
        }
      >
        <form
          id="change-password-form"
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
                className="p-1 text-brand-muted hover:text-brand-forest cursor-pointer"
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
        description="Are you sure you want to log out of your FoodCircle donor session?"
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
