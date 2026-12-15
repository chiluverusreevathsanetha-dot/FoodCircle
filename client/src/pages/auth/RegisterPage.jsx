import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import {
  AlertCircle,
  ArrowRight,
  Building2,
  CheckCircle2,
  Circle,
  Eye,
  EyeOff,
  Leaf,
  Lock,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  Store,
  User,
  Users,
} from 'lucide-react'
import howStepDonateImg from '../../assets/how-step-donate.jpg'
import { Badge, Button, Input, Select } from '../../components/common'
import {
  DONOR_PICKUP_PREFERENCES,
  DONOR_TYPE_OPTIONS,
} from '../../data/donorProfileData.js'
import { ORGANIZATION_TYPE_OPTIONS } from '../../data/receiverRequirementsData.js'
import { registerUser } from '../../services'

const ACCOUNT_TYPES = [
  {
    value: 'donor',
    label: 'Food Donor',
    hint: 'Share surplus edible food',
    icon: Store,
  },
  {
    value: 'receiver',
    label: 'Food Receiver',
    hint: 'Discover & request meals',
    icon: Users,
  },
]

const PASSWORD_RULES = [
  { id: 'length', label: 'At least 8 characters', test: (v) => v.length >= 8 },
  { id: 'uppercase', label: 'At least one uppercase letter', test: (v) => /[A-Z]/.test(v) },
  { id: 'number', label: 'At least one number', test: (v) => /[0-9]/.test(v) },
  { id: 'special', label: 'At least one special character', test: (v) => /[^A-Za-z0-9\s]/.test(v) },
]

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

/**
 * Split-screen ShareBite registration page supporting Donor and Receiver onboarding.
 */
