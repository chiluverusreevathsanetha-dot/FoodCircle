import { Loader2 } from 'lucide-react'

const VARIANT_CLASSES = {
  primary:
    'bg-brand-primary text-white hover:bg-brand-primary-hover focus-visible:ring-brand-secondary shadow-xs',
  secondary:
    'bg-brand-light text-brand-primary border border-brand-secondary/40 hover:bg-green-100 focus-visible:ring-brand-secondary',
  accent:
    'bg-brand-accent text-white hover:bg-brand-accent-hover focus-visible:ring-brand-accent shadow-xs',
  outline:
    'bg-white text-brand-text border border-brand-border hover:bg-brand-surface focus-visible:ring-brand-secondary',
  ghost:
    'bg-transparent text-brand-text hover:bg-brand-surface focus-visible:ring-brand-secondary',
  danger:
    'bg-red-600 text-white hover:bg-red-700 focus-visible:ring-red-400 shadow-xs',
}

const SIZE_CLASSES = {
  sm: 'h-9 px-3 text-xs gap-1.5 rounded-lg',
  md: 'h-10 px-4 text-sm gap-2 rounded-xl',
  lg: 'h-12 px-5 text-base gap-2.5 rounded-xl',
}

/**
 * Reusable ShareBite button with variant, size, icon, and loading states.
 */
export default function Button({
  variant = 'primary',
  size = 'md',
  type = 'button',
  loading = false,
  disabled = false,
  fullWidth = false,
  leftIcon = null,
  rightIcon = null,
  className = '',
  children,
  ...props
}) {
  const isDisabled = disabled || loading

  return (
    <button
      type={type}
      disabled={isDisabled}
      className={`inline-flex items-center justify-center font-medium transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 ${
        VARIANT_CLASSES[variant] || VARIANT_CLASSES.primary
      } ${SIZE_CLASSES[size] || SIZE_CLASSES.md} ${
        fullWidth ? 'w-full' : ''
      } ${className}`.trim()}
      {...props}
    >
      {loading ? (
        <Loader2 className="h-4 w-4 animate-spin shrink-0" aria-hidden="true" />
      ) : (
        leftIcon && <span className="shrink-0 inline-flex">{leftIcon}</span>
      )}
      <span>{children}</span>
      {!loading && rightIcon && (
        <span className="shrink-0 inline-flex">{rightIcon}</span>
      )}
    </button>
  )
}
