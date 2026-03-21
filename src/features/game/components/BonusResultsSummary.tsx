import type { DailySessionState } from '../types'

interface BonusResultsSummaryProps {
  session: DailySessionState
}

function getCapitalGuessTone(session: DailySessionState): 'success' | 'danger' | 'neutral' {
  const { capitalGuess } = session.bonusRounds

  if (capitalGuess.status === 'answered') {
    return capitalGuess.isCorrect ? 'success' : 'danger'
  }

  return 'neutral'
}

export function BonusResultsSummary({ session }: BonusResultsSummaryProps) {
  const feedback = session.mainRound.feedback
  const { capitalGuess, capitalPlace } = session.bonusRounds

  if (!feedback) {
    return null
  }

  const capitalGuessTone = getCapitalGuessTone(session)
  const countryTone = feedback.inside ? 'success' : 'danger'

  return (
    <section className="bonus-summary-card info-card">
      <div className="bonus-summary-head">
        <p className="detail-label">Round recap</p>
        <h3 className="bonus-summary-title">All three results</h3>
      </div>

      <div className="bonus-summary-grid">
        <article className={`result-card bonus-recap-card result-card-${countryTone}`}>
          <div className="result-card-head">
            <div>
              <p className="detail-label">Step 1</p>
              <p className="bonus-recap-title">Country</p>
            </div>
            <span className={`bonus-recap-badge bonus-recap-badge-${countryTone}`}>
              {feedback.inside ? 'Correct' : 'Missed'}
            </span>
          </div>
          <p className="bonus-recap-answer">{session.challenge.targetCountryName}</p>
          <p className="detail-value-soft">
            {feedback.inside
              ? 'Inside target'
              : `${feedback.distanceKm.toFixed(1)} km · ${feedback.direction}`}
          </p>
        </article>

        <article className={`result-card bonus-recap-card result-card-${capitalGuessTone}`}>
          <div className="result-card-head">
            <div>
              <p className="detail-label">Step 2</p>
              <p className="bonus-recap-title">Capital challenge</p>
            </div>
            <span className={`bonus-recap-badge bonus-recap-badge-${capitalGuessTone}`}>
              {capitalGuess.status === 'answered'
                ? capitalGuess.isCorrect
                  ? 'Correct'
                  : 'Wrong'
                : capitalGuess.status === 'skipped'
                  ? 'Skipped'
                  : 'Pending'}
            </span>
          </div>
          <div className="bonus-recap-rows">
            <div className="bonus-recap-row">
              <span className="detail-label">Your answer</span>
              <strong className="bonus-recap-answer bonus-recap-answer-user">
                {capitalGuess.answer ?? 'Skipped'}
              </strong>
            </div>
            <div className="bonus-recap-row">
              <span className="detail-label">Correct answer</span>
              <strong className="bonus-recap-answer">
                {capitalGuess.correctAnswer ?? 'Unknown'}
              </strong>
            </div>
          </div>
        </article>

        <article className="result-card bonus-recap-card">
          <div className="result-card-head">
            <div>
              <p className="detail-label">Step 3</p>
              <p className="bonus-recap-title">Capital placement</p>
            </div>
            <span className="bonus-recap-badge bonus-recap-badge-neutral">
              {capitalPlace.status === 'answered'
                ? 'Measured'
                : capitalPlace.status === 'skipped'
                  ? 'Skipped'
                  : 'Pending'}
            </span>
          </div>
          <p className="bonus-recap-answer">
            {capitalPlace.distanceKm !== null
              ? `${capitalPlace.distanceKm.toFixed(1)} km`
              : capitalPlace.status === 'skipped'
                ? 'Skipped'
                : 'Pending'}
          </p>
        </article>
      </div>
    </section>
  )
}