export default function RegisterPage() {
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const accountType =
    searchParams.get('role') === 'receiver' ? 'receiver' : 'donor'

  const [form, setForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    city: '',
    area: '',
    donorType: 'Restaurant',
    donorOrgName: '',
    defaultPickupPreference: 'Receiver will collect',
    organizationName: '',
    organizationType: 'Orphanage',
    beneficiaryCount: '',
    organizationAddressArea: '',
    password: '',
    confirmPassword: '',
    acceptTerms: false,
  })

  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [errors, setErrors] = useState({})
  const [submitError, setSubmitError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [demoSubmitted, setDemoSubmitted] = useState(null)

  const ruleResults = PASSWORD_RULES.map((rule) => ({
    ...rule,
    passed: rule.test(form.password),
  }))
  const allPasswordRulesPassed = ruleResults.every((rule) => rule.passed)

  const updateField = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }))
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }))
    }
    if (submitError) setSubmitError('')
  }

  const handleRoleSwitch = (nextRole) => {
    setSearchParams({ role: nextRole }, { replace: true })
    setErrors((prev) => ({
      ...prev,
      donorType: '',
      donorOrgName: '',
      organizationName: '',
      organizationType: '',
      beneficiaryCount: '',
      organizationAddressArea: '',
    }))
    if (submitError) setSubmitError('')
  }

  const validateForm = () => {
    const nextErrors = {}

    if (!form.fullName.trim()) {
      nextErrors.fullName =
        accountType === 'receiver'
          ? 'Contact person full name is required.'
          : 'Full name is required.'
    }

    const trimmedEmail = form.email.trim()
    if (!trimmedEmail) {
      nextErrors.email = 'Email address is required.'
    } else if (!EMAIL_PATTERN.test(trimmedEmail)) {
      nextErrors.email = 'Please enter a valid email address.'
    }

    const phoneDigits = form.phone.replace(/\D/g, '')
    if (!form.phone.trim()) {
      nextErrors.phone = 'Phone number is required.'
    } else if (phoneDigits.length < 7) {
      nextErrors.phone = 'Please enter a valid phone number.'
    }

    if (!form.city.trim()) {
      nextErrors.city = 'City is required for location matching.'
    }
    if (!form.area.trim()) {
      nextErrors.area = 'Neighborhood / locality is required.'
    }

    if (accountType === 'donor') {
      if (!form.donorType) {
        nextErrors.donorType = 'Select your donor category.'
      }
      if (form.donorType !== 'Household' && !form.donorOrgName.trim()) {
        nextErrors.donorOrgName =
          'Please enter your kitchen, bakery, hostel, or organization name.'
      }
    } else {
      if (!form.organizationName.trim()) {
        nextErrors.organizationName = 'Receiving organization name is required.'
      }
      if (!form.organizationType) {
        nextErrors.organizationType = 'Select an organization type.'
      }
      const count = Number(form.beneficiaryCount)
      if (!form.beneficiaryCount || Number.isNaN(count) || count <= 0) {
        nextErrors.beneficiaryCount =
          'Enter the approximate number of beneficiaries served.'
      }
      if (!form.organizationAddressArea.trim()) {
        nextErrors.organizationAddressArea =
          'Enter the organization’s approximate pickup/delivery area.'
      }
    }

    if (!form.password) {
      nextErrors.password = 'Password is required.'
    } else if (!allPasswordRulesPassed) {
      const firstMissing = ruleResults.find((r) => !r.passed)
      nextErrors.password = `Password requirement missing: ${firstMissing.label}.`
    }

    if (!form.confirmPassword) {
      nextErrors.confirmPassword = 'Please confirm your password.'
    } else if (form.confirmPassword !== form.password) {
      nextErrors.confirmPassword = 'Passwords do not match.'
    }

    if (!form.acceptTerms) {
      nextErrors.acceptTerms =
        'You must agree to ShareBite’s free redistribution & safety guidelines.'
    }

    setErrors(nextErrors)
    return Object.keys(nextErrors).length === 0
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setSubmitError('')
    if (!validateForm()) return

    const trimmedEmail = form.email.trim()
    const basePayload = {
      role: accountType,
      fullName: form.fullName.trim(),
      email: trimmedEmail,
      phone: form.phone.trim(),
      city: form.city.trim(),
      area: form.area.trim(),
      password: form.password,
    }

    const rolePayload =
      accountType === 'donor'
        ? {
            donorType: form.donorType,
            organizationName: form.donorOrgName.trim(),
            defaultPickupPreference: form.defaultPickupPreference,
          }
        : {
            organizationName: form.organizationName.trim(),
            organizationType: form.organizationType,
            beneficiaryCount: Number(form.beneficiaryCount),
            organizationAddressArea: form.organizationAddressArea.trim(),
          }

    if (import.meta.env.VITE_ENABLE_AUTH_API !== 'true') {
      setForm((prev) => ({ ...prev, password: '', confirmPassword: '' }))
      setDemoSubmitted({
        role: accountType,
        email: trimmedEmail,
        name: form.fullName.trim(),
        organizationName:
          accountType === 'receiver'
            ? form.organizationName.trim()
            : form.donorOrgName.trim(),
      })
      return
    }

    setIsSubmitting(true)
    try {
      await registerUser({ ...basePayload, ...rolePayload })
      setForm((prev) => ({ ...prev, password: '', confirmPassword: '' }))
      navigate('/verify-email', {
        state: { email: trimmedEmail, role: accountType },
      })
    } catch (error) {
      const isNetworkFailure =
        error instanceof TypeError ||
        error?.message?.toLowerCase().includes('failed to fetch')

      setSubmitError(
        isNetworkFailure
          ? 'Backend registration API is not connected yet. Your form validation passed and is ready for integration.'
          : error?.message || 'Unable to register right now. Please try again.',
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <section className="relative overflow-hidden bg-brand-cream px-4 py-10 sm:px-6 sm:py-14 lg:px-8 lg:py-16">
      <div className="mx-auto max-w-6xl overflow-hidden rounded-2xl border border-brand-border bg-white shadow-md">
        <div className="grid lg:grid-cols-12">
          {/* Left Side: Registration Form */}
          <div className="p-6 sm:p-10 lg:col-span-7 lg:p-12">
            {demoSubmitted ? (
              <div className="space-y-6 py-4 animate-fade-up">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="warning" size="sm">
                    Frontend Demo Registration
                  </Badge>
                  <Badge variant="primary" size="sm" dot>
                    {demoSubmitted.role === 'receiver'
                      ? 'Food Receiver Account'
                      : 'Food Donor Account'}
                  </Badge>
                </div>

                <div className="flex items-start gap-3">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-brand-sage text-brand-forest">
                    <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
                  </span>
                  <div className="space-y-1.5">
                    <h1 className="font-display-hand text-3xl font-bold text-brand-forest">
                      Registration Validated (Demo)
                    </h1>
                    <p className="text-sm leading-6 text-brand-muted sm:text-base">
                      Your{' '}
                      <strong className="text-brand-text">
                        {demoSubmitted.role === 'receiver' ? 'Food Receiver' : 'Food Donor'}
                      </strong>{' '}
                      details for <strong className="text-brand-text">{demoSubmitted.email}</strong> passed frontend validation. No real account was stored because the backend API is not connected yet.
                    </p>
                  </div>
                </div>

                <div className="space-y-3 rounded-2xl border border-brand-primary/25 bg-brand-sage/45 p-5 text-xs sm:text-sm">
                  <p className="font-bold text-brand-forest">
                    Next Verification Steps (Separate Stages)
                  </p>
                  <ul className="space-y-2 text-brand-muted">
                    <li className="flex items-start gap-2">
                      <Mail className="mt-0.5 h-4 w-4 shrink-0 text-brand-primary" aria-hidden="true" />
                      <span>
                        <strong className="text-brand-text">1. Email Verification:</strong> Confirm ownership of <strong className="text-brand-text">{demoSubmitted.email}</strong> using a 6-digit verification code.
                      </span>
                    </li>
                    {demoSubmitted.role === 'receiver' && (
                      <li className="flex items-start gap-2">
                        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-brand-primary" aria-hidden="true" />
                        <span>
                          <strong className="text-brand-text">2. Organization Approval:</strong> Verifying your email does not automatically approve{' '}
                          <strong className="text-brand-text">
                            {demoSubmitted.organizationName || 'your organization'}
                          </strong>
                          . ShareBite administrators review organization documents and capacity separately before enabling full receiving privileges.
                        </span>
                      </li>
                    )}
                  </ul>
                </div>

                <div className="flex flex-wrap gap-3 pt-1">
                  <Button
                    variant="primary"
                    size="lg"
                    rightIcon={<ArrowRight className="h-4 w-4" />}
                    onClick={() =>
                      navigate('/verify-email', {
                        state: {
                          email: demoSubmitted.email,
                          role: demoSubmitted.role,
                        },
                      })
                    }
                  >
                    Proceed to Email Verification
                  </Button>
                  <Button
                    variant="outline"
                    size="lg"
                    onClick={() => setDemoSubmitted(null)}
                  >
                    Edit Registration Details
                  </Button>
                </div>
              </div>
            ) : (
              <>
                <div className="space-y-2.5">
                  <Badge variant="primary" dot icon={<Leaf className="h-3.5 w-3.5" />}>
                    Join ShareBite Network
                  </Badge>

                  <h1 className="font-display-hand text-3xl font-bold text-brand-forest sm:text-4xl">
                    Create Your ShareBite Account
                  </h1>

                  <p className="text-sm text-brand-muted sm:text-base">
                    Register as a food donor to publish surplus meals or as a community organization to receive free food donations.
                  </p>
                </div>

                <form onSubmit={handleSubmit} noValidate className="mt-7 space-y-5">
                  {/* Account Type Selector */}
                  <div className="space-y-2">
                    <span className="block text-sm font-medium text-brand-text">
                      Account Type <span className="text-red-600">*</span>
                    </span>
                    <div
                      role="radiogroup"
                      aria-label="Account type"
                      className="grid grid-cols-1 gap-3 sm:grid-cols-2"
                    >
                      {ACCOUNT_TYPES.map((type) => {
                        const Icon = type.icon
                        const selected = accountType === type.value

                        return (
                          <button
                            key={type.value}
                            type="button"
                            role="radio"
                            aria-checked={selected}
                            onClick={() => handleRoleSwitch(type.value)}
                            className={`flex items-center gap-3 rounded-xl border p-3 text-left transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-secondary ${
                              selected
                                ? 'border-brand-primary bg-brand-sage/65 ring-1 ring-brand-primary/25'
                                : 'border-brand-border bg-brand-cream/40 hover:border-brand-primary/35 hover:bg-brand-cream'
                            }`}
                          >
                            <span
                              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-colors ${
                                selected
                                  ? 'bg-brand-primary text-white'
                                  : 'bg-white text-brand-forest ring-1 ring-brand-border'
                              }`}
                            >
                              <Icon className="h-5 w-5" aria-hidden="true" />
                            </span>
                            <span className="min-w-0">
                              <span className="block text-sm font-bold text-brand-text">
                                {type.label}
                              </span>
                              <span className="block text-xs text-brand-muted">
                                {type.hint}
                              </span>
                            </span>
                          </button>
                        )
                      })}
                    </div>
                  </div>

                  {/* Verification vs Approval Distinction Callout */}
                  <div className="flex items-start gap-2.5 rounded-2xl border border-brand-yellow bg-brand-yellow/45 px-4 py-3 text-xs text-brand-forest">
                    <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-brand-primary" aria-hidden="true" />
                    <p className="leading-5">
                      <strong>Email Verification vs. Organization Approval:</strong> Every account verifies its email via a 6-digit code.{' '}
                      {accountType === 'receiver'
                        ? 'Receiving organizations also undergo a separate administrative approval review—verifying email alone does not grant organization approval.'
                        : 'Donors verify email to publish listings responsibly with clear safety deadlines.'}
                    </p>
                  </div>

                  {/* Common Contact & Account Fields */}
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Input
                      label={
                        accountType === 'receiver'
                          ? 'Contact Person Full Name'
                          : 'Full Name'
                      }
                      name="fullName"
                      autoComplete="name"
                      required
                      placeholder="e.g. Ananya Sharma"
                      value={form.fullName}
                      onChange={(e) => updateField('fullName', e.target.value)}
                      error={errors.fullName}
                      leftIcon={<User className="h-4 w-4" />}
                    />
                    <Input
                      label="Phone Number"
                      type="tel"
                      name="phone"
                      autoComplete="tel"
                      required
                      placeholder="e.g. +91 98000 00000"
                      value={form.phone}
                      onChange={(e) => updateField('phone', e.target.value)}
                      error={errors.phone}
                      leftIcon={<Phone className="h-4 w-4" />}
                    />
                  </div>

                  <Input
                    label="Email Address"
                    type="email"
                    name="email"
                    autoComplete="email"
                    required
                    placeholder="you@organization.org"
                    value={form.email}
                    onChange={(e) => updateField('email', e.target.value)}
                    error={errors.email}
                    leftIcon={<Mail className="h-4 w-4" />}
                  />

                  {/* Location Details */}
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Input
                      label="City"
                      name="city"
                      required
                      placeholder="e.g. Bengaluru"
                      value={form.city}
                      onChange={(e) => updateField('city', e.target.value)}
                      error={errors.city}
                      leftIcon={<MapPin className="h-4 w-4" />}
                    />
                    <Input
                      label="Area / Locality"
                      name="area"
                      required
                      placeholder="e.g. Indiranagar"
                      value={form.area}
                      onChange={(e) => updateField('area', e.target.value)}
                      error={errors.area}
                      leftIcon={<MapPin className="h-4 w-4" />}
                    />
                  </div>

                  {/* Role-Specific Fields */}
                  {accountType === 'donor' ? (
                    <div className="space-y-4 rounded-2xl border border-brand-border bg-brand-cream/45 p-4 sm:p-5">
                      <p className="text-xs font-bold uppercase tracking-wider text-brand-forest">
                        Donor Profile Details
                      </p>

                      <div className="grid gap-4 sm:grid-cols-2">
                        <Select
                          label="Donor Category"
                          name="donorType"
                          required
                          options={DONOR_TYPE_OPTIONS}
                          value={form.donorType}
                          onChange={(e) => updateField('donorType', e.target.value)}
                          error={errors.donorType}
                        />
                        <Input
                          label={
                            form.donorType === 'Household'
                              ? 'Household / Community Label (Optional)'
                              : 'Restaurant / Kitchen / Business Name'
                          }
                          name="donorOrgName"
                          required={form.donorType !== 'Household'}
                          placeholder={
                            form.donorType === 'Household'
                              ? 'Optional family or apartment name'
                              : 'e.g. GreenLeaf Kitchen'
                          }
                          value={form.donorOrgName}
                          onChange={(e) => updateField('donorOrgName', e.target.value)}
                          error={errors.donorOrgName}
                          leftIcon={<Store className="h-4 w-4" />}
                        />
                      </div>

                      <Select
                        label="Default Transportation Preference"
                        name="defaultPickupPreference"
                        hint="Donors control pickup or delivery arrangements when publishing donations."
                        options={DONOR_PICKUP_PREFERENCES}
                        value={form.defaultPickupPreference}
                        onChange={(e) =>
                          updateField('defaultPickupPreference', e.target.value)
                        }
                      />
                    </div>
                  ) : (
                    <div className="space-y-4 rounded-2xl border border-brand-border bg-brand-sage/25 p-4 sm:p-5">
                      <p className="text-xs font-bold uppercase tracking-wider text-brand-forest">
                        Receiving Organization Details
                      </p>

                      <div className="grid gap-4 sm:grid-cols-2">
                        <Input
                          label="Organization Name"
                          name="organizationName"
                          required
                          placeholder="e.g. Asha Kiran Children’s Home"
                          value={form.organizationName}
                          onChange={(e) =>
                            updateField('organizationName', e.target.value)
                          }
                          error={errors.organizationName}
                          leftIcon={<Building2 className="h-4 w-4" />}
                        />
                        <Select
                          label="Organization Type"
                          name="organizationType"
                          required
                          options={ORGANIZATION_TYPE_OPTIONS}
                          value={form.organizationType}
                          onChange={(e) =>
                            updateField('organizationType', e.target.value)
                          }
                          error={errors.organizationType}
                        />
                      </div>

                      <div className="grid gap-4 sm:grid-cols-2">
                        <Input
                          label="Approximate People Served"
                          type="number"
                          min="1"
                          name="beneficiaryCount"
                          required
                          placeholder="e.g. 45"
                          value={form.beneficiaryCount}
                          onChange={(e) =>
                            updateField('beneficiaryCount', e.target.value)
                          }
                          error={errors.beneficiaryCount}
                          leftIcon={<Users className="h-4 w-4" />}
                        />
                        <Input
                          label="Approximate Pickup / Delivery Area"
                          name="organizationAddressArea"
                          required
                          placeholder="e.g. Near Ulsoor Lake, Bengaluru"
                          value={form.organizationAddressArea}
                          onChange={(e) =>
                            updateField('organizationAddressArea', e.target.value)
                          }
                          error={errors.organizationAddressArea}
                          leftIcon={<MapPin className="h-4 w-4" />}
                        />
                      </div>
                    </div>
                  )}

                  {/* Password & Confirm Password */}
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Input
                      label="Password"
                      type={showPassword ? 'text' : 'password'}
                      name="password"
                      autoComplete="new-password"
                      required
                      placeholder="Create a strong password"
                      value={form.password}
                      onChange={(e) => updateField('password', e.target.value)}
                      error={errors.password}
                      leftIcon={<Lock className="h-4 w-4" />}
                      rightIcon={
                        <button
                          type="button"
                          onClick={() => setShowPassword((prev) => !prev)}
                          aria-label={showPassword ? 'Hide password' : 'Show password'}
                          className="rounded p-1 text-brand-muted hover:text-brand-forest focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-secondary cursor-pointer"
                        >
                          {showPassword ? (
                            <EyeOff className="h-4 w-4" aria-hidden="true" />
                          ) : (
                            <Eye className="h-4 w-4" aria-hidden="true" />
                          )}
                        </button>
                      }
                    />

                    <Input
                      label="Confirm Password"
                      type={showConfirmPassword ? 'text' : 'password'}
                      name="confirmPassword"
                      autoComplete="new-password"
                      required
                      placeholder="Re-enter password"
                      value={form.confirmPassword}
                      onChange={(e) => updateField('confirmPassword', e.target.value)}
                      error={errors.confirmPassword}
                      leftIcon={<Lock className="h-4 w-4" />}
                      rightIcon={
                        <button
                          type="button"
                          onClick={() => setShowConfirmPassword((prev) => !prev)}
                          aria-label={
                            showConfirmPassword
                              ? 'Hide confirm password'
                              : 'Show confirm password'
                          }
                          className="rounded p-1 text-brand-muted hover:text-brand-forest focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-secondary cursor-pointer"
                        >
                          {showConfirmPassword ? (
                            <EyeOff className="h-4 w-4" aria-hidden="true" />
                          ) : (
                            <Eye className="h-4 w-4" aria-hidden="true" />
                          )}
                        </button>
                      }
                    />
                  </div>

                  {/* Password Requirements Checklist */}
                  <ul
                    aria-label="Password requirements"
                    className="grid gap-1.5 rounded-xl border border-brand-border bg-brand-cream/40 px-3.5 py-2.5 text-xs sm:grid-cols-2"
                  >
                    {ruleResults.map((rule) => (
                      <li
                        key={rule.id}
                        className={`flex items-center gap-1.5 ${
                          rule.passed
                            ? 'font-semibold text-brand-primary'
                            : 'text-brand-muted'
                        }`}
                      >
                        {rule.passed ? (
                          <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        ) : (
                          <Circle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        )}
                        <span>{rule.label}</span>
                      </li>
                    ))}
                  </ul>

                  {/* Guidelines Acceptance */}
                  <div className="space-y-1">
                    <label className="inline-flex items-start gap-2.5 text-xs leading-5 text-brand-text cursor-pointer select-none sm:text-sm">
                      <input
                        id="register-accept-terms"
                        name="acceptTerms"
                        type="checkbox"
                        checked={form.acceptTerms}
                        onChange={(e) => updateField('acceptTerms', e.target.checked)}
                        className="mt-1 h-4 w-4 rounded border-brand-border text-brand-primary focus:ring-brand-secondary"
                      />
                      <span>
                        I agree to ShareBite’s non-commercial, free food sharing{' '}
                        <Link
                          to="/terms"
                          className="font-semibold text-brand-primary hover:underline"
                        >
                          Terms &amp; Community Guidelines
                        </Link>{' '}
                        and{' '}
                        <Link
                          to="/privacy"
                          className="font-semibold text-brand-primary hover:underline"
                        >
                          Privacy Policy
                        </Link>
                        .
                      </span>
                    </label>
                    {errors.acceptTerms && (
                      <p className="text-xs font-medium text-red-600" role="alert">
                        {errors.acceptTerms}
                      </p>
                    )}
                  </div>

                  {submitError && (
                    <div
                      role="alert"
                      className="flex items-start gap-2.5 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-800 sm:text-sm"
                    >
                      <AlertCircle
                        className="mt-0.5 h-4 w-4 shrink-0 text-red-600"
                        aria-hidden="true"
                      />
                      <span>{submitError}</span>
                    </div>
                  )}

                  <Button
                    type="submit"
                    variant="primary"
                    size="lg"
                    fullWidth
                    loading={isSubmitting}
                    rightIcon={<ArrowRight className="h-4 w-4" />}
                  >
                    Create {accountType === 'receiver' ? 'Receiver' : 'Donor'} Account
                  </Button>
                </form>

                <div className="mt-7 border-t border-brand-border pt-5 text-center text-sm text-brand-muted">
                  Already have a ShareBite account?{' '}
                  <Link
                    to={`/login?role=${accountType}`}
                    className="font-bold text-brand-primary transition-colors hover:text-brand-forest hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-secondary rounded"
                  >
                    Login
                  </Link>
                </div>
              </>
            )}
          </div>

          {/* Right Side: Community Visual & Onboarding Clarity */}
          <div className="relative flex flex-col justify-between bg-brand-forest p-6 text-white sm:p-10 lg:col-span-5 lg:p-10">
            <div className="space-y-4">
              <div className="overflow-hidden rounded-2xl border border-white/15 bg-white/5 shadow-md">
                <img
                  src={howStepDonateImg}
                  alt="Prepared surplus meals and fresh produce packed cleanly in food-grade containers"
                  className="aspect-4/3 w-full object-cover"
                />
              </div>

              <div className="space-y-2 pt-2">
                <p className="font-display-hand text-2xl font-bold text-brand-yellow sm:text-3xl">
                  100% Free Community Food Rescue
                </p>
                <p className="text-sm leading-6 text-brand-sage/90">
                  Every donation listed on ShareBite is shared free of charge—never sold or priced—to support community kitchens, shelters, orphanages, and care homes.
                </p>
              </div>
            </div>

            <div className="mt-6 space-y-3 rounded-2xl border border-white/15 bg-white/10 p-4 text-xs text-brand-cream/95">
              <p className="font-bold text-brand-yellow">
                How onboarding works:
              </p>
              <ol className="space-y-1.5 leading-5">
                <li>1. Register as a Donor or Receiving Organization.</li>
                <li>2. Verify your email address via OTP code.</li>
                <li>3. Receiver organizations await separate Admin approval before requesting food.</li>
              </ol>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
