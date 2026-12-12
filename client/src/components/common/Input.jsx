import { useId } from 'react'
import FormField from './FormField.jsx'
import { getControlClasses } from './fieldStyles.js'

/**
 * Reusable text/number/date input with label, icons, hint, and error state.
 */
export default function Input({
  id,
  label,
  error,
  hint,
  required = false,
  leftIcon = null,
  rightIcon = null,
  containerClassName = '',
  className = '',
  ...props
}) {
  const generatedId = useId()
  const inputId = id || generatedId
  const describedBy = error
    ? `${inputId}-error`
    : hint
      ? `${inputId}-hint`
      : undefined

  return (
    <FormField
      id={inputId}
      label={label}
      required={required}
      hint={hint}
      error={error}
      containerClassName={containerClassName}
    >
      <div className="relative">
        {leftIcon && (
          <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-brand-muted">
            {leftIcon}
          </span>
        )}
        <input
          id={inputId}
          required={required}
          aria-invalid={Boolean(error)}
          aria-describedby={describedBy}
          className={getControlClasses(
            Boolean(error),
            `${leftIcon ? 'pl-10' : ''} ${rightIcon ? 'pr-10' : ''} ${className}`.trim(),
          )}
          {...props}
        />
        {rightIcon && (
          <span className="absolute inset-y-0 right-3 flex items-center text-brand-muted">
            {rightIcon}
          </span>
        )}
      </div>
    </FormField>
  )
}
