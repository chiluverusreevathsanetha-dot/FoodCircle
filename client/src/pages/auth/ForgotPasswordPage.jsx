import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Leaf,
  Mail,
} from 'lucide-react'
import { Badge, Button, Card, Input } from '../../components/common'
import { requestPasswordReset } from '../../services'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

/**
 * Centered ShareBite Forgot Password page with email validation and frontend demo confirmation state.
 */
export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [submittedEmail, setSubmittedEmail] = useState('')
  const [apiError, setApiError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const validateEmail = (value) => {
    const trimmed = value.trim()
    if (!trimmed) {
      return 'Please enter your email address.'
    }
    if (!EMAIL_PATTERN.test(trimmed)) {
      return 'Please enter a valid email address (for example, name@organization.org).'
    }
    return ''
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setApiError('')

    const validationError = validateEmail(email)
    if (validationError) {
      setError(validationError)
      return
    }

    const trimmedEmail = email.trim()

    if (import.meta.env.VITE_ENABLE_AUTH_API === 'true') {
      setIsSubmitting(true)
      try {
        await requestPasswordReset(trimmedEmail)
        setSubmittedEmail(trimmedEmail)
      } catch (err) {
        setApiError(
          err?.message || 'Unable to process password reset request right now.',
        )
      } finally {
        setIsSubmitting(false)
      }
      return
    }

    // Frontend demo state only (no actual email sent until backend API is enabled)
    setSubmittedEmail(trimmedEmail)
  }

  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-brand-cream via-white to-brand-sage/50 px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
      <div className="mx-auto max-w-lg">
        <Card
          padding="lg"
          className="relative overflow-hidden border-brand-border bg-white shadow-xl"
        >
          {/* Subtle leaf accent */}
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

          {/* Subtle food/community illustration */}
          <div className="relative mx-auto mb-6 flex h-24 w-24 items-center justify-center">
            <svg
              viewBox="0 0 112 112"
              className="h-24 w-24"
              fill="none"
              role="img"
              aria-label="Community food sharing and password reset illustration"
            >
              <circle cx="56" cy="56" r="52" fill="#E8F5D9" />
              <circle cx="56" cy="56" r="40" fill="#FFFDF2" stroke="#15803D" strokeOpacity="0.2" strokeWidth="2" />
              {/* Warm bowl / sharing motif */}
              <path
                d="M34 58C34 70 43.5 78 56 78C68.5 78 78 70 78 58H34Z"
                fill="#15803D"
              />
              <path
                d="M42 46C42 39 48 34 56 34C56 41 51 47 44 47C43 47 42 46.5 42 46Z"
                fill="#22C55E"
              />
              <path
                d="M70 48C70 42 64 38 58 38C58 44 62 49 68 49C69 49 70 48.6 70 48Z"
                fill="#14532D"
              />
              <rect x="40" y="53" width="32" height="5" rx="2.5" fill="#FFF5CC" />
            </svg>
          </div>

          {submittedEmail ? (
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
                  Check Your Inbox (Demo)
                </h1>
                <p className="text-sm leading-6 text-brand-muted sm:text-base">
                  This is a <strong className="text-brand-text">frontend demo preview</strong>—no actual email was sent to{' '}
                  <span className="font-semibold text-brand-forest break-all">
                    {submittedEmail}
                  </span>
                  . Once connected to the backend mail service, reset instructions will be delivered there.
                </p>
              </div>

              <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:justify-center">
                <Button
                  variant="outline"
                  onClick={() => {
                    setSubmittedEmail('')
                    setError('')
                  }}
                >
                  Try Another Email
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
                  <Badge variant="primary" icon={<Leaf className="h-3.5 w-3.5" />}>
                    Account Recovery
                  </Badge>
                </div>

                <h1 className="font-display-hand text-3xl font-bold text-brand-forest sm:text-4xl">
                  Forgot Your Password?
                </h1>

                <p className="text-sm leading-6 text-brand-muted sm:text-base">
                  Don&apos;t worry! Enter your registered email address and we&apos;ll help you reset your password.
                </p>
              </div>

              <form onSubmit={handleSubmit} noValidate className="mt-7 space-y-5">
                <Input
                  label="Email Address"
                  type="email"
                  name="email"
                  autoComplete="email"
                  required
                  placeholder="you@organization.org"
                  value={email}
                  onChange={(event) => {
                    setEmail(event.target.value)
                    if (error) setError('')
                    if (apiError) setApiError('')
                  }}
                  error={error}
                  leftIcon={<Mail className="h-4 w-4" aria-hidden="true" />}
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
                  Send Reset Link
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
