import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import {
  AlertCircle,
  ArrowRight,
  Eye,
  EyeOff,
  Heart,
  Leaf,
  Lock,
  Mail,
  Store,
  Users,
} from 'lucide-react'
import ctaCommunityImg from '../../assets/cta-community-table.jpg'
import { Badge, Button, Input } from '../../components/common'
import { useAuth } from '../../context'

const ACCOUNT_TYPES = [
  {
    value: 'donor',
    label: 'Food Donor',
    hint: 'Share surplus meals',
    icon: Store,
  },
  {
    value: 'receiver',
    label: 'Food Receiver',
    hint: 'Request nearby food',
    icon: Users,
  },
]

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

/**
 * Split-screen FoodCircle login page with frontend validation and backend-ready auth submission.
 */
export default function LoginPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const [searchParams] = useSearchParams()
  const {
    user,
    isAuthenticated,
    login,
    sessionNotice,
    clearSessionNotice,
  } = useAuth()
  const initialRole =
    searchParams.get('role') === 'receiver' ? 'receiver' : 'donor'

  const [accountType, setAccountType] = useState(initialRole)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [rememberMe, setRememberMe] = useState(false)
  const [errors, setErrors] = useState({})
  const [submitState, setSubmitState] = useState({ type: null, message: '' })
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    if (isAuthenticated && user?.role) {
      const targetPath = `/${user.role}/dashboard`
      navigate(targetPath, { replace: true })
    }
  }, [isAuthenticated, user, navigate])

  const validateForm = () => {
    const nextErrors = {}

    if (!accountType) {
      nextErrors.accountType = 'Please select an account type.'
    }

    const trimmedEmail = email.trim()
    if (!trimmedEmail) {
      nextErrors.email = 'Email address is required.'
    } else if (!EMAIL_PATTERN.test(trimmedEmail)) {
      nextErrors.email = 'Please enter a valid email address.'
    }

    if (!password) {
      nextErrors.password = 'Password is required.'
    } else if (password.length < 8) {
      nextErrors.password = 'Password must be at least 8 characters.'
    }

    setErrors(nextErrors)
    return Object.keys(nextErrors).length === 0
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setSubmitState({ type: null, message: '' })
    clearSessionNotice()

    if (!validateForm()) return

    setIsSubmitting(true)
    try {
      const response = await login({
        email,
        password,
        rememberMe,
      })

      setPassword('')
      setSubmitState({
        type: 'success',
        message: 'Signed in successfully.',
      })

      const serverRole = response?.user?.role
      const fallbackPath = serverRole ? `/${serverRole}/dashboard` : '/'
      const requestedPath = location.state?.from?.pathname
      const canReturnToRequested =
        requestedPath &&
        serverRole &&
        requestedPath.startsWith(`/${serverRole}/`)

      navigate(canReturnToRequested ? requestedPath : fallbackPath, {
        replace: true,
      })
    } catch (error) {
      setPassword('')
      setSubmitState({
        type: 'error',
        message:
          error?.message || 'Unable to sign in right now. Please try again.',
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  const clearFieldError = (field) => {
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }))
    }
    if (submitState.message) {
      setSubmitState({ type: null, message: '' })
    }
  }

  return (
    <section className="relative overflow-hidden bg-brand-cream px-4 py-10 sm:px-6 sm:py-14 lg:px-8 lg:py-16">
      <div className="mx-auto max-w-5xl overflow-hidden rounded-2xl border border-brand-border bg-white shadow-md">
        <div className="grid lg:grid-cols-12">
          {/* Left Side: Login Form */}
          <div className="p-6 sm:p-10 lg:col-span-6 lg:p-12">
            <div className="space-y-2.5">
              <Badge variant="primary" dot icon={<Leaf className="h-3.5 w-3.5" />}>
                FoodCircle Member Access
              </Badge>

              <h1 className="font-display-hand text-3xl font-bold text-brand-forest sm:text-4xl">
                Welcome Back!
              </h1>

              <p className="text-sm text-brand-muted sm:text-base">
                Continue making a difference with FoodCircle.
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
                        onClick={() => {
                          setAccountType(type.value)
                          clearFieldError('accountType')
                        }}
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
                {errors.accountType && (
                  <p className="text-xs font-medium text-red-600" role="alert">
                    {errors.accountType}
                  </p>
                )}
              </div>

              {/* Email */}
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
                  clearFieldError('email')
                }}
                error={errors.email}
                leftIcon={<Mail className="h-4 w-4" aria-hidden="true" />}
              />

              {/* Password */}
              <Input
                label="Password"
                type={showPassword ? 'text' : 'password'}
                name="password"
                autoComplete="current-password"
                required
                placeholder="Enter your password"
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
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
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

              {/* Remember Me & Forgot Password */}
              <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
                <label className="inline-flex items-center gap-2 text-brand-text cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(event) => setRememberMe(event.target.checked)}
                    className="h-4 w-4 rounded border-brand-border text-brand-primary focus:ring-brand-secondary accent-[#15803D]"
                  />
                  <span>Remember me</span>
                </label>

                <Link
                  to="/forgot-password"
                  className="font-semibold text-brand-primary hover:text-brand-forest hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-secondary rounded"
                >
                  Forgot password?
                </Link>
              </div>

              {/* Submission / Session Status Feedback */}
              {(submitState.message || sessionNotice) && (
                <div
                  role="alert"
                  className={`flex items-start gap-2.5 rounded-2xl border px-4 py-3 text-xs sm:text-sm ${
                    submitState.type === 'success'
                      ? 'border-brand-primary/30 bg-brand-sage/60 text-brand-forest'
                      : 'border-amber-300 bg-brand-yellow/60 text-brand-forest'
                  }`}
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{submitState.message || sessionNotice}</span>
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
                Login
              </Button>
            </form>

            <p className="mt-6 text-center text-sm text-brand-muted">
              Don&apos;t have an account?{' '}
              <Link
                to={`/register?role=${accountType}`}
                className="font-bold text-brand-primary hover:text-brand-forest hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-secondary rounded"
              >
                Register
              </Link>
            </p>
          </div>

          {/* Right Side: Community Food-Sharing Image Panel */}
          <div className="relative flex flex-col justify-between bg-brand-forest p-6 text-white sm:p-10 lg:col-span-6 lg:p-12">
            <div className="relative z-10 space-y-3">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/12 px-3 py-1 text-xs font-semibold text-brand-yellow ring-1 ring-white/20">
                <Heart className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Rescue Food. Share Hope. Build a Better Circle.</span>
              </span>
              <h2 className="font-display-hand text-2xl font-bold leading-snug sm:text-3xl">
                Every shared meal brings neighbors closer together.
              </h2>
            </div>

            <div className="relative z-10 my-6 lg:my-8">
              <div className="overflow-hidden rounded-2xl bg-brand-cream p-2 shadow-lg ring-1 ring-white/20">
                <img
                  src={ctaCommunityImg}
                  alt="Volunteers packing kraft meal containers and fresh apples into an insulated rescue crate"
                  className="aspect-4/3 w-full rounded-xl object-cover"
                />
              </div>
            </div>

            <div className="relative z-10 rounded-2xl border border-white/15 bg-white/10 px-4 py-3 text-xs leading-5 text-brand-sage sm:text-sm">
              Sign in as a <strong className="text-white">Food Donor</strong> to publish surplus food or as a{' '}
              <strong className="text-white">Food Receiver</strong> to discover nearby donations.
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
