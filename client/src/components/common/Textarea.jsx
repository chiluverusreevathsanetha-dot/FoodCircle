import { useId } from 'react'
import FormField from './FormField.jsx'
import { getControlClasses } from './fieldStyles.js'

/**
 * Reusable multiline textarea input with consistent label, hint, and error styling.
 */
export default function Textarea({
  id,
  label,
  error,
  hint,
  required = false,
  rows = 4,
  containerClassName = '',
  className = '',
  ...props
}) {
  const generatedId = useId()
  const textareaId = id || generatedId
  const describedBy = error
    ? `${textareaId}-error`
    : hint
      ? `${textareaId}-hint`
      : undefined

  return (
    <FormField
      id={textareaId}
      label={label}
      required={required}
      hint={hint}
      error={error}
      containerClassName={containerClassName}
    >
      <textarea
        id={textareaId}
        rows={rows}
        required={required}
        aria-invalid={Boolean(error)}
        aria-describedby={describedBy}
        className={getControlClasses(
          Boolean(error),
          `resize-y min-h-[96px] ${className}`.trim(),
        )}
        {...props}
      />
    </FormField>
  )
}
