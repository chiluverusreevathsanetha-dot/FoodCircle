import { useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Circle,
  Eye,
  EyeOff,
  Lock,
  ShieldCheck,
} from 'lucide-react'
import { Badge, Button, Card, Input } from '../../components/common'
import { resetPassword } from '../../services'

const PASSWORD_RULES = [
  {
    id: 'length',
    label: 'At least 8 characters',
    test: (value) => value.length >= 8,
  },
  {
    id: 'uppercase',
    label: 'At least one uppercase letter',
    test: (value) => /[A-Z]/.test(value),
  },
  {
    id: 'number',
    label: 'At least one number',
    test: (value) => /[0-9]/.test(value),
  },
  {
    id: 'special',
    label: 'At least one special character',
    test: (value) => /[^A-Za-z0-9\s]/.test(value),
  },
]

const STRENGTH_LEVELS = [
  { label: 'Weak', barClass: 'bg-red-500', textClass: 'text-red-600' },
  { label: 'Fair', barClass: 'bg-amber-500', textClass: 'text-amber-700' },
  { label: 'Good', barClass: 'bg-brand-secondary', textClass: 'text-brand-primary' },
  { label: 'Strong', barClass: 'bg-brand-forest', textClass: 'text-brand-forest' },
]

/**
 * Centered ShareBite Reset Password page with live strength feedback, validation, and honest demo state.
 */
