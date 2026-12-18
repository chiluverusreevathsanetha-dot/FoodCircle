import { useState } from 'react'

/**
 * Pure SVG interactive donut chart displaying live donation status breakdown.
 */
export default function AnalyticsDonutChart({ slices = [], centerCaption = 'Total Donations' }) {
  const [activeId, setActiveId] = useState(null)

  const total = slices.reduce((sum, item) => sum + Number(item.count || 0), 0)
  if (!slices.length || total === 0) {
    return (
      <div className="flex h-48 items-center justify-center rounded-2xl border border-dashed border-brand-border bg-brand-cream/40 px-4 text-center text-xs text-brand-muted sm:text-sm">
        No donation status records available yet.
      </div>
    )
  }

  const size = 210
  const strokeWidth = 30
  const center = size / 2
  const radius = center - strokeWidth / 2 - 4
  const circumference = 2 * Math.PI * radius

  const segments = slices
    .filter((item) => Number(item.count || 0) > 0)
    .reduce((acc, item) => {
      const prevUsed =
        acc.length > 0
          ? acc[acc.length - 1].cumulativeFraction
          : 0
      const count = Number(item.count || 0)
      const fraction = count / total
      const dashLength = fraction * circumference
      const gapLength = circumference - dashLength
      const rotationDeg = prevUsed * 360 - 90

      acc.push({
        ...item,
        count,
        fraction,
        pct: Math.round(fraction * 100),
        dashArray: `${dashLength} ${gapLength}`,
        rotationDeg,
        cumulativeFraction: prevUsed + fraction,
      })
      return acc
    }, [])

  const activeSlice = segments.find((s) => s.id === activeId) || null

  return (
    <div className="flex flex-col items-center gap-6 sm:flex-row sm:items-center sm:justify-between">
      {/* SVG Donut */}
      <div className="relative shrink-0">
        <svg
          width={size}
          height={size}
          viewBox={`0 0 ${size} ${size}`}
          role="img"
          aria-label="Donation status distribution donut chart"
        >
          {segments.map((seg) => {
            const isHighlighted = !activeId || activeId === seg.id
            return (
              <circle
                key={seg.id}
                cx={center}
                cy={center}
                r={radius}
                fill="transparent"
                stroke={seg.color}
                strokeWidth={activeId === seg.id ? strokeWidth + 4 : strokeWidth}
                strokeDasharray={seg.dashArray}
                transform={`rotate(${seg.rotationDeg} ${center} ${center})`}
                opacity={isHighlighted ? 1 : 0.35}
                className="cursor-pointer transition-[opacity,stroke-width] duration-200"
                onMouseEnter={() => setActiveId(seg.id)}
                onMouseLeave={() => setActiveId(null)}
                onClick={() =>
                  setActiveId((prev) => (prev === seg.id ? null : seg.id))
                }
              />
            )
          })}
        </svg>

        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="text-2xl font-bold text-brand-forest tabular-nums">
            {activeSlice ? activeSlice.count : total}
          </span>
          <span className="max-w-[96px] text-[11px] font-semibold leading-tight text-brand-muted">
            {activeSlice ? `${activeSlice.label} (${activeSlice.pct}%)` : centerCaption}
          </span>
        </div>
      </div>

      {/* Interactive Legend */}
      <div className="w-full flex-1 space-y-2">
        {segments.map((seg) => {
          const isSelected = activeId === seg.id
          return (
            <button
              key={seg.id}
              type="button"
              onMouseEnter={() => setActiveId(seg.id)}
              onMouseLeave={() => setActiveId(null)}
              onClick={() =>
                setActiveId((prev) => (prev === seg.id ? null : seg.id))
              }
              className={`flex w-full items-center justify-between gap-3 rounded-xl border px-3 py-2 text-left text-xs transition-colors cursor-pointer sm:text-sm ${
                isSelected
                  ? 'border-brand-primary bg-brand-sage/55'
                  : 'border-brand-border bg-brand-cream/40 hover:bg-brand-cream'
              }`}
            >
              <span className="flex items-center gap-2 font-medium text-brand-text">
                <span
                  className={`h-3 w-3 shrink-0 rounded-full ${seg.badgeClass}`}
                  aria-hidden="true"
                />
                <span>{seg.label}</span>
              </span>
              <span className="font-bold text-brand-forest">
                {seg.count}{' '}
                <span className="font-normal text-brand-muted">({seg.pct}%)</span>
              </span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
