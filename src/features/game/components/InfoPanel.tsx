import type { GuessFeedback, MapPoint } from '../types'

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
  const selectedPointText = selectedPoint
    ? `${selectedPoint.lat.toFixed(2)}°, ${selectedPoint.lng.toFixed(2)}°`
    : 'No pin placed yet'
  const resultTitle = feedback
    ? feedback.inside
      ? 'Direct hit'
      : 'Missed the country'
    : isGuessConfirmed
      ? 'Guess locked'
    : selectedPoint
      ? 'Pin ready to lock in'
      : 'Pick a spot to begin'
  const resultBody = feedback
    ? feedback.inside
      ? 'Your pin landed inside the country boundary. This round is complete and locked.'
      : 'Your pin landed outside the country boundary. This round is complete and locked until the next reset.'
    : isGuessConfirmed
      ? 'Your guess is locked in. Final feedback is being restored.'
    : selectedPoint
      ? 'Review the position and confirm when you are ready. You cannot change it after submission.'
      : 'Tap anywhere on the globe or map to place a pin. You only get one confirmed guess per day.'
  const resultBadge = feedback
    ? feedback.inside
      ? 'Inside target'
      : 'Outside target'
    : 'Awaiting guess'
  const resultAccent = feedback
    ? feedback.inside
      ? 'result-hero result-hero-success'
      : 'result-hero result-hero-danger'
    : 'result-hero'
  const resultIcon = feedback ? (feedback.inside ? '✓' : '↗') : '•'
  const lockMessage = feedback
    ? 'Next round opens after your next 04:00 local reset.'
    : 'Your result will lock here immediately after you confirm.'
  const verdictClassName = feedback
    ? feedback.inside
      ? 'result-card result-card-success'
      : 'result-card result-card-danger'
    : 'result-card'

  return (
    <aside className="info-panel" aria-live="polite">
      <div className="info-panel-top">
        <div className="panel-intro">
          <p className="panel-kicker">Your Guess</p>
          <h2 className="panel-heading">{resultTitle}</h2>
          <p className="panel-copy">{resultBody}</p>
        </div>

        <section className="cta-wrap cta-wrap-top">
          <div className="cta-actions">
            <button
              type="button"
              className="cta-button"
              onClick={onConfirmGuess}
              disabled={!selectedPoint || isGuessConfirmed || isSubmittingGuess}
            >
              {isGuessConfirmed
                ? 'Guess locked'
                : isSubmittingGuess
                  ? 'Locking...'
                  : 'Lock my guess'}
            </button>
            <button
              type="button"
              className="cta-button cta-button-secondary"
              onClick={onResetGuess}
              disabled={!selectedPoint || isGuessConfirmed || isSubmittingGuess}
            >
              Clear pin
            </button>
          </div>
          <p className="cta-note">
            {isGuessConfirmed
              ? 'Today is complete. A new round unlocks after your next 04:00 local reset.'
              : 'Once you lock in your guess, the round is over for today.'}
          </p>
        </section>
      </div>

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

      <div className="info-panel-grid">
        <section className={`${resultAccent} info-card info-card-hero`}>
          <div className="result-hero-mark" aria-hidden="true">
            {resultIcon}
          </div>
          <div className="result-hero-copy">
            <p className="result-hero-kicker">{resultBadge}</p>
            <h3 className="result-hero-title">{resultTitle}</h3>
            <p className="result-hero-text">{resultBody}</p>
          </div>
        </section>

        <section className="detail-card info-card info-card-day">
          <p className="detail-label">Challenge day</p>
          <p className="detail-value">{dayKey}</p>
        </section>

        <section className="detail-card info-card info-card-pin">
          <p className="detail-label">Placed pin</p>
          <p className="detail-value">{selectedPointText}</p>
        </section>

        <section className={`${verdictClassName} info-card info-card-feedback`}>
          <div className="result-card-head">
            <p className="detail-label">Feedback</p>
            <p className="result-verdict">
              {feedback ? (feedback.inside ? 'Inside' : 'Outside') : 'Pending'}
            </p>
          </div>
          <div
            className="result-metrics"
            role="list"
            aria-label="Guess feedback"
          >
            <div className="result-metric" role="listitem">
              <span className="detail-label">Distance</span>
              <strong>
                {feedback
                  ? `${feedback.distanceKm.toFixed(1)} km`
                  : isGuessConfirmed
                    ? 'Calculating...'
                  : 'Awaiting guess'}
              </strong>
            </div>
            <div className="result-metric" role="listitem">
              <span className="detail-label">Direction</span>
              <strong>
                {feedback
                  ? feedback.direction
                  : isGuessConfirmed
                    ? 'Calculating...'
                    : 'Awaiting guess'}
              </strong>
            </div>
          </div>
          <p className="result-lock-note">{lockMessage}</p>
        </section>

        <section className="detail-card detail-card-soft info-card info-card-format">
          <p className="detail-label">Round format</p>
          <p className="detail-value detail-value-soft">
            One target country. One confirmed guess. Reset at 04:00 in your
            local time.
          </p>
        </section>
      </div>
    </aside>
  )
}
