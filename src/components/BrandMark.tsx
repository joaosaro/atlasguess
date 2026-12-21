interface BrandMarkProps {
  className?: string
  /** Accessible name. Omit when a visible brand name sits next to the mark. */
  title?: string
}

/**
 * AtlasGuess symbol: drafting dividers that form an A, one leg landing on the point.
 * Drawn in `currentColor`; source and usage rules live in brand/logo/.
 */
export function BrandMark({ className, title }: BrandMarkProps) {
  return (
    <svg
      className={className}
      viewBox="8 2 82.5 95"
      role={title ? 'img' : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
      focusable="false"
    >
      <g
        fill="none"
        stroke="currentColor"
        strokeWidth="10"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M43 29 19 83M53 29 69 65M31 56Q48 66 63 54" />
      </g>
      <circle cx="48" cy="19" r="11" fill="currentColor" />
      <circle cx="77" cy="83" r="7.5" fill="currentColor" />
    </svg>
  )
}
