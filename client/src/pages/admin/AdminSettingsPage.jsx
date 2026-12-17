import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  AlertCircle,
  Bell,
  Camera,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Laptop,
  LogOut,
  Mail,
  Pencil,
  Phone,
  RotateCcw,
  Save,
  Settings,
  ShieldAlert,
  ShieldCheck,
  Smartphone,
  Trash2,
  User,
} from 'lucide-react'
import { UserAvatar } from '../../components/admin'
import {
  Badge,
  Button,
  Card,
  Input,
  Modal,
  PageHeading,
  Select,
} from '../../components/common'
import {
  ADMIN_DATE_TIME_OPTIONS,
  ADMIN_DEFAULT_VIEW_OPTIONS,
  ADMIN_ROLE_OPTIONS,
  DEFAULT_ADMIN_MODERATION_ITEMS,
  DEFAULT_PLATFORM_NOTIFICATION_ITEMS,
  DEMO_ACTIVE_SESSIONS,
  INITIAL_ADMIN_SETTINGS,
} from '../../data/adminSettingsData.js'
import {
  ALLOWED_IMAGE_TYPES,
  MAX_IMAGE_SIZE_BYTES,
} from '../../data/donationFormOptions.js'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const PHONE_PATTERN = /^[+\d\s()-]{8,18}$/
const UPPER_PATTERN = /[A-Z]/
const NUMBER_PATTERN = /\d/
const SPECIAL_PATTERN = /[^A-Za-z0-9]/

/**
 * Reusable checkbox preference card to keep notification & moderation toggles consistent.
 */
function SettingToggleCard({ checked, onChange, label, description }) {
  return (
    <label className="flex items-start gap-3 rounded-2xl border border-brand-border bg-brand-cream/55 p-3.5 cursor-pointer hover:border-brand-primary/35">
      <input
        type="checkbox"
        checked={Boolean(checked)}
        onChange={onChange}
        className="mt-0.5 h-4 w-4 rounded border-brand-border text-brand-primary focus:ring-brand-secondary accent-[#15803D]"
      />
      <span className="text-xs sm:text-sm">
        <span className="block font-semibold text-brand-text">{label}</span>
        <span className="mt-0.5 block text-xs text-brand-muted">{description}</span>
      </span>
    </label>
  )
}

/**
 * FoodCircle Admin Settings page inside the existing Admin Dashboard Layout.
 */
