import { Card } from '../common'

/**
 * Reusable metric summary card for FoodCircle Admin dashboard views.
 */
export default function AdminSummaryCard({
  icon: Icon,
  label,
  value,
  note = 'Demo',
  tint = 'bg-white border-brand-border',
}) {
  return (
    <Card
      hoverable
      padding="none"
      className={`p-5 sm:p-6 ${tint}`}
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-brand-muted">
          {Icon && <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />}
          <span className="text-sm font-medium text-brand-text">{label}</span>
        </div>
        <span className="text-[11px] font-medium text-brand-muted">
          {note}
        </span>
      </div>

      <p className="mt-3 text-2xl font-bold tracking-tight text-brand-forest tabular-nums sm:text-3xl">
        {value}
      </p>
    </Card>
  )
}
