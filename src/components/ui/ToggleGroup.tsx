import type { ReactNode } from 'react'

interface ToggleOption<T extends string> {
  value: T
  label: ReactNode
  disabled?: boolean
  onPointerEnter?: () => void
  onFocus?: () => void
}

interface ToggleGroupProps<T extends string> {
  label: string
  value: T
  options: ToggleOption<T>[]
  size?: 'sm' | 'md'
  className?: string
  onChange: (value: T) => void
}

function joinClassNames(parts: Array<string | false | null | undefined>) {
  return parts.filter(Boolean).join(' ')
}

export function ToggleGroup<T extends string>({
  label,
  value,
  options,
  size = 'md',
  className,
  onChange,
}: ToggleGroupProps<T>) {
  return (
    <div
      className={joinClassNames([
        'toggle-group',
        size === 'sm' ? 'toggle-group-sm' : null,
        className,
      ])}
      role="group"
      aria-label={label}
    >
      {options.map((option) => {
        const isActive = option.value === value

        return (
          <button
            key={option.value}
            type="button"
            className={joinClassNames([
              'toggle-option',
              isActive ? 'is-active' : null,
            ])}
            aria-pressed={isActive}
            disabled={option.disabled}
            onClick={() => onChange(option.value)}
            onPointerEnter={option.onPointerEnter}
            onFocus={option.onFocus}
          >
            {option.label}
          </button>
        )
      })}
    </div>
  )
}
