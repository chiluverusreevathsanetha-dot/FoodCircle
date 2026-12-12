import { ArrowLeft } from 'lucide-react'

/**
 * Consistent responsive page header with optional eyebrow, back trigger, and actions.
 */
export default function PageHeading({
  title,
  subtitle,
  eyebrow,
  onBack,
  backLabel = 'Back',
  actions = null,
  className = '',
}) {
  return (
    <header className={`space-y-2 ${className}`.trim()}>
      {onBack && (
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-brand-primary hover:text-brand-primary-hover transition-colors cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>{backLabel}</span>
        </button>
      )}

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          {eyebrow && (
            <p className="text-xs font-semibold uppercase tracking-wider text-brand-primary">
              {eyebrow}
            </p>
          )}
          <h1 className="mt-0.5 text-2xl font-bold tracking-tight text-brand-text sm:text-3xl">
            {title}
          </h1>
          {subtitle && (
            <p className="mt-1 text-sm text-brand-muted sm:text-base">
              {subtitle}
            </p>
          )}
        </div>

        {actions && (
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            {actions}
          </div>
        )}
      </div>
    </header>
  )
}
