import { useEffect, useState } from 'react'
import { Link, useLocation, useParams, useSearchParams } from 'react-router-dom'
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  KeyRound,
  MailCheck,
  ShieldCheck,
} from 'lucide-react'
import { Badge, Button, Card, Input, LoadingSpinner } from '../../components/common'
import { verifyEmailToken } from '../../services'

// Deduplicates auto-verification across React StrictMode double-invocation without caching failures.
const verificationAttemptCache = new Map()

function verifyTokenOnce(token) {
  if (!verificationAttemptCache.has(token)) {
    const requestPromise = verifyEmailToken(token).catch((err) => {
      verificationAttemptCache.delete(token)
      throw err
    })
    verificationAttemptCache.set(token, requestPromise)
  }
  return verificationAttemptCache.get(token)
}

/**
 * FoodCircle Email Verification page connecting URL or pasted tokens to POST /api/v1/auth/verify-email.
 */
export default function VerifyEmailPage() {
  const { token: paramToken } = useParams()
  const location = useLocation()
  const [searchParams] = useSearchParams()

  const urlToken = (paramToken || searchParams.get('token') || '').trim()
  const registeredEmail =
    location.state?.email || searchParams.get('email') || ''
  const registeredRole = location.state?.role || ''

  const [tokenInput, setTokenInput] = useState(urlToken)
  const [status, setStatus] = useState(urlToken ? 'verifying' : 'idle')
  const [error, setError] = useState('')
  const [verifiedData, setVerifiedData] = useState(null)

  const submitVerification = async (rawToken) => {
    const cleanToken = typeof rawToken === 'string' ? rawToken.trim() : ''
    if (!cleanToken) {
      setError('Please enter your verification token from the confirmation email.')
      setStatus('error')
      return
    }

    setStatus('verifying')
    setError('')
    try {
      const response = await verifyEmailToken(cleanToken)
      setVerifiedData({
        message:
          response?.message || 'Email verified successfully.',
        user: response?.user || null,
      })
      setStatus('verified')
    } catch (err) {
      setStatus('error')
      setError(
        err?.message ||
          'Unable to verify your email token. It may be invalid or expired.',
      )
    }
  }

  useEffect(() => {
    if (!urlToken) return undefined

    let active = true
    verifyTokenOnce(urlToken)
      .then((response) => {
        if (!active) return
        setVerifiedData({
          message: response?.message || 'Email verified successfully.',
          user: response?.user || null,
        })
        setStatus('verified')
      })
      .catch((err) => {
        if (!active) return
        setStatus('error')
        setError(
          err?.message ||
            'This verification link is invalid, already used, or expired.',
        )
      })

    return () => {
      active = false
    }
  }, [urlToken])

  const handleManualSubmit = (event) => {
    event.preventDefault()
    submitVerification(tokenInput)
  }

  const isExpiredMessage = /expired/i.test(error)

  return (
    <section className="relative overflow-hidden bg-brand-cream px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
      <div className="mx-auto max-w-lg">
        <Card
          padding="lg"
          className="relative overflow-hidden border-brand-border bg-white shadow-md"
        >
          {/* Envelope + community leaf illustration */}
          <div className="relative mx-auto mb-6 flex h-24 w-24 items-center justify-center">
            <svg
              viewBox="0 0 112 112"
              className="h-24 w-24"
              fill="none"
              role="img"
              aria-label="Email envelope and FoodCircle leaf verification illustration"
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
              <rect x="30" y="40" width="52" height="34" rx="7" fill="#15803D" />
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

          {status === 'verifying' ? (
            <div className="space-y-4 py-4 text-center">
              <div className="flex justify-center">
                <LoadingSpinner size="lg" label="Verifying your email address..." />
              </div>
              <p className="text-sm text-brand-muted">
                Confirming your verification token with FoodCircle...
              </p>
            </div>
          ) : status === 'verified' ? (
            <div className="space-y-5 text-center animate-fade-up">
              <div className="flex justify-center">
                <Badge variant="success" size="sm">
                  Email Verified
                </Badge>
              </div>

              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-brand-sage text-brand-forest">
                <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
              </div>

              <div className="space-y-2">
                <h1 className="font-display-hand text-3xl font-bold text-brand-forest">
                  Email Confirmed
                </h1>
                <p className="text-sm leading-6 text-brand-muted sm:text-base">
                  {verifiedData?.message}
                </p>
              </div>

              {verifiedData?.user?.accountStatus === 'pending' && (
                <div className="flex items-start gap-2.5 rounded-2xl border border-brand-primary/20 bg-brand-sage/45 p-4 text-left text-xs text-brand-forest sm:text-sm">
                  <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-brand-primary" aria-hidden="true" />
                  <span>
                    Receiver organizations require separate administrator approval before dashboard login becomes active.
                  </span>
                </div>
              )}

              <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:justify-center">
                <Link
                  to="/login"
                  className="inline-flex h-10 items-center justify-center gap-2 rounded-full bg-brand-primary px-6 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-brand-forest focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-secondary focus-visible:ring-offset-2"
                >
                  <span>Proceed to Login</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
          ) : (
            <div>
              <div className="space-y-2.5 text-center">
                <div className="flex justify-center">
                  <Badge
                    variant={status === 'error' ? 'danger' : 'primary'}
                    icon={<MailCheck className="h-3.5 w-3.5" />}
                  >
                    {isExpiredMessage
                      ? 'Verification Token Expired'
                      : status === 'error'
                        ? 'Verification Failed'
                        : 'Email Verification'}
                  </Badge>
                </div>

                <h1 className="font-display-hand text-3xl font-bold text-brand-forest sm:text-4xl">
                  Verify Your Email
                </h1>

                <p className="text-sm leading-6 text-brand-muted sm:text-base">
                  Open the verification link from your email inbox or paste your verification token below to confirm your FoodCircle account.
                </p>

                {registeredEmail && (
                  <p className="inline-block rounded-full bg-brand-cream px-3 py-1 text-xs font-semibold text-brand-forest ring-1 ring-brand-border">
                    {registeredEmail}
                  </p>
                )}

                {registeredRole === 'receiver' && (
                  <p className="text-xs text-brand-muted">
                    Note: After email verification, receiver organizations still require separate administrator approval before signing in.
                  </p>
                )}
              </div>

              <form onSubmit={handleManualSubmit} noValidate className="mt-7 space-y-5">
                <Input
                  label="Verification Token"
                  type="text"
                  name="verificationToken"
                  autoComplete="off"
                  required
                  placeholder="Paste verification token from your email"
                  value={tokenInput}
                  onChange={(event) => {
                    setTokenInput(event.target.value)
                    if (error) setError('')
                    if (status === 'error') setStatus('idle')
                  }}
                  error={error}
                  leftIcon={<KeyRound className="h-4 w-4" aria-hidden="true" />}
                />

                {error && (
                  <div
                    role="alert"
                    className="flex items-start gap-2 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-800 sm:text-sm"
                  >
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" aria-hidden="true" />
                    <span>
                      {isExpiredMessage
                        ? `${error} Please register again or request a fresh verification email if needed.`
                        : error}
                    </span>
                  </div>
                )}

                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  fullWidth
                  rightIcon={<ArrowRight className="h-4 w-4" />}
                >
                  Verify Email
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
