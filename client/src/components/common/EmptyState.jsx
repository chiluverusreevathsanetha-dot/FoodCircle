import { PackageOpen } from 'lucide-react'

/**
 * Reusable empty state placeholder for lists, queues, and search results.
 */
export default function EmptyState({
  icon = <PackageOpen className="h-7 w-7 text-brand-primary" aria-hidden="true" />,
  title = 'Nothing here yet',
  description = '',
  action = null,
  className = '',
}) {
  return (
    <div
      className={`flex flex-col items-center justify-center rounded-2xl border border-dashed border-brand-border bg-brand-surface/70 px-6 py-10 text-center sm:px-10 sm:py-12 ${className}`.trim()}
    >
      <div className="flex h-14 w-14 items-center justify-center rounded-full bg-brand-light ring-1 ring-brand-secondary/30">
        {icon}
      </div>
      <h3 className="mt-4 text-base font-semibold text-brand-text sm:text-lg">
        {title}
      </h3>
      {description && (
        <p className="mt-1.5 max-w-md text-sm text-brand-muted">
          {description}
        </p>
      )}
      {action && <div className="mt-5 flex flex-wrap justify-center gap-3">{action}</div>}
    </div>
  )
}
