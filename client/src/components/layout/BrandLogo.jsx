import { Heart } from 'lucide-react'

/**
 * Shared ShareBite emblem (green heart-leaf icon) and wordmark.
 */
export default function BrandLogo({
  compact = false,
  showTagline = false,
  href = '/',
  onClick,
  className = '',
}) {
  const content = (
    <span className={`inline-flex items-center gap-2.5 ${className}`.trim()}>
      <span className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-primary text-white shadow-xs">
        <Heart className="h-5 w-5 fill-white/25" aria-hidden="true" />
      </span>
      {!compact && (
        <span className="flex flex-col text-left leading-tight">
          <span className="text-xl font-extrabold tracking-tight text-brand-forest">
            Share<span className="text-brand-primary">Bite</span>
          </span>
          {showTagline && (
            <span className="text-[11px] font-medium text-brand-muted">
              Connect. Share. Nourish.
            </span>
          )}
        </span>
      )}
    </span>
  )

  if (onClick) {
    return (
      <a
        href={href}
        onClick={(event) => {
          event.preventDefault()
          onClick(href)
        }}
        className="inline-flex items-center focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-secondary rounded-xl"
      >
        {content}
      </a>
    )
  }

  return (
    <a
      href={href}
      className="inline-flex items-center focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-secondary rounded-xl"
    >
      {content}
    </a>
  )
}
