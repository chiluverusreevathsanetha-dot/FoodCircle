/**
 * Shared Tailwind class generator for form controls (Input, Select, Textarea).
 */
export function getControlClasses(hasError, extraClasses = '') {
  const base =
    'w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-brand-text placeholder:text-gray-400 transition-colors focus:outline-none focus:ring-2 disabled:cursor-not-allowed disabled:bg-brand-surface disabled:text-gray-500'
  const state = hasError
    ? 'border-red-500 focus:border-red-500 focus:ring-red-200'
    : 'border-brand-border hover:border-gray-300 focus:border-brand-primary focus:ring-brand-secondary/25'

  return `${base} ${state} ${extraClasses}`.trim()
}
