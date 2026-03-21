import type { ReactNode } from 'react'

interface InteractionViewportProps {
  mode: 'map' | 'globe'
  disabled?: boolean
  hasSelection: boolean
  actionTitle: string
  actionBody: string
  isSubmittingGuess: boolean
  ariaLabel?: string
  lockedLabel?: string
  submitLabel?: string
  submittingLabel?: string
  resetLabel?: string
  statusLabelOverride?: string
  surfaceLabelOverride?: string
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
  ariaLabel,
  lockedLabel = 'Guess locked',
  submitLabel = 'Lock my guess',
  submittingLabel = 'Locking...',
  resetLabel = 'Clear pin',
  statusLabelOverride,
  surfaceLabelOverride,
  onConfirmGuess,
  onResetGuess,
  children,
}: InteractionViewportProps) {
  const surfaceLabel = surfaceLabelOverride ?? (mode === 'globe' ? 'Orbital globe' : 'Planisphere')
  const statusLabel = statusLabelOverride ?? (disabled
    ? 'Round sealed'
    : hasSelection
      ? mode === 'globe'
        ? 'Pin on globe'
        : 'Pin on chart'
      : mode === 'globe'
        ? 'Place pin on globe'
        : 'Place pin on chart')

  return (
    <section
      className={`interaction-area ${mode}-live ${disabled ? '' : 'is-aiming'}`}
      aria-label={ariaLabel ?? (mode === 'globe' ? '3D globe area' : '2D map area')}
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
            {lockedLabel}
          </button>
        ) : (
          <div className="viewport-action-buttons">
            <button
              type="button"
              className="cta-button cta-button-secondary"
              onClick={onResetGuess}
              disabled={!hasSelection || isSubmittingGuess}
            >
              {resetLabel}
            </button>
            <button
              type="button"
              className="cta-button"
              onClick={onConfirmGuess}
              disabled={!hasSelection || isSubmittingGuess}
            >
              {isSubmittingGuess ? submittingLabel : submitLabel}
            </button>
          </div>
        )}
      </section>
    </section>
  )
}
