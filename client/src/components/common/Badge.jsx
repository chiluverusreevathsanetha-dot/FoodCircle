const VARIANT_CLASSES = {
  primary: 'bg-brand-sage text-brand-forest ring-brand-primary/20',
  success: 'bg-[#dcfce7] text-brand-forest ring-brand-secondary/35',
  warning: 'bg-brand-yellow text-brand-forest ring-brand-forest/15',
  danger: 'bg-red-50 text-red-700 ring-red-600/20',
  info: 'bg-brand-cream text-brand-forest ring-brand-border',
  neutral: 'bg-brand-cream text-brand-text ring-brand-border',
}

const DOT_CLASSES = {
  primary: 'bg-brand-primary',
  success: 'bg-brand-secondary',
  warning: 'bg-brand-forest',
  danger: 'bg-red-500',
  info: 'bg-brand-primary',
  neutral: 'bg-brand-muted',
}

const SIZE_CLASSES = {
  sm: 'px-2.5 py-0.5 text-xs gap-1',
  md: 'px-3 py-1 text-xs gap-1.5',
}

/**
 * Reusable status and category badge in FoodCircle's green, cream, and sage palette.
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
      className={`inline-flex items-center font-semibold rounded-full ring-1 ring-inset ${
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
