import { Loader2 } from 'lucide-react'

const VARIANT_CLASSES = {
  primary:
    'bg-brand-primary text-white hover:bg-brand-forest focus-visible:ring-brand-secondary shadow-sm',
  secondary:
    'bg-brand-sage text-brand-forest border border-brand-primary/20 hover:bg-[#d9efc2] focus-visible:ring-brand-secondary',
  accent:
    'bg-brand-yellow text-brand-forest border border-brand-forest/15 hover:bg-[#ffefad] focus-visible:ring-brand-secondary shadow-sm',
  outline:
    'bg-white text-brand-text border border-brand-forest/25 hover:bg-brand-cream hover:border-brand-primary focus-visible:ring-brand-secondary',
  ghost:
    'bg-transparent text-brand-text hover:bg-brand-sage/60 focus-visible:ring-brand-secondary',
  danger:
    'bg-red-600 text-white hover:bg-red-700 focus-visible:ring-red-400 shadow-xs',
}

const SIZE_CLASSES = {
  sm: 'h-9 px-4 text-xs gap-1.5 rounded-full',
  md: 'h-10 px-5 text-sm gap-2 rounded-full',
  lg: 'h-12 px-7 text-base gap-2.5 rounded-full',
}

/**
 * Reusable FoodCircle button with warm pill styling, variants, icons, and loading state.
 */
export default function Button({
  variant = 'primary',
  size = 'md',
  type = 'button',
  loading = false,
  isLoading = false,
  disabled = false,
  fullWidth = false,
  leftIcon = null,
  rightIcon = null,
  className = '',
  children,
  ...props
}) {
  const resolvedLoading = Boolean(loading || isLoading)
  const isDisabled = disabled || resolvedLoading

  return (
    <button
      type={type}
      disabled={isDisabled}
      className={`inline-flex items-center justify-center font-semibold transition-[background-color,border-color,color,box-shadow,transform] duration-150 active:scale-[0.98] cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 ${
        VARIANT_CLASSES[variant] || VARIANT_CLASSES.primary
      } ${SIZE_CLASSES[size] || SIZE_CLASSES.md} ${
        fullWidth ? 'w-full' : ''
      } ${className}`.trim()}
      {...props}
    >
      {resolvedLoading ? (
        <Loader2 className="h-4 w-4 animate-spin shrink-0" aria-hidden="true" />
      ) : (
        leftIcon && <span className="shrink-0 inline-flex">{leftIcon}</span>
      )}
      <span>{children}</span>
      {!resolvedLoading && rightIcon && (
        <span className="shrink-0 inline-flex">{rightIcon}</span>
      )}
    </button>
  )
}
