import type { GuessFeedback, MapPoint } from '../../types/game'

interface InfoPanelProps {
  dayKey: string
  feedback: GuessFeedback | null
  selectedPoint: MapPoint | null
  isGuessConfirmed: boolean
  isSubmittingGuess: boolean
  onConfirmGuess: () => void
  onResetGuess: () => void
  statusItems: string[]
}

export function InfoPanel({
  dayKey,
  feedback,
  selectedPoint,
  isGuessConfirmed,
  isSubmittingGuess,
  onConfirmGuess,
  onResetGuess,
  statusItems,
}: InfoPanelProps) {
  const feedbackText = feedback
    ? `${feedback.inside ? 'Correct' : 'Wrong'} · ${feedback.distanceKm.toFixed(1)} km · ${feedback.direction}`
    : 'No guess yet'
  const selectedPointText = selectedPoint
    ? `${selectedPoint.lat.toFixed(4)}, ${selectedPoint.lng.toFixed(4)}`
    : 'None'

  return (
    <aside className="info-panel" aria-live="polite">
      <section className="cta-wrap cta-wrap-top">
        <div className="cta-actions">
          <button
            type="button"
            className="cta-button"
            onClick={onConfirmGuess}
            disabled={!selectedPoint || isGuessConfirmed || isSubmittingGuess}
          >
            {isGuessConfirmed
              ? 'Guess confirmed'
              : isSubmittingGuess
                ? 'Confirming...'
                : 'Confirm guess'}
          </button>
          <button
            type="button"
            className="cta-button cta-button-secondary"
            onClick={onResetGuess}
            disabled={!selectedPoint || isGuessConfirmed || isSubmittingGuess}
          >
            Reset point
          </button>
        </div>
        <p className="cta-note">
          {isGuessConfirmed
            ? 'Locked for today.'
            : 'After confirming, you cannot change your guess today.'}
        </p>
      </section>

      <section className="status-row status-row-side" aria-label="Game status">
        {statusItems.map((item, index) => (
          <span
            key={item}
            className={
              index === 1 ? 'status-pill status-pill-accent' : 'status-pill'
            }
          >
            {item}
          </span>
        ))}
      </section>
      <h2 className="panel-title">Session</h2>
      <dl className="info-grid">
        <dt>Day key</dt>
        <dd className="info-value">{dayKey}</dd>
        <dt>Selected point</dt>
        <dd className="info-value">{selectedPointText}</dd>
        <dt>Feedback</dt>
        <dd className="info-value">{feedbackText}</dd>
      </dl>
    </aside>
  )
}