export default function AdminSettingsPage() {
  const navigate = useNavigate()

  const [settings, setSettings] = useState(INITIAL_ADMIN_SETTINGS)
  const [editingProfile, setEditingProfile] = useState(false)
  const [profileDraft, setProfileDraft] = useState(INITIAL_ADMIN_SETTINGS.profile)

  const [avatarPreview, setAvatarPreview] = useState(null)
  const [avatarError, setAvatarError] = useState('')
  const [errors, setErrors] = useState({})
  const [statusBanner, setStatusBanner] = useState(null)
  const [lastUpdatedLabel, setLastUpdatedLabel] = useState(
    'Not saved yet (demo defaults)',
  )

  const [passwordModalOpen, setPasswordModalOpen] = useState(false)
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  })
  const [showPasswords, setShowPasswords] = useState(false)
  const [passwordError, setPasswordError] = useState('')
  const [logoutModalOpen, setLogoutModalOpen] = useState(false)

  const avatarInputRef = useRef(null)
  const avatarUrlRef = useRef(null)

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

  const validateProfileFields = (profile) => {
    const next = {}
    if (!profile.fullName.trim()) {
      next.fullName = 'Full name is required.'
    }
    if (!profile.email.trim() || !EMAIL_PATTERN.test(profile.email.trim())) {
      next.email = 'Please enter a valid email address.'
    }
    if (!profile.phone.trim() || !PHONE_PATTERN.test(profile.phone.trim())) {
      next.phone = 'Please enter a valid phone number.'
    }
    if (!profile.role) {
      next.role = 'Please select an admin role.'
    }
    return next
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
    setAvatarPreview({ url: URL.createObjectURL(file), name: file.name })
  }

  const handleRemoveAvatar = () => {
    setAvatarError('')
    if (avatarPreview?.url) {
      URL.revokeObjectURL(avatarPreview.url)
    }
    setAvatarPreview(null)
  }

  const handleStartEditProfile = () => {
    setProfileDraft(settings.profile)
    setErrors((prev) => ({
      ...prev,
      fullName: '',
      email: '',
      phone: '',
      role: '',
    }))
    setEditingProfile(true)
  }

  const handleApplyProfileEdits = () => {
    const profileErrors = validateProfileFields(profileDraft)
    if (Object.keys(profileErrors).length > 0) {
      setErrors((prev) => ({ ...prev, ...profileErrors }))
      return
    }

    setSettings((prev) => ({
      ...prev,
      profile: {
        fullName: profileDraft.fullName.trim(),
        email: profileDraft.email.trim(),
        phone: profileDraft.phone.trim(),
        role: profileDraft.role,
      },
    }))
    setEditingProfile(false)
    setStatusBanner({
      type: 'success',
      title: 'Admin profile updated in demo state (Demo only)',
      message: 'Basic administrator profile fields updated locally for preview.',
    })
  }

  const handleSaveSettings = (event) => {
    event.preventDefault()

    const nextErrors = {}
    if (editingProfile) {
      Object.assign(nextErrors, validateProfileFields(profileDraft))
    }
    if (!settings.platform.platformName.trim()) {
      nextErrors.platformName = 'Platform name is required.'
    }
    if (!settings.platform.platformTagline.trim()) {
      nextErrors.platformTagline = 'Platform tagline is required.'
    }

    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) {
      setStatusBanner({
        type: 'error',
        title: 'Please resolve highlighted settings fields',
        message: 'Required profile or platform configuration fields cannot be left blank.',
      })
      window.scrollTo({ top: 0, behavior: 'smooth' })
      return
    }

    if (editingProfile) {
      setSettings((prev) => ({
        ...prev,
        profile: {
          fullName: profileDraft.fullName.trim(),
          email: profileDraft.email.trim(),
          phone: profileDraft.phone.trim(),
          role: profileDraft.role,
        },
      }))
      setEditingProfile(false)
    }

    setLastUpdatedLabel(
      `Saved in demo state at ${new Date().toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      })}`,
    )
    setStatusBanner({
      type: 'success',
      title: 'Admin settings saved (Demo only)',
      message:
        'Platform, security, and moderation preferences were updated in local session state. Connect a backend API to persist configuration.',
    })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleResetDefaults = () => {
    setSettings(INITIAL_ADMIN_SETTINGS)
    setProfileDraft(INITIAL_ADMIN_SETTINGS.profile)
    setEditingProfile(false)
    setErrors({})
    handleRemoveAvatar()
    setLastUpdatedLabel('Reset to demo defaults')
    setStatusBanner({
      type: 'success',
      title: 'Settings reset to default values (Demo only)',
      message: 'All admin profile, platform, and moderation options returned to demo defaults.',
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
    if (
      newPassword.length < 8 ||
      !UPPER_PATTERN.test(newPassword) ||
      !NUMBER_PATTERN.test(newPassword) ||
      !SPECIAL_PATTERN.test(newPassword)
    ) {
      setPasswordError(
        'Password must be at least 8 characters and include an uppercase letter, number, and special character.',
      )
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
      title: 'Password rules validated (Demo only)',
      message:
        'No real password was changed or stored in browser storage. Connect backend auth APIs to manage credentials.',
    })
  }

  const togglePlatformNotif = (key) => {
    setSettings((prev) => ({
      ...prev,
      platform: {
        ...prev.platform,
        defaultNotifications: {
          ...prev.platform.defaultNotifications,
          [key]: !prev.platform.defaultNotifications[key],
        },
      },
    }))
    if (statusBanner) setStatusBanner(null)
  }

  const toggleModeration = (key) => {
    setSettings((prev) => ({
      ...prev,
      moderation: {
        ...prev.moderation,
        [key]: !prev.moderation[key],
      },
    }))
    if (statusBanner) setStatusBanner(null)
  }

  return (
    <div className="space-y-6 pb-10">
      <PageHeading
        eyebrow="Admin Workspace"
        title="Admin Settings"
        subtitle="Manage platform preferences and administrative account settings."
        onBack={() => navigate('/admin/dashboard')}
        backLabel="Back to Admin Overview"
        actions={
          <Badge variant="warning" size="sm">
            Demo State Only
          </Badge>
        }
      />

      {/* Demo Security Notice */}
      <div className="flex items-start gap-3 rounded-2xl border border-brand-yellow bg-brand-yellow/45 px-4 py-3 text-xs text-brand-forest sm:text-sm">
        <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
        <p>
          <strong>Frontend Preview Notice:</strong> Changes on this page update local frontend
          state only. Real security controls, authentication credentials, and system settings are
          not modified.
        </p>
      </div>

      {/* Status Confirmation Banner */}
      {statusBanner && (
        <div
          role="alert"
          className={`flex items-start justify-between gap-3 rounded-2xl border px-4 py-3.5 text-sm ${
            statusBanner.type === 'error'
              ? 'border-red-300 bg-red-50 text-red-800'
              : 'border-brand-primary/35 bg-brand-sage/70 text-brand-forest'
          }`}
        >
          <div className="flex items-start gap-2.5">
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
          <button
            type="button"
            onClick={() => setStatusBanner(null)}
            className="text-xs font-semibold underline hover:no-underline cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* SECTION 1 — ADMIN PROFILE */}
      <Card
        title="1. Admin Profile"
        subtitle="Administrative contact details and role summary."
        headerAction={
          !editingProfile && (
            <Button
              variant="secondary"
              size="sm"
              leftIcon={<Pencil className="h-3.5 w-3.5" />}
              onClick={handleStartEditProfile}
            >
              Edit Profile
            </Button>
          )
        }
      >
        <div className="space-y-5">
          {/* Avatar Row */}
          <div className="flex flex-col gap-4 rounded-2xl border border-brand-border bg-brand-cream/55 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-4">
              <UserAvatar
                fullName={
                  editingProfile
                    ? profileDraft.fullName
                    : settings.profile.fullName
                }
                imageUrl={avatarPreview?.url || ''}
                avatarBg="bg-brand-forest text-white"
                sizeClass="h-16 w-16 text-lg"
              />
              <div>
                <p className="text-sm font-bold text-brand-text">
                  Admin Profile Image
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
                variant="outline"
                size="sm"
                leftIcon={<Camera className="h-4 w-4" />}
                onClick={() => avatarInputRef.current?.click()}
              >
                {avatarPreview ? 'Replace Image' : 'Upload Image'}
              </Button>
              {avatarPreview && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="text-red-600 hover:bg-red-50"
                  leftIcon={<Trash2 className="h-4 w-4" />}
                  onClick={handleRemoveAvatar}
                >
                  Remove
                </Button>
              )}
            </div>
          </div>

          {!editingProfile ? (
            <div className="grid gap-4 rounded-2xl border border-brand-border bg-white p-4 text-sm sm:grid-cols-2">
              <div className="space-y-1">
                <p className="flex items-center gap-1.5 text-xs text-brand-muted">
                  <User className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Full Name</span>
                </p>
                <p className="font-semibold text-brand-text">
                  {settings.profile.fullName}
                </p>
              </div>
              <div className="space-y-1">
                <p className="flex items-center gap-1.5 text-xs text-brand-muted">
                  <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Role</span>
                </p>
                <p className="font-semibold text-brand-forest">
                  {settings.profile.role}
                </p>
              </div>
              <div className="space-y-1">
                <p className="flex items-center gap-1.5 text-xs text-brand-muted">
                  <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Email Address</span>
                </p>
                <p className="font-medium text-brand-text">
                  {settings.profile.email}
                </p>
              </div>
              <div className="space-y-1">
                <p className="flex items-center gap-1.5 text-xs text-brand-muted">
                  <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Phone Number</span>
                </p>
                <p className="font-medium text-brand-text">
                  {settings.profile.phone}
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-4 rounded-2xl border border-brand-primary/30 bg-white p-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <Input
                  label="Full Name"
                  required
                  value={profileDraft.fullName}
                  onChange={(event) => {
                    setProfileDraft((prev) => ({
                      ...prev,
                      fullName: event.target.value,
                    }))
                    if (errors.fullName) {
                      setErrors((prev) => ({ ...prev, fullName: '' }))
                    }
                  }}
                  error={errors.fullName}
                />
                <Select
                  label="Role"
                  required
                  value={profileDraft.role}
                  onChange={(event) =>
                    setProfileDraft((prev) => ({ ...prev, role: event.target.value }))
                  }
                  options={ADMIN_ROLE_OPTIONS}
                  error={errors.role}
                />
                <Input
                  label="Email Address"
                  type="email"
                  required
                  value={profileDraft.email}
                  onChange={(event) => {
                    setProfileDraft((prev) => ({
                      ...prev,
                      email: event.target.value,
                    }))
                    if (errors.email) {
                      setErrors((prev) => ({ ...prev, email: '' }))
                    }
                  }}
                  error={errors.email}
                />
                <Input
                  label="Phone Number"
                  type="tel"
                  required
                  value={profileDraft.phone}
                  onChange={(event) => {
                    setProfileDraft((prev) => ({
                      ...prev,
                      phone: event.target.value,
                    }))
                    if (errors.phone) {
                      setErrors((prev) => ({ ...prev, phone: '' }))
                    }
                  }}
                  error={errors.phone}
                />
              </div>

              <div className="flex flex-wrap justify-end gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setEditingProfile(false)}
                >
                  Cancel
                </Button>
                <Button
                  type="button"
                  variant="primary"
                  size="sm"
                  onClick={handleApplyProfileEdits}
                >
                  Apply Profile Changes
                </Button>
              </div>
            </div>
          )}
        </div>
      </Card>

      {/* SECTION 2 — ACCOUNT SECURITY */}
      <Card
        title="2. Account Security"
        subtitle="Demo password validation, two-factor preference toggle, active session overview, and logout."
      >
        <div className="space-y-5">
          <div className="grid gap-4 md:grid-cols-2">
            {/* Change Password */}
            <div className="flex flex-col justify-between gap-4 rounded-2xl border border-brand-border bg-brand-cream/55 p-4">
              <div className="space-y-1">
                <p className="flex items-center gap-2 text-sm font-bold text-brand-text">
                  <KeyRound className="h-4 w-4 text-brand-primary" aria-hidden="true" />
                  <span>Change Password</span>
                </p>
                <p className="text-xs leading-5 text-brand-muted">
                  Validate strong password rules locally without storing or transmitting credentials.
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

            {/* Two-Factor Authentication Preference */}
            <div className="flex flex-col justify-between gap-4 rounded-2xl border border-brand-border bg-brand-cream/55 p-4">
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-2 text-sm font-bold text-brand-text">
                    <ShieldCheck className="h-4 w-4 text-brand-primary" aria-hidden="true" />
                    <span>Two-Factor Authentication</span>
                  </span>
                  <Badge
                    variant={
                      settings.security.twoFactorEnabledDemo
                        ? 'success'
                        : 'warning'
                    }
                    size="sm"
                  >
                    {settings.security.twoFactorEnabledDemo
                      ? 'Enabled (Demo)'
                      : 'Disabled (Demo)'}
                  </Badge>
                </div>
                <p className="text-xs leading-5 text-brand-muted">
                  Toggle your preferred verification posture in local UI state (demo only).
                </p>
              </div>

              <label className="inline-flex items-center gap-2.5 text-xs font-semibold text-brand-forest cursor-pointer sm:text-sm">
                <input
                  type="checkbox"
                  checked={settings.security.twoFactorEnabledDemo}
                  onChange={() =>
                    setSettings((prev) => ({
                      ...prev,
                      security: {
                        ...prev.security,
                        twoFactorEnabledDemo: !prev.security.twoFactorEnabledDemo,
                      },
                    }))
                  }
                  className="h-4 w-4 rounded border-brand-border text-brand-primary focus:ring-brand-secondary accent-[#15803D]"
                />
                <span>Require second verification step on sign-in (Demo)</span>
              </label>
            </div>
          </div>

          {/* Active Sessions Overview (Sample Data) */}
          <div className="space-y-3 rounded-2xl border border-brand-border bg-white p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-sm font-bold text-brand-text">
                Active Sessions Overview (Sample Data)
              </p>
              <Badge variant="neutral" size="sm">
                No sensitive IPs exposed
              </Badge>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              {DEMO_ACTIVE_SESSIONS.map((session) => (
                <div
                  key={session.id}
                  className="flex items-start justify-between gap-3 rounded-xl border border-brand-border bg-brand-cream/40 p-3 text-xs"
                >
                  <div className="flex items-start gap-2.5">
                    {session.current ? (
                      <Laptop className="mt-0.5 h-4 w-4 shrink-0 text-brand-primary" aria-hidden="true" />
                    ) : (
                      <Smartphone className="mt-0.5 h-4 w-4 shrink-0 text-brand-muted" aria-hidden="true" />
                    )}
                    <div>
                      <p className="font-semibold text-brand-text">{session.device}</p>
                      <p className="text-brand-muted">{session.location}</p>
                      <p className="mt-0.5 text-[11px] text-brand-muted">
                        {session.lastActive}
                      </p>
                    </div>
                  </div>
                  {session.current && (
                    <Badge variant="success" size="sm">
                      Current
                    </Badge>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Session Logout */}
          <div className="flex flex-col gap-3 rounded-2xl border border-red-200 bg-red-50/60 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm font-bold text-red-800">Administrator Logout</p>
              <p className="text-xs text-red-700/90">
                Sign out of the current FoodCircle admin preview session.
              </p>
            </div>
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
      </Card>

      {/* FORM: SECTION 3 (PLATFORM PREFERENCES) & SECTION 4 (MODERATION PREFERENCES) */}
      <form onSubmit={handleSaveSettings} noValidate className="space-y-6">
        <Card
          title="3. Platform Preferences"
          subtitle="Configure branding copy, default dashboard landing view, date/time formatting, and default notification posture."
        >
          <div className="space-y-6">
            <div className="grid gap-5 sm:grid-cols-2">
              <Input
                label="Platform Name"
                required
                value={settings.platform.platformName}
                onChange={(event) => {
                  const value = event.target.value
                  setSettings((prev) => ({
                    ...prev,
                    platform: { ...prev.platform, platformName: value },
                  }))
                  if (errors.platformName) {
                    setErrors((prev) => ({ ...prev, platformName: '' }))
                  }
                }}
                error={errors.platformName}
              />

              <Input
                label="Platform Tagline"
                required
                value={settings.platform.platformTagline}
                onChange={(event) => {
                  const value = event.target.value
                  setSettings((prev) => ({
                    ...prev,
                    platform: { ...prev.platform, platformTagline: value },
                  }))
                  if (errors.platformTagline) {
                    setErrors((prev) => ({ ...prev, platformTagline: '' }))
                  }
                }}
                error={errors.platformTagline}
              />

              <Select
                label="Date and Time Display Preference"
                value={settings.platform.dateTimeFormat}
                onChange={(event) =>
                  setSettings((prev) => ({
                    ...prev,
                    platform: { ...prev.platform, dateTimeFormat: event.target.value },
                  }))
                }
                options={ADMIN_DATE_TIME_OPTIONS}
              />

              <Select
                label="Default Dashboard View"
                value={settings.platform.defaultDashboardView}
                onChange={(event) =>
                  setSettings((prev) => ({
                    ...prev,
                    platform: {
                      ...prev.platform,
                      defaultDashboardView: event.target.value,
                    },
                  }))
                }
                options={ADMIN_DEFAULT_VIEW_OPTIONS}
              />
            </div>

            <div className="space-y-2.5">
              <span className="flex items-center gap-2 text-sm font-semibold text-brand-text">
                <Bell className="h-4 w-4 text-brand-primary" aria-hidden="true" />
                <span>Default Notification Preferences (Demo)</span>
              </span>
              <div className="grid gap-3 sm:grid-cols-2">
                {DEFAULT_PLATFORM_NOTIFICATION_ITEMS.map((item) => (
                  <SettingToggleCard
                    key={item.key}
                    checked={settings.platform.defaultNotifications[item.key]}
                    onChange={() => togglePlatformNotif(item.key)}
                    label={item.label}
                    description={item.description}
                  />
                ))}
              </div>
            </div>
          </div>
        </Card>

        <Card
          title="4. Moderation Preferences"
          subtitle="Select which administrative oversight alerts appear in your priority queue (demo state)."
          headerAction={
            <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-sage/65 px-2.5 py-1 text-xs font-semibold text-brand-forest">
              <Settings className="h-3.5 w-3.5" aria-hidden="true" />
              Oversight Rules
            </span>
          }
        >
          <div className="grid gap-3 sm:grid-cols-2">
            {DEFAULT_ADMIN_MODERATION_ITEMS.map((item) => (
              <SettingToggleCard
                key={item.key}
                checked={settings.moderation[item.key]}
                onChange={() => toggleModeration(item.key)}
                label={item.label}
                description={item.description}
              />
            ))}
          </div>

          <div className="mt-6 flex flex-col gap-3 border-t border-brand-border pt-5 sm:flex-row sm:items-center sm:justify-between">
            <span className="text-xs text-brand-muted">{lastUpdatedLabel}</span>
            <div className="flex flex-wrap gap-3">
              <Button
                type="button"
                variant="outline"
                size="lg"
                leftIcon={<RotateCcw className="h-4 w-4" />}
                onClick={handleResetDefaults}
              >
                Reset to Defaults
              </Button>
              <Button
                type="submit"
                variant="primary"
                size="lg"
                leftIcon={<Save className="h-4 w-4" />}
              >
                Save Settings
              </Button>
            </div>
          </div>
        </Card>
      </form>

      {/* Change Password Modal (Demo Validation Only) */}
      <Modal
        isOpen={passwordModalOpen}
        onClose={() => setPasswordModalOpen(false)}
        title="Change Password (Demo)"
        description="Validates password complexity rules locally without saving passwords."
        size="sm"
        footer={
          <>
            <Button variant="outline" onClick={() => setPasswordModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" form="admin-change-password-form" variant="primary">
              Validate &amp; Update (Demo)
            </Button>
          </>
        }
      >
        <form
          id="admin-change-password-form"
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
            hint="Min 8 chars, 1 uppercase, 1 number, 1 special character."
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
        description="Are you sure you want to log out of your FoodCircle admin session?"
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
          Any unsaved demo configuration changes in this session will be cleared when leaving the
          admin panel.
        </p>
      </Modal>
    </div>
  )
}
