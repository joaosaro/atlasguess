import type { ElementType, HTMLAttributes, ReactNode } from 'react'

type CardVariant = 'default' | 'elevated' | 'inset'

interface CardProps extends HTMLAttributes<HTMLElement> {
  as?: ElementType
  variant?: CardVariant
  children: ReactNode
}

function joinClassNames(parts: Array<string | false | null | undefined>) {
  return parts.filter(Boolean).join(' ')
}

export function Card({
  as: Component = 'section',
  variant = 'default',
  className,
  children,
  ...props
}: CardProps) {
  return (
    <Component
      className={joinClassNames([
        'surface-card',
        variant === 'elevated'
          ? 'surface-card-elevated'
          : variant === 'inset'
            ? 'surface-card-inset'
            : null,
        className,
      ])}
      {...props}
    >
      {children}
    </Component>
  )
}
