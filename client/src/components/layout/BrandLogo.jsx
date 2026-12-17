/**
 * Circular FoodCircle emblem (connected plate ring + leaf) and two-tone wordmark
 * supporting light and forest-green dark surfaces.
 */
function FoodCircleMark({ className = 'h-5 w-5', isDark = false }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      {/* Connected sharing circle / plate rim */}
      <path
        d="M19.5 12a7.5 7.5 0 1 1-4.1-6.68"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
      {/* Inner plate ring representing food sharing */}
      <circle
        cx="12"
        cy="12.5"
        r="3.25"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeOpacity={isDark ? '0.85' : '0.9'}
      />
      {/* Subtle sprouting leaf integrated at top-right arc */}
      <path
        d="M14.2 8.2C14.6 4.9 17 3.2 20.4 3.2C20.2 6.5 18 8.6 14.2 8.2Z"
        fill="currentColor"
        fillOpacity={isDark ? '0.28' : '0.24'}
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export default function BrandLogo({
  compact = false,
  showTagline = false,
  brandLabel = '',
  theme = 'light',
  href = '/',
  onClick,
  className = '',
}) {
  const isDark = theme === 'dark'

  const content = (
    <span className={`inline-flex items-center gap-2.5 ${className}`.trim()}>
      <span
        className={`relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full shadow-xs ${
          isDark
            ? 'bg-brand-sage text-brand-forest'
            : 'bg-brand-primary text-white'
        }`}
      >
        <FoodCircleMark className="h-5 w-5" isDark={isDark} />
      </span>
      {!compact && (
        <span className="flex flex-col text-left leading-tight">
          <span
            className={`text-xl font-bold tracking-tight ${
              isDark ? 'text-white' : 'text-brand-forest'
            }`}
          >
            Food
            <span className={isDark ? 'text-brand-sage' : 'text-brand-primary'}>
              Circle
            </span>
            {brandLabel && (
              <span
                className={`ml-1.5 rounded-md px-1.5 py-0.5 align-middle text-[10px] font-semibold ${
                  isDark
                    ? 'bg-brand-sage text-brand-forest'
                    : 'bg-brand-sage text-brand-forest'
                }`}
              >
                {brandLabel}
              </span>
            )}
          </span>
          {showTagline && (
            <span
              className={`text-[11px] font-medium ${
                isDark ? 'text-brand-sage/85' : 'text-brand-muted'
              }`}
            >
              Rescue Food. Share Hope. Build a Better Circle.
            </span>
          )}
        </span>
      )}
    </span>
  )

  const linkClasses = `inline-flex items-center rounded-xl focus:outline-none focus-visible:ring-2 ${
    isDark ? 'focus-visible:ring-brand-yellow' : 'focus-visible:ring-brand-secondary'
  }`

  if (onClick) {
    return (
      <a
        href={href}
        onClick={(event) => {
          event.preventDefault()
          onClick(href)
        }}
        className={linkClasses}
      >
        {content}
      </a>
    )
  }

  return (
    <a href={href} className={linkClasses}>
      {content}
    </a>
  )
}
