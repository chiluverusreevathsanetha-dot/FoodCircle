import { Loader2 } from 'lucide-react'

const SIZE_CLASSES = {
  sm: 'h-4 w-4',
  md: 'h-7 w-7',
  lg: 'h-10 w-10',
}

/**
 * Reusable loading indicator with optional visible label and full-screen overlay.
 */
export default function LoadingSpinner({
  size = 'md',
  label = 'Loading...',
  showLabel = false,
  fullScreen = false,
  className = '',
}) {
  const spinner = (
    <div
      role="status"
      aria-live="polite"
      className={`inline-flex flex-col items-center justify-center gap-2.5 ${className}`.trim()}
    >
      <Loader2
        className={`animate-spin text-brand-primary ${
          SIZE_CLASSES[size] || SIZE_CLASSES.md
        }`}
        aria-hidden="true"
      />
      {showLabel ? (
        <span className="text-sm font-medium text-brand-muted">{label}</span>
      ) : (
        <span className="sr-only">{label}</span>
      )}
    </div>
  )

  if (fullScreen) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-white/80 backdrop-blur-xs">
        {spinner}
      </div>
    )
  }

  return spinner
}
