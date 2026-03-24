import type { ReactNode, SelectHTMLAttributes } from 'react'

interface SelectFieldProps
  extends Omit<SelectHTMLAttributes<HTMLSelectElement>, 'size'> {
  label: ReactNode
  hint?: ReactNode
  error?: ReactNode
  shellClassName?: string
}

function joinClassNames(parts: Array<string | false | null | undefined>) {
  return parts.filter(Boolean).join(' ')
}

export function SelectField({
  label,
  hint,
  error,
  className,
  shellClassName,
  id,
  children,
  ...props
}: SelectFieldProps) {
  const note = error ?? hint

  return (
    <div className={joinClassNames(['field-shell', shellClassName])}>
      <label className="field-label" htmlFor={id}>
        {label}
      </label>
      <select
        id={id}
        className={joinClassNames(['select-field', className])}
        {...props}
      >
        {children}
      </select>
      {note ? (
        <span className={error ? 'field-note field-note-error' : 'field-note'}>
          {note}
        </span>
      ) : null}
    </div>
  )
}
