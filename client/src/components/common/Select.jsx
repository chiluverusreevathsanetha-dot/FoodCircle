import { useId } from 'react'
import { ChevronDown } from 'lucide-react'
import FormField from './FormField.jsx'
import { getControlClasses } from './fieldStyles.js'

/**
 * Reusable select dropdown supporting option arrays or custom <option> children.
 */
export default function Select({
  id,
  label,
  error,
  hint,
  required = false,
  options = [],
  placeholder,
  containerClassName = '',
  className = '',
  children,
  ...props
}) {
  const generatedId = useId()
  const selectId = id || generatedId
  const describedBy = error
    ? `${selectId}-error`
    : hint
      ? `${selectId}-hint`
      : undefined

  return (
    <FormField
      id={selectId}
      label={label}
      required={required}
      hint={hint}
      error={error}
      containerClassName={containerClassName}
    >
      <div className="relative">
        <select
          id={selectId}
          required={required}
          aria-invalid={Boolean(error)}
          aria-describedby={describedBy}
          className={getControlClasses(
            Boolean(error),
            `appearance-none pr-10 ${className}`.trim(),
          )}
          {...props}
        >
          {placeholder && (
            <option value="" disabled>
              {placeholder}
            </option>
          )}
          {options.map((opt) => {
            const optionObj =
              typeof opt === 'string' ? { value: opt, label: opt } : opt
            return (
              <option
                key={optionObj.value}
                value={optionObj.value}
                disabled={optionObj.disabled}
              >
                {optionObj.label}
              </option>
            )
          })}
          {children}
        </select>
        <ChevronDown
          className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-muted"
          aria-hidden="true"
        />
      </div>
    </FormField>
  )
}
