import { useState } from 'react'

/**
 * Pure SVG interactive line chart displaying real database donation & handover trends.
 */
export default function AnalyticsLineChart({ data = [] }) {
  const [activeIndex, setActiveIndex] = useState(
    data.length > 0 ? data.length - 1 : 0,
  )

  if (!data || data.length === 0) {
    return (
      <div className="flex h-48 items-center justify-center rounded-2xl border border-dashed border-brand-border bg-brand-cream/40 px-4 text-center text-xs text-brand-muted sm:text-sm">
        No donation activity recorded in the selected date window yet.
      </div>
    )
  }

  const width = 560
  const height = 240
  const paddingLeft = 42
  const paddingRight = 24
  const paddingTop = 24
  const paddingBottom = 38

  const innerWidth = width - paddingLeft - paddingRight
  const innerHeight = height - paddingTop - paddingBottom

  const safeMax = Math.max(
    ...data.map((d) =>
      Math.max(Number(d.donationsCreated || 0), Number(d.completedHandovers || 0)),
    ),
    4,
  )
  const yCeiling = Math.ceil(safeMax / 4) * 4

  const points = data.map((item, idx) => {
    const count = Number(item.donationsCreated || 0)
    const handovers = Number(item.completedHandovers || 0)
    const x =
      data.length === 1
        ? paddingLeft + innerWidth / 2
        : paddingLeft + (idx / (data.length - 1)) * innerWidth
    const y = paddingTop + innerHeight - (count / yCeiling) * innerHeight
    const handoverY =
      paddingTop + innerHeight - (handovers / yCeiling) * innerHeight
    return {
      ...item,
      donationsCreated: count,
      completedHandovers: handovers,
      totalDonatedQuantity: Number(item.totalDonatedQuantity || 0),
      x,
      y,
      handoverY,
    }
  })

  const linePath = points
    .map((pt, idx) => `${idx === 0 ? 'M' : 'L'} ${pt.x} ${pt.y}`)
    .join(' ')

  const handoverLinePath = points
    .map((pt, idx) => `${idx === 0 ? 'M' : 'L'} ${pt.x} ${pt.handoverY}`)
    .join(' ')

  const areaPath = `${linePath} L ${points[points.length - 1].x} ${
    paddingTop + innerHeight
  } L ${points[0].x} ${paddingTop + innerHeight} Z`

  const yTicks = [0, 0.25, 0.5, 0.75, 1].map((ratio) => ({
    value: Math.round(yCeiling * ratio),
    y: paddingTop + innerHeight - ratio * innerHeight,
  }))

  const safeIndex = Math.min(activeIndex, points.length - 1)
  const activePoint = points[safeIndex]

  return (
    <div className="min-w-0 space-y-4">
      {/* Interactive Metric Pill */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-brand-border bg-brand-cream/65 px-4 py-2.5 text-xs sm:text-sm">
        <span className="font-semibold text-brand-forest">
          {activePoint.period}:{' '}
          <strong>{activePoint.donationsCreated} donations</strong> ·{' '}
          <strong>{activePoint.completedHandovers} handovers</strong>
        </span>
        <span className="font-medium text-brand-muted">
          Total Declared Units:{' '}
          <strong className="text-brand-text tabular-nums">
            {activePoint.totalDonatedQuantity}
          </strong>
        </span>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap items-center gap-4 text-xs text-brand-muted">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-brand-primary" aria-hidden="true" />
          Donations Created
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-amber-500" aria-hidden="true" />
          Verified Handovers
        </span>
      </div>

      {/* Responsive SVG Chart */}
      <div className="w-full overflow-x-auto">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          role="img"
          aria-label="Food donation and handover trend line chart"
          className="h-auto w-full min-w-[340px]"
        >
          <defs>
            <linearGradient id="foodcircleLineFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#22C55E" stopOpacity="0.24" />
              <stop offset="100%" stopColor="#E8F5D9" stopOpacity="0.02" />
            </linearGradient>
          </defs>

          {yTicks.map((tick) => (
            <g key={tick.value}>
              <line
                x1={paddingLeft}
                y1={tick.y}
                x2={width - paddingRight}
                y2={tick.y}
                stroke="#E5E7EB"
                strokeDasharray="4 4"
              />
              <text
                x={paddingLeft - 10}
                y={tick.y + 4}
                textAnchor="end"
                className="fill-[#6B7280] text-[11px] font-medium"
              >
                {tick.value}
              </text>
            </g>
          ))}

          <path d={areaPath} fill="url(#foodcircleLineFill)" />

          <path
            d={linePath}
            fill="none"
            stroke="#15803D"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          <path
            d={handoverLinePath}
            fill="none"
            stroke="#D97706"
            strokeWidth="2.2"
            strokeDasharray="5 4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {points.map((pt, idx) => {
            const isSelected = idx === safeIndex
            const showLabel =
              points.length <= 8 ||
              idx === 0 ||
              idx === points.length - 1 ||
              idx % Math.ceil(points.length / 6) === 0
            return (
              <g key={pt.period}>
                <circle
                  cx={pt.x}
                  cy={pt.handoverY}
                  r={isSelected ? 5 : 3.5}
                  fill="#F59E0B"
                  stroke="#FFFFFF"
                  strokeWidth="1.5"
                />
                <circle
                  cx={pt.x}
                  cy={pt.y}
                  r={isSelected ? 7 : 5}
                  fill={isSelected ? '#14532D' : '#FFFFFF'}
                  stroke="#15803D"
                  strokeWidth="2.5"
                  className="cursor-pointer transition-colors"
                  onMouseEnter={() => setActiveIndex(idx)}
                  onClick={() => setActiveIndex(idx)}
                />
                {showLabel && (
                  <text
                    x={pt.x}
                    y={height - 12}
                    textAnchor="middle"
                    className={`text-[11px] ${
                      isSelected
                        ? 'fill-[#14532D] font-bold'
                        : 'fill-[#6B7280] font-medium'
                    }`}
                  >
                    {pt.period}
                  </text>
                )}
              </g>
            )
          })}
        </svg>
      </div>
    </div>
  )
}
