import type { ReactNode } from 'react'

interface InteractionViewportProps {
  mode: 'map' | 'globe'
  disabled?: boolean
  hasSelection: boolean
  actionTitle: string
  actionBody: string
  isSubmittingGuess: boolean
  onConfirmGuess: () => void
  onResetGuess: () => void
  children: ReactNode
}

export function InteractionViewport({
  mode,
  disabled,
  hasSelection,
  actionTitle,
  actionBody,
  isSubmittingGuess,
  onConfirmGuess,
  onResetGuess,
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
      <section className="viewport-action-shell" aria-label="Guess actions">
        <div className="viewport-action-copy" aria-live="polite">
          <p className="viewport-action-kicker">{actionTitle}</p>
          <p className="viewport-action-text">{actionBody}</p>
        </div>
        {disabled ? (
          <button type="button" className="cta-button" disabled>
            Guess locked
          </button>
        ) : (
          <div className="viewport-action-buttons">
            <button
              type="button"
              className="cta-button cta-button-secondary"
              onClick={onResetGuess}
              disabled={!hasSelection || isSubmittingGuess}
            >
              Clear pin
            </button>
            <button
              type="button"
              className="cta-button"
              onClick={onConfirmGuess}
              disabled={!hasSelection || isSubmittingGuess}
            >
              {isSubmittingGuess ? 'Locking...' : 'Lock my guess'}
            </button>
          </div>
        )}
      </section>
    </section>
  )
}