export default function ResetPasswordPage() {
  const { token: paramToken } = useParams()
  const [searchParams] = useSearchParams()
  const resetToken = paramToken || searchParams.get('token') || ''

  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [errors, setErrors] = useState({})
  const [apiError, setApiError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isDemoComplete, setIsDemoComplete] = useState(false)

  const ruleResults = PASSWORD_RULES.map((rule) => ({
    ...rule,
    passed: rule.test(password),
  }))
  const passedCount = ruleResults.filter((rule) => rule.passed).length
  const strengthMeta =
    passedCount > 0 ? STRENGTH_LEVELS[passedCount - 1] : null

  const validateForm = () => {
    const nextErrors = {}

    if (!password) {
      nextErrors.password = 'New password is required.'
    } else if (passedCount < PASSWORD_RULES.length) {
      const firstFailed = ruleResults.find((rule) => !rule.passed)
      nextErrors.password = `Password requirement missing: ${firstFailed.label}.`
    }

    if (!confirmPassword) {
      nextErrors.confirmPassword = 'Please confirm your new password.'
    } else if (confirmPassword !== password) {
      nextErrors.confirmPassword = 'Passwords do not match.'
    }

    setErrors(nextErrors)
    return Object.keys(nextErrors).length === 0
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setApiError('')

    if (!validateForm()) return

    if (import.meta.env.VITE_ENABLE_AUTH_API === 'true') {
      if (!resetToken) {
        setApiError(
          'Missing or invalid password reset link. Please request a new reset link.',
        )
        return
      }
      setIsSubmitting(true)
      try {
        await resetPassword({ token: resetToken, password })
        setPassword('')
        setConfirmPassword('')
        setIsDemoComplete(true)
      } catch (err) {
        setApiError(
          err?.message || 'Unable to reset password right now. Please try again.',
        )
      } finally {
        setIsSubmitting(false)
      }
      return
    }

    // Frontend demo completion: clears input state without persisting passwords anywhere
    setPassword('')
    setConfirmPassword('')
    setIsDemoComplete(true)
  }

  const clearFieldError = (field) => {
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }))
    }
    if (apiError) setApiError('')
  }

  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-brand-cream via-white to-brand-sage/50 px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
      <div className="mx-auto max-w-lg">
        <Card
          padding="lg"
          className="relative overflow-hidden border-brand-border bg-white shadow-xl"
        >
          {/* Subtle leaf decoration */}
          <svg
            viewBox="0 0 90 90"
            className="pointer-events-none absolute -right-4 -top-4 h-24 w-24 text-brand-sage"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M16 74C20 40 42 18 76 14C72 48 50 70 16 74Z"
              fill="currentColor"
            />
          </svg>

          {/* Subtle security & leaf illustration */}
          <div className="relative mx-auto mb-6 flex h-24 w-24 items-center justify-center">
            <svg
              viewBox="0 0 112 112"
              className="h-24 w-24"
              fill="none"
              role="img"
              aria-label="Account security shield and leaf illustration"
            >
              <circle cx="56" cy="56" r="52" fill="#E8F5D9" />
              <circle
                cx="56"
                cy="56"
                r="40"
                fill="#FFFDF2"
                stroke="#15803D"
                strokeOpacity="0.2"
                strokeWidth="2"
              />
              <path
                d="M56 28L76 36V53C76 66.5 67.5 77.5 56 82C44.5 77.5 36 66.5 36 53V36L56 28Z"
                fill="#15803D"
              />
              <rect x="48" y="51" width="16" height="13" rx="3.5" fill="#FFF5CC" />
              <path
                d="M51 51V47C51 44.2 53.2 42 56 42C58.8 42 61 44.2 61 47V51"
                stroke="#FFF5CC"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
              <circle cx="56" cy="57.5" r="2" fill="#14532D" />
            </svg>
          </div>

          {isDemoComplete ? (
            <div className="space-y-5 text-center animate-fade-up">
              <div className="flex justify-center">
                <Badge variant="warning" size="sm">
                  Frontend Demo Confirmation
                </Badge>
              </div>

              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-brand-sage text-brand-forest">
                <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
              </div>

              <div className="space-y-2">
                <h1 className="font-display-hand text-3xl font-bold text-brand-forest">
                  Password Ready (Demo)
                </h1>
                <p className="text-sm leading-6 text-brand-muted sm:text-base">
                  Your new password passed all strength and confirmation checks in this{' '}
                  <strong className="text-brand-text">frontend demo</strong>. No actual account password has been changed yet because the backend API is not connected.
                </p>
              </div>

              <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:justify-center">
                <Button
                  variant="outline"
                  onClick={() => {
                    setIsDemoComplete(false)
                    setShowPassword(false)
                    setShowConfirmPassword(false)
                    setApiError('')
                    setErrors({})
                  }}
                >
                  Reset Form Again
                </Button>
                <Link
                  to="/login"
                  className="inline-flex h-10 items-center justify-center gap-2 rounded-full bg-brand-primary px-5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-brand-forest focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-secondary focus-visible:ring-offset-2"
                >
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  <span>Back to Login</span>
                </Link>
              </div>
            </div>
          ) : (
            <div>
              <div className="space-y-2.5 text-center">
                <div className="flex justify-center">
                  <Badge
                    variant="primary"
                    icon={<ShieldCheck className="h-3.5 w-3.5" />}
                  >
                    Account Security
                  </Badge>
                </div>

                <h1 className="font-display-hand text-3xl font-bold text-brand-forest sm:text-4xl">
                  Create a New Password
                </h1>
                {!resetToken && (
                  <div className="rounded-xl border border-amber-200 bg-brand-yellow/60 px-3.5 py-2.5 text-xs text-brand-forest">
                    Demo preview notice: No reset token was provided in the URL.{' '}
                    <Link
                      to="/forgot-password"
                      className="font-semibold underline hover:text-brand-primary"
                    >
                      Request a reset link
                    </Link>
                    .
                  </div>
                )}

                <p className="text-sm leading-6 text-brand-muted sm:text-base">
                  Choose a strong new password to secure your ShareBite account.
                </p>
              </div>

              <form onSubmit={handleSubmit} noValidate className="mt-7 space-y-5">
                {/* New Password */}
                <Input
                  label="New Password"
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  autoComplete="new-password"
                  required
                  placeholder="Create a strong password"
                  value={password}
                  onChange={(event) => {
                    setPassword(event.target.value)
                    clearFieldError('password')
                  }}
                  error={errors.password}
                  leftIcon={<Lock className="h-4 w-4" aria-hidden="true" />}
                  rightIcon={
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={
                        showPassword ? 'Hide new password' : 'Show new password'
                      }
                      className="rounded-md p-1 text-brand-muted transition-colors hover:text-brand-forest focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-secondary cursor-pointer"
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4" aria-hidden="true" />
                      ) : (
                        <Eye className="h-4 w-4" aria-hidden="true" />
                      )}
                    </button>
                  }
                />

                {/* Strength Indicator + Requirements Checklist */}
                <div className="rounded-2xl border border-brand-border bg-brand-cream/65 p-4 space-y-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-brand-text">
                      Password Strength
                    </span>
                    <span
                      className={`font-bold ${
                        strengthMeta ? strengthMeta.textClass : 'text-brand-muted'
                      }`}
                    >
                      {strengthMeta ? strengthMeta.label : 'Enter a password'}
                    </span>
                  </div>

                  <div
                    className="grid grid-cols-4 gap-1.5"
                    aria-label="Password strength meter"
                  >
                    {PASSWORD_RULES.map((rule, idx) => (
                      <span
                        key={rule.id}
                        className={`h-1.5 rounded-full transition-colors duration-200 ${
                          idx < passedCount && strengthMeta
                            ? strengthMeta.barClass
                            : 'bg-brand-border'
                        }`}
                      />
                    ))}
                  </div>

                  <ul className="grid gap-1.5 pt-1 sm:grid-cols-2">
                    {ruleResults.map((rule) => (
                      <li
                        key={rule.id}
                        className={`flex items-center gap-2 text-xs transition-colors ${
                          rule.passed
                            ? 'font-semibold text-brand-forest'
                            : 'text-brand-muted'
                        }`}
                      >
                        {rule.passed ? (
                          <CheckCircle2
                            className="h-3.5 w-3.5 shrink-0 text-brand-primary"
                            aria-hidden="true"
                          />
                        ) : (
                          <Circle
                            className="h-3.5 w-3.5 shrink-0 text-brand-muted/60"
                            aria-hidden="true"
                          />
                        )}
                        <span>{rule.label}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Confirm New Password */}
                <Input
                  label="Confirm New Password"
                  type={showConfirmPassword ? 'text' : 'password'}
                  name="confirmPassword"
                  autoComplete="new-password"
                  required
                  placeholder="Re-enter your new password"
                  value={confirmPassword}
                  onChange={(event) => {
                    setConfirmPassword(event.target.value)
                    clearFieldError('confirmPassword')
                  }}
                  error={errors.confirmPassword}
                  hint={
                    !errors.confirmPassword &&
                    confirmPassword &&
                    confirmPassword === password
                      ? 'Passwords match.'
                      : undefined
                  }
                  leftIcon={<Lock className="h-4 w-4" aria-hidden="true" />}
                  rightIcon={
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword((prev) => !prev)}
                      aria-label={
                        showConfirmPassword
                          ? 'Hide confirm password'
                          : 'Show confirm password'
                      }
                      className="rounded-md p-1 text-brand-muted transition-colors hover:text-brand-forest focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-secondary cursor-pointer"
                    >
                      {showConfirmPassword ? (
                        <EyeOff className="h-4 w-4" aria-hidden="true" />
                      ) : (
                        <Eye className="h-4 w-4" aria-hidden="true" />
                      )}
                    </button>
                  }
                />

                {apiError && (
                  <p className="text-xs font-medium text-red-600" role="alert">
                    {apiError}
                  </p>
                )}

                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  fullWidth
                  loading={isSubmitting}
                  rightIcon={<ArrowRight className="h-4 w-4" />}
                >
                  Reset Password
                </Button>
              </form>

              <div className="mt-6 text-center">
                <Link
                  to="/login"
                  className="inline-flex items-center gap-1.5 rounded-md text-sm font-semibold text-brand-primary transition-colors hover:text-brand-forest hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-secondary"
                >
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  <span>Back to Login</span>
                </Link>
              </div>
            </div>
          )}
        </Card>
      </div>
    </section>
  )
}
