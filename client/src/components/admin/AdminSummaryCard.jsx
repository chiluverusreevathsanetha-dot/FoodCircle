import { Card } from '../common'

/**
 * Reusable metric summary card for ShareBite Admin dashboard views.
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
      className={`p-5 sm:p-6 ${tint} transition-transform duration-200 hover:-translate-y-0.5`}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white text-brand-forest shadow-xs ring-1 ring-brand-forest/10">
          {Icon && <Icon className="h-5 w-5" aria-hidden="true" />}
        </span>
        <span className="rounded-full bg-white/90 px-2.5 py-0.5 text-[11px] font-semibold text-brand-muted ring-1 ring-brand-border">
          {note}
        </span>
      </div>

      <p className="mt-4 text-2xl font-extrabold tracking-tight text-brand-forest sm:text-3xl">
        {value}
      </p>
      <p className="mt-1 text-sm font-semibold text-brand-text">{label}</p>
    </Card>
  )
}
