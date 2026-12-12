/**
 * Shared label, hint, and error wrapper for form controls.
 */
export default function FormField({
  id,
  label,
  required = false,
  hint,
  error,
  containerClassName = '',
  children,
}) {
  return (
    <div className={`w-full space-y-1.5 ${containerClassName}`.trim()}>
      {label && (
        <label
          htmlFor={id}
          className="block text-sm font-medium text-brand-text"
        >
          {label}
          {required && (
            <span className="ml-1 text-red-600" aria-hidden="true">
              *
            </span>
          )}
        </label>
      )}
      {children}
      {error ? (
        <p id={`${id}-error`} className="text-xs font-medium text-red-600" role="alert">
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className="text-xs text-brand-muted">
          {hint}
        </p>
      ) : null}
    </div>
  )
}
