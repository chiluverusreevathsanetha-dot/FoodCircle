const VARIANT_CLASSES = {
  primary: 'bg-brand-light text-brand-primary ring-brand-secondary/30',
  success: 'bg-green-100 text-green-800 ring-green-600/20',
  warning: 'bg-amber-50 text-amber-800 ring-brand-accent/30',
  danger: 'bg-red-50 text-red-700 ring-red-600/20',
  info: 'bg-sky-50 text-sky-700 ring-sky-600/20',
  neutral: 'bg-brand-surface text-brand-text ring-brand-border',
}

const DOT_CLASSES = {
  primary: 'bg-brand-primary',
  success: 'bg-brand-secondary',
  warning: 'bg-brand-accent',
  danger: 'bg-red-500',
  info: 'bg-sky-500',
  neutral: 'bg-gray-500',
}

const SIZE_CLASSES = {
  sm: 'px-2 py-0.5 text-xs gap-1',
  md: 'px-2.5 py-1 text-xs gap-1.5',
}

/**
 * Reusable status and category badge with semantic ShareBite colors.
 */
export default function Badge({
  variant = 'primary',
  size = 'md',
  dot = false,
  icon = null,
  className = '',
  children,
  ...props
}) {
  return (
    <span
      className={`inline-flex items-center font-medium rounded-full ring-1 ring-inset ${
        VARIANT_CLASSES[variant] || VARIANT_CLASSES.primary
      } ${SIZE_CLASSES[size] || SIZE_CLASSES.md} ${className}`.trim()}
      {...props}
    >
      {dot && (
        <span
          className={`h-1.5 w-1.5 rounded-full shrink-0 ${
            DOT_CLASSES[variant] || DOT_CLASSES.primary
          }`}
          aria-hidden="true"
        />
      )}
      {icon && <span className="shrink-0 inline-flex">{icon}</span>}
      <span>{children}</span>
    </span>
  )
}
