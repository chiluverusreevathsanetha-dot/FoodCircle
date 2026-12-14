import { Heart } from 'lucide-react'

/**
 * Shared ShareBite emblem (green heart icon) and wordmark across light and dark-green surfaces.
 */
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
        className={`relative flex h-9 w-9 shrink-0 items-center justify-center rounded-xl shadow-xs ${
          isDark
            ? 'bg-brand-sage text-brand-forest'
            : 'bg-brand-primary text-white'
        }`}
      >
        <Heart
          className={`h-5 w-5 ${isDark ? 'fill-brand-primary/20' : 'fill-white/25'}`}
          aria-hidden="true"
        />
      </span>
      {!compact && (
        <span className="flex flex-col text-left leading-tight">
          <span
            className={`text-xl font-extrabold tracking-tight ${
              isDark ? 'text-white' : 'text-brand-forest'
            }`}
          >
            Share
            <span className={isDark ? 'text-brand-sage' : 'text-brand-primary'}>
              Bite
            </span>
            {brandLabel && (
              <span
                className={`ml-1.5 rounded-md px-1.5 py-0.5 align-middle text-[10px] font-bold uppercase tracking-wider ${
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
              Connect. Share. Nourish.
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
