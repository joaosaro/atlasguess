import { getGuessSummaryModel } from '../lib/presentation'
import type { GuessFeedback, MapPoint, StatusPillModel } from '../types'

interface GuessSummaryPanelProps {
  dayKey: string
  feedback: GuessFeedback | null
  selectedPoint: MapPoint | null
  isGuessConfirmed: boolean
  isChallengeLoading: boolean
  isGuessStatusLoading: boolean
  challengeErrorMessage: string | null
  errorMessage: string | null
  statusPills: StatusPillModel[]
}

export function GuessSummaryPanel({
  dayKey,
  feedback,
  selectedPoint,
  isGuessConfirmed,
  isChallengeLoading,
  isGuessStatusLoading,
  challengeErrorMessage,
  errorMessage,
  statusPills,
}: GuessSummaryPanelProps) {
  const summary = getGuessSummaryModel({
    feedback,
    selectedPoint,
    isGuessConfirmed,
    isChallengeLoading,
    isGuessStatusLoading,
    challengeErrorMessage,
  })
  const resultAccent =
    summary.tone === 'success'
      ? 'result-hero result-hero-success'
      : summary.tone === 'danger'
        ? 'result-hero result-hero-danger'
        : 'result-hero'
  const verdictClassName =
    summary.tone === 'success'
      ? 'result-card result-card-success'
      : summary.tone === 'danger'
        ? 'result-card result-card-danger'
        : 'result-card'

  return (
    <aside className="info-panel" aria-live="polite">
      <div className="info-panel-top">
        <div className="panel-intro">
          <p className="panel-kicker">Your Guess</p>
          <h2 className="panel-heading">{summary.title}</h2>
          <p className="panel-copy">{summary.body}</p>
          {errorMessage ? <p className="panel-error">{errorMessage}</p> : null}
        </div>
      </div>

      <section className="status-row status-row-side" aria-label="Game status">
        {statusPills.map((pill) => (
          <span
            key={pill.label}
            className={pill.accent ? 'status-pill status-pill-accent' : 'status-pill'}
          >
            {pill.label}
          </span>
        ))}
      </section>

      <div className="info-panel-grid">
        <section className={`${resultAccent} info-card info-card-hero`}>
          <div className="result-hero-mark" aria-hidden="true">
            {summary.icon}
          </div>
          <div className="result-hero-copy">
            <p className="result-hero-kicker">{summary.badge}</p>
            <h3 className="result-hero-title">{summary.title}</h3>
            <p className="result-hero-text">{summary.body}</p>
          </div>
        </section>

        <section className="detail-card info-card info-card-day">
          <p className="detail-label">Challenge day</p>
          <p className="detail-value">{dayKey}</p>
        </section>

        <section className="detail-card info-card info-card-pin">
          <p className="detail-label">Placed pin</p>
          <p className="detail-value">{summary.selectedPointLabel}</p>
        </section>

        <section className={`${verdictClassName} info-card info-card-feedback`}>
          <div className="result-card-head">
            <p className="detail-label">Feedback</p>
            <p className="result-verdict">{summary.verdict}</p>
          </div>
          <div
            className="result-metrics"
            role="list"
            aria-label="Guess feedback"
          >
            <div className="result-metric" role="listitem">
              <span className="detail-label">Distance</span>
              <strong>{summary.distanceLabel}</strong>
            </div>
            <div className="result-metric" role="listitem">
              <span className="detail-label">Direction</span>
              <strong>{summary.directionLabel}</strong>
            </div>
          </div>
          <p className="result-lock-note">{summary.lockMessage}</p>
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
