import { useState } from 'react'

/**
 * Pure SVG interactive line chart showing 6-month sample donation trends.
 */
export default function AnalyticsLineChart({ data = [] }) {
  const [activeIndex, setActiveIndex] = useState(
    data.length > 0 ? data.length - 1 : 0,
  )

  if (!data || data.length === 0) return null

  const width = 560
  const height = 240
  const paddingLeft = 42
  const paddingRight = 24
  const paddingTop = 24
  const paddingBottom = 38

  const innerWidth = width - paddingLeft - paddingRight
  const innerHeight = height - paddingTop - paddingBottom

  const maxDonations = Math.max(...data.map((d) => d.donations), 24)
  const yCeiling = Math.ceil(maxDonations / 5) * 5

  const points = data.map((item, idx) => {
    const x =
      data.length === 1
        ? paddingLeft + innerWidth / 2
        : paddingLeft + (idx / (data.length - 1)) * innerWidth
    const y =
      paddingTop + innerHeight - (item.donations / yCeiling) * innerHeight
    return { ...item, x, y }
  })

  const linePath = points
    .map((pt, idx) => `${idx === 0 ? 'M' : 'L'} ${pt.x} ${pt.y}`)
    .join(' ')

  const areaPath = `${linePath} L ${points[points.length - 1].x} ${
    paddingTop + innerHeight
  } L ${points[0].x} ${paddingTop + innerHeight} Z`

  const yTicks = [0, 0.25, 0.5, 0.75, 1].map((ratio) => ({
    value: Math.round(yCeiling * ratio),
    y: paddingTop + innerHeight - ratio * innerHeight,
  }))

  const activePoint = points[Math.min(activeIndex, points.length - 1)]

  return (
    <div className="min-w-0 space-y-4">
      {/* Interactive Metric Pill */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-brand-border bg-brand-cream/65 px-4 py-2.5 text-xs sm:text-sm">
        <span className="font-semibold text-brand-forest">
          Selected Month ({activePoint.month} · Sample):{' '}
          <strong>{activePoint.donations} donations</strong>
        </span>
        <span className="font-medium text-brand-muted">
          Estimated Weight: <strong className="text-brand-text">{activePoint.weightKg} kg</strong>
        </span>
      </div>

      {/* Responsive SVG Chart */}
      <div className="w-full overflow-x-auto">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          role="img"
          aria-label="Sample 6-month food donation trend line chart"
          className="h-auto w-full min-w-[340px]"
        >
          <defs>
            <linearGradient id="foodcircleLineFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#22C55E" stopOpacity="0.28" />
              <stop offset="100%" stopColor="#E8F5D9" stopOpacity="0.02" />
            </linearGradient>
          </defs>

          {/* Horizontal Gridlines & Y-Axis Labels */}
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

          {/* Shaded Area */}
          <path d={areaPath} fill="url(#foodcircleLineFill)" />

          {/* Main Trend Line */}
          <path
            d={linePath}
            fill="none"
            stroke="#15803D"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Interactive Data Points & X-Axis Labels */}
          {points.map((pt, idx) => {
            const isSelected = idx === activeIndex
            return (
              <g key={pt.month}>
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
                <text
                  x={pt.x}
                  y={height - 12}
                  textAnchor="middle"
                  className={`text-[12px] ${
                    isSelected
                      ? 'fill-[#14532D] font-bold'
                      : 'fill-[#6B7280] font-medium'
                  }`}
                >
                  {pt.month}
                </text>
              </g>
            )
          })}
        </svg>
      </div>
    </div>
  )
}
