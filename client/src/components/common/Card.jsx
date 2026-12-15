const PADDING_CLASSES = {
  none: 'p-0',
  sm: 'p-4',
  md: 'p-5 sm:p-6',
  lg: 'p-6 sm:p-8',
}

/**
 * Reusable surface container with optional header, action slot, and footer.
 */
export default function Card({
  title,
  subtitle,
  headerAction = null,
  footer = null,
  padding = 'md',
  hoverable = false,
  subtle = false,
  className = '',
  children,
  ...props
}) {
  const hasHeader = title || subtitle || headerAction

  return (
    <div
      className={`min-w-0 rounded-2xl border border-brand-border ${
        subtle ? 'bg-brand-cream' : 'bg-white'
      } shadow-xs ${
        hoverable
          ? 'transition-[border-color,box-shadow] duration-200 hover:border-brand-primary/35 hover:shadow-md'
          : ''
      } ${className}`.trim()}
      {...props}
    >
      {hasHeader && (
        <div className="flex flex-col gap-2 border-b border-brand-border px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div className="min-w-0">
            {title && (
              <h3 className="text-base font-semibold text-brand-text truncate">
                {title}
              </h3>
            )}
            {subtitle && (
              <p className="mt-0.5 text-sm text-brand-muted">{subtitle}</p>
            )}
          </div>
          {headerAction && <div className="min-w-0 shrink-0 max-w-full">{headerAction}</div>}
        </div>
      )}

      <div className={PADDING_CLASSES[padding] || PADDING_CLASSES.md}>
        {children}
      </div>

      {footer && (
        <div className="border-t border-brand-border bg-brand-surface/60 px-5 py-3.5 rounded-b-2xl sm:px-6">
          {footer}
        </div>
      )}
    </div>
  )
}
