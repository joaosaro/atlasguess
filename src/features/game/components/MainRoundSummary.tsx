import type { DailySessionState } from '../types'
import { useTranslation } from 'react-i18next'
import { Card } from '../../../components/ui/Card'

interface MainRoundSummaryProps {
  session: DailySessionState
  errorMessage: string | null
}

/**
 * The country round's result: nothing until the guess is locked, then one
 * card with the verdict, the distance and the direction.
 */
export function MainRoundSummary({
  session,
  errorMessage,
}: MainRoundSummaryProps) {
  const { t } = useTranslation()
  const feedback = session.mainRound.feedback

  if (!feedback) {
    return errorMessage ? (
      <p className="panel-error" role="alert">
        {errorMessage}
      </p>
    ) : null
  }

  return (
    <Card
      className={`info-card result-hero ${
        feedback.inside ? 'result-hero-success' : 'result-hero-danger'
      }`}
      aria-live="polite"
    >
      <div className="result-hero-copy">
        <p className="result-hero-kicker">{t('Main round')}</p>
        <h2 className="result-hero-title">
          {feedback.inside
            ? t('Correct country guess')
            : t('Daily result locked')}
        </h2>
        {feedback.inside ? (
          <p className="result-hero-text">
            {t(
              'Your pin landed inside the country boundary. The daily result is final.',
            )}
          </p>
        ) : null}
      </div>
      {feedback.inside ? null : (
        <dl className="result-metrics">
          <div className="result-metric">
            <dt className="detail-label">{t('Distance')}</dt>
            <dd>{feedback.distanceKm.toFixed(0)} km</dd>
          </div>
          <div className="result-metric">
            <dt className="detail-label">{t('Direction')}</dt>
            <dd>{feedback.direction}</dd>
          </div>
        </dl>
      )}
      {errorMessage ? <p className="panel-error">{errorMessage}</p> : null}
    </Card>
  )
}
