import { formatGeoPointLabel } from '../lib/presentation'
import type { DailySessionState } from '../types'

interface BonusResultsSummaryProps {
  session: DailySessionState
}

export function BonusResultsSummary({ session }: BonusResultsSummaryProps) {
  const { capitalGuess, capitalPlace } = session.bonusRounds
  const hasBonusResults =
    capitalGuess.status === 'answered' ||
    capitalGuess.status === 'skipped' ||
    capitalPlace.status === 'answered' ||
    capitalPlace.status === 'skipped'

  if (!hasBonusResults) {
    return null
  }

  return (
    <section className="bonus-summary-card info-card">
      <p className="detail-label">Bonus results</p>
      <div className="bonus-summary-list">
        <div>
          <strong>Capital challenge</strong>
          <span>
            {capitalGuess.status === 'answered'
              ? capitalGuess.isCorrect
                ? 'Correct'
                : `Answered · ${capitalGuess.correctAnswer ?? 'Unknown'}`
              : capitalGuess.status === 'skipped'
                ? `Skipped · ${capitalGuess.correctAnswer ?? 'Unknown'}`
                : 'Pending'}
          </span>
        </div>
        <div>
          <strong>Capital placement</strong>
          <span>
            {capitalPlace.status === 'answered'
              ? `${capitalPlace.distanceKm?.toFixed(1) ?? '0.0'} km · ${formatGeoPointLabel(
                  capitalPlace.actualPoint,
                )}`
              : capitalPlace.status === 'skipped'
                ? `Skipped · ${formatGeoPointLabel(capitalPlace.actualPoint)}`
                : 'Pending'}
          </span>
        </div>
      </div>
    </section>
  )
}
