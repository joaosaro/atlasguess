import type { ReactNode } from 'react'

interface InteractionViewportProps {
  mode: 'map' | 'globe'
  disabled?: boolean
  hasSelection: boolean
  children: ReactNode
}

export function InteractionViewport({
  mode,
  disabled,
  hasSelection,
  children,
}: InteractionViewportProps) {
  const surfaceLabel = mode === 'globe' ? 'Orbital globe' : 'Planisphere'
  const statusLabel = disabled
    ? 'Round sealed'
    : hasSelection
      ? mode === 'globe'
        ? 'Pin on globe'
        : 'Pin on chart'
      : mode === 'globe'
        ? 'Place pin on globe'
        : 'Place pin on chart'

  return (
    <section
      className={`interaction-area ${mode}-live ${disabled ? '' : 'is-aiming'}`}
      aria-label={mode === 'globe' ? '3D globe area' : '2D map area'}
    >
      <div className="interaction-overlay-left">
        <span className="placeholder-chip">{surfaceLabel}</span>
      </div>
      <p className="interaction-overlay-right">{statusLabel}</p>
      {children}
    </section>
  )
}
