import { useEffect, useRef, useState } from 'react'
import { Link, useLocation, useSearchParams } from 'react-router-dom'
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  MailCheck,
  RefreshCw,
} from 'lucide-react'
import { Badge, Button, Card } from '../../components/common'
import { resendVerificationCode, verifyEmailCode } from '../../services'

const OTP_LENGTH = 6
const RESEND_COOLDOWN_SECONDS = 30
const OTP_EXPIRY_SECONDS = 120

function formatSeconds(totalSeconds) {
  const mins = Math.floor(totalSeconds / 60)
  const secs = totalSeconds % 60
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`
}

/**
 * Centered ShareBite Email Verification page with 6-digit OTP input, timers, and honest demo state.
 */
export default function VerifyEmailPage() {
  const location = useLocation()
  const [searchParams] = useSearchParams()
  const registeredEmail =
    location.state?.email || searchParams.get('email') || ''

  const [digits, setDigits] = useState(Array(OTP_LENGTH).fill(''))
  const [error, setError] = useState('')
  const [statusNote, setStatusNote] = useState('')
  const [resendDeadline, setResendDeadline] = useState(
    () => Date.now() + RESEND_COOLDOWN_SECONDS * 1000,
  )
  const [expiryDeadline, setExpiryDeadline] = useState(
    () => Date.now() + OTP_EXPIRY_SECONDS * 1000,
  )
  const [nowMs, setNowMs] = useState(() => Date.now())
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isResending, setIsResending] = useState(false)
  const [isDemoVerified, setIsDemoVerified] = useState(false)

  const inputRefs = useRef([])
  const resendSeconds = Math.max(0, Math.ceil((resendDeadline - nowMs) / 1000))
  const expirySeconds = Math.max(0, Math.ceil((expiryDeadline - nowMs) / 1000))
  const isExpired = expirySeconds <= 0

  useEffect(() => {
    if (isDemoVerified) return undefined

    const timer = window.setInterval(() => {
      setNowMs(Date.now())
    }, 1000)

    return () => window.clearInterval(timer)
  }, [isDemoVerified])

  const focusBox = (index) => {
    const target = inputRefs.current[index]
    if (target) {
      target.focus()
      target.select?.()
    }
  }

  const handleDigitChange = (index, rawValue) => {
    if (isExpired) return
    const numericOnly = rawValue.replace(/\D/g, '')
    if (error) setError('')
    if (statusNote) setStatusNote('')

    if (rawValue === '') {
      const next = [...digits]
      next[index] = ''
      setDigits(next)
      return
    }

    if (!numericOnly) {
      return
    }

    // Overwrite single box when user types a new digit over an existing one
    if (numericOnly.length === 2 && digits[index]) {
      const typedDigit = numericOnly[numericOnly.length - 1]
      const next = [...digits]
      next[index] = typedDigit
      setDigits(next)
      if (index < OTP_LENGTH - 1) {
        focusBox(index + 1)
      }
      return
    }

    // Handle multi-digit paste or fast typing across boxes
    if (numericOnly.length > 1) {
      const next = [...digits]
      const chars = numericOnly.slice(0, OTP_LENGTH - index).split('')
      chars.forEach((char, offset) => {
        next[index + offset] = char
      })
      setDigits(next)
      const nextFocusIndex = Math.min(index + chars.length, OTP_LENGTH - 1)
      focusBox(nextFocusIndex)
      return
    }

    const next = [...digits]
    next[index] = numericOnly
    setDigits(next)

    if (index < OTP_LENGTH - 1) {
      focusBox(index + 1)
    }
  }

  const handleKeyDown = (index, event) => {
    if (event.key === 'Backspace') {
      if (digits[index]) {
        const next = [...digits]
        next[index] = ''
        setDigits(next)
        if (error) setError('')
      } else if (index > 0) {
        const next = [...digits]
        next[index - 1] = ''
        setDigits(next)
        focusBox(index - 1)
      }
      event.preventDefault()
      return
    }

    if (event.key === 'ArrowLeft' && index > 0) {
      event.preventDefault()
      focusBox(index - 1)
    } else if (event.key === 'ArrowRight' && index < OTP_LENGTH - 1) {
      event.preventDefault()
      focusBox(index + 1)
    }
  }

  const handlePaste = (event) => {
    const pasted = event.clipboardData.getData('text').replace(/\D/g, '')
    if (!pasted) return

    event.preventDefault()
    if (error) setError('')
    if (statusNote) setStatusNote('')

    const next = Array(OTP_LENGTH).fill('')
    pasted
      .slice(0, OTP_LENGTH)
      .split('')
      .forEach((char, idx) => {
        next[idx] = char
      })
    setDigits(next)

    const focusIdx = Math.min(pasted.length, OTP_LENGTH) - 1
    if (focusIdx >= 0) {
      focusBox(focusIdx)
    }
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setStatusNote('')

    if (isExpired) {
      setError('This verification code has expired. Please resend a new code.')
      return
    }

    const otp = digits.join('')
    if (otp.length < OTP_LENGTH || !/^\d{6}$/.test(otp)) {
      setError('Please enter all 6 numeric digits of your verification code.')
      const firstEmpty = digits.findIndex((digit) => !digit)
      focusBox(firstEmpty >= 0 ? firstEmpty : 0)
      return
    }

    if (import.meta.env.VITE_ENABLE_AUTH_API === 'true') {
      if (!registeredEmail) {
        setError('Missing email address for verification. Return to registration or login.')
        return
      }
      setIsSubmitting(true)
      try {
        await verifyEmailCode({ email: registeredEmail, otp })
        setIsDemoVerified(true)
      } catch (err) {
        setError(
          err?.message || 'Unable to verify your code right now. Please try again.',
        )
      } finally {
        setIsSubmitting(false)
      }
      return
    }

    // Frontend demo completion: validates format without pretending actual email verification occurred
    setError('')
    setIsDemoVerified(true)
  }

  const handleResend = async () => {
    if (resendSeconds > 0 || isResending) return

    setError('')

    if (import.meta.env.VITE_ENABLE_AUTH_API === 'true') {
      if (!registeredEmail) {
        setError('Missing email address to resend verification code.')
        return
      }
      setIsResending(true)
      try {
        await resendVerificationCode(registeredEmail)
        const now = Date.now()
        setDigits(Array(OTP_LENGTH).fill(''))
        setNowMs(now)
        setResendDeadline(now + RESEND_COOLDOWN_SECONDS * 1000)
        setExpiryDeadline(now + OTP_EXPIRY_SECONDS * 1000)
        setStatusNote('A new verification code has been requested.')
        focusBox(0)
      } catch (err) {
        setError(err?.message || 'Unable to resend code right now.')
      } finally {
        setIsResending(false)
      }
      return
    }

    const now = Date.now()
    setDigits(Array(OTP_LENGTH).fill(''))
    setNowMs(now)
    setResendDeadline(now + RESEND_COOLDOWN_SECONDS * 1000)
    setExpiryDeadline(now + OTP_EXPIRY_SECONDS * 1000)
    setStatusNote(
      'Frontend demo reset: timer restarted without sending a real email.',
    )
    focusBox(0)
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

          {/* Email / envelope + community leaf illustration */}
          <div className="relative mx-auto mb-6 flex h-24 w-24 items-center justify-center">
            <svg
              viewBox="0 0 112 112"
              className="h-24 w-24"
              fill="none"
              role="img"
              aria-label="Email envelope and ShareBite leaf verification illustration"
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
              <rect
                x="30"
                y="40"
                width="52"
                height="34"
                rx="7"
                fill="#15803D"
              />
              <path
                d="M32 43L56 60L80 43"
                stroke="#FFF5CC"
                strokeWidth="2.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <circle cx="78" cy="39" r="9" fill="#22C55E" />
              <path
                d="M74.5 39L77 41.5L81.5 36.5"
                stroke="#FFFFFF"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>

          {isDemoVerified ? (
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
                  Code Submitted (Demo)
                </h1>
                <p className="text-sm leading-6 text-brand-muted sm:text-base">
                  Your 6-digit code passed frontend validation in this{' '}
                  <strong className="text-brand-text">UI demo</strong>. No actual email has been verified yet because backend verification is not connected.
                </p>
              </div>

              <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:justify-center">
                <Button
                  variant="outline"
                  onClick={() => {
                    setIsDemoVerified(false)
                    setDigits(Array(OTP_LENGTH).fill(''))
                    setResendSeconds(RESEND_COOLDOWN_SECONDS)
                    setExpirySeconds(OTP_EXPIRY_SECONDS)
                    setError('')
                    setStatusNote('')
                  }}
                >
                  Test Code Again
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
                    icon={<MailCheck className="h-3.5 w-3.5" />}
                  >
                    Email Verification
                  </Badge>
                </div>

                <h1 className="font-display-hand text-3xl font-bold text-brand-forest sm:text-4xl">
                  Verify Your Email
                </h1>

                <p className="text-sm leading-6 text-brand-muted sm:text-base">
                  We&apos;ve sent a verification code to your registered email address. Enter the code below to verify your ShareBite account.
                </p>

                {registeredEmail && (
                  <p className="inline-block rounded-full bg-brand-cream px-3 py-1 text-xs font-semibold text-brand-forest ring-1 ring-brand-border">
                    {registeredEmail}
                  </p>
                )}
              </div>

              <form onSubmit={handleSubmit} noValidate className="mt-7 space-y-5">
                {/* 6-digit OTP inputs */}
                <div className="space-y-2">
                  <label
                    htmlFor="otp-digit-0"
                    className="block text-center text-xs font-semibold uppercase tracking-wider text-brand-muted"
                  >
                    Enter 6-Digit Verification Code
                  </label>

                  <div
                    className="flex items-center justify-center gap-2 sm:gap-3"
                    onPaste={handlePaste}
                  >
                    {digits.map((digit, index) => (
                      <input
                        key={index}
                        id={`otp-digit-${index}`}
                        ref={(el) => {
                          inputRefs.current[index] = el
                        }}
                        type="text"
                        inputMode="numeric"
                        pattern="[0-9]*"
                        disabled={isExpired}
                        autoComplete={index === 0 ? 'one-time-code' : 'off'}
                        aria-label={`Verification digit ${index + 1}`}
                        aria-invalid={Boolean(error) || isExpired}
                        value={digit}
                        onChange={(event) =>
                          handleDigitChange(index, event.target.value)
                        }
                        onKeyDown={(event) => handleKeyDown(index, event)}
                        className={`h-12 w-10 rounded-xl border bg-brand-cream/40 text-center text-lg font-extrabold text-brand-forest transition-all focus:bg-white focus:outline-none focus:ring-2 sm:h-14 sm:w-12 sm:text-xl ${
                          error || isExpired
                            ? 'border-red-500 focus:border-red-500 focus:ring-red-200'
                            : 'border-brand-border hover:border-brand-primary/50 focus:border-brand-primary focus:ring-brand-secondary/30'
                        }`}
                      />
                    ))}
                  </div>
                </div>

                {/* OTP Expiry Timer / Expired Banner */}
                <div className="flex items-center justify-center">
                  {isExpired ? (
                    <div
                      role="alert"
                      className="inline-flex items-center gap-2 rounded-full bg-red-50 px-3.5 py-1.5 text-xs font-semibold text-red-700 ring-1 ring-red-200"
                    >
                      <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>
                        Verification code expired. Please resend a new code.
                      </span>
                    </div>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-sage/60 px-3.5 py-1 text-xs font-semibold text-brand-forest">
                      <Clock className="h-3.5 w-3.5 text-brand-primary" aria-hidden="true" />
                      <span>Code expires in {formatSeconds(expirySeconds)}</span>
                    </span>
                  )}
                </div>

                {error && (
                  <p className="text-center text-xs font-medium text-red-600" role="alert">
                    {error}
                  </p>
                )}

                {statusNote && (
                  <p
                    role="status"
                    className="rounded-xl border border-brand-border bg-brand-cream px-3.5 py-2 text-center text-xs font-medium text-brand-forest"
                  >
                    {statusNote}
                  </p>
                )}

                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  fullWidth
                  disabled={isExpired}
                  loading={isSubmitting}
                  rightIcon={<ArrowRight className="h-4 w-4" />}
                >
                  Verify Email
                </Button>
              </form>

              {/* Resend Code + Countdown */}
              <div className="mt-5 flex flex-col items-center gap-2 border-t border-brand-border pt-5 text-center">
                <p className="text-xs text-brand-muted">
                  Didn&apos;t receive a verification code?
                </p>

                <button
                  type="button"
                  onClick={handleResend}
                  disabled={resendSeconds > 0 || isResending}
                  className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold text-brand-primary transition-colors hover:bg-brand-sage/60 hover:text-brand-forest disabled:cursor-not-allowed disabled:text-brand-muted disabled:hover:bg-transparent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-secondary cursor-pointer"
                >
                  <RefreshCw
                    className={`h-3.5 w-3.5 ${isResending ? 'animate-spin' : ''}`}
                    aria-hidden="true"
                  />
                  <span>
                    {resendSeconds > 0
                      ? `Resend Code in ${resendSeconds}s`
                      : 'Resend Code'}
                  </span>
                </button>
              </div>

              <div className="mt-5 text-center">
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
