import { formatGeoPointLabel } from '../lib/presentation'
import type { DailySessionState } from '../types'
import { useTranslation } from 'react-i18next'

interface MainRoundSummaryProps {
  dayKey: string
  session: DailySessionState
  errorMessage: string | null
}

export function MainRoundSummary({
  dayKey,
  session,
  errorMessage,
}: MainRoundSummaryProps) {
  const { t } = useTranslation()
  const feedback = session.mainRound.feedback
  const pointLabel = formatGeoPointLabel(
    session.mainRound.confirmedPoint ?? session.mainRound.selectedPoint,
  )
  const title = feedback
    ? feedback.inside
      ? t('Correct country guess')
      : t('Daily result locked')
    : session.mainRound.status === 'submitting'
      ? t('Locking your guess')
      : t('Awaiting your guess')

  return (
    <aside className="info-panel" aria-live="polite">
      <div className="info-panel-grid">
        <section
          className={`info-card info-card-hero result-hero ${
            feedback
              ? feedback.inside
                ? 'result-hero-success'
                : 'result-hero-danger'
              : ''
          }`}
        >
          <div className="result-hero-copy">
            <p className="result-hero-kicker">{t('Main round')}</p>
            <h2 className="result-hero-title">{title}</h2>
            <p className="result-hero-text">
              {feedback
                ? feedback.inside
                  ? t(
                      'Your pin landed inside the country boundary. The daily result is final.',
                    )
                  : t(
                      'Outside the target. {{distance}} km {{direction}} of the country.',
                      {
                        distance: feedback.distanceKm.toFixed(1),
                        direction: feedback.direction,
                      },
                    )
                : t(
                    'One pin. One locked result. Bonus rounds unlock only after the reveal.',
                  )}
            </p>
            {errorMessage ? <p className="panel-error">{errorMessage}</p> : null}
          </div>
        </section>

        <section className="detail-card info-card">
          <p className="detail-label">{t('Challenge day')}</p>
          <p className="detail-value">{dayKey}</p>
        </section>

        <section className="detail-card info-card">
          <p className="detail-label">{t('Placed pin')}</p>
          <p className="detail-value">{pointLabel}</p>
        </section>

        <section className="detail-card info-card">
          <p className="detail-label">{t('Verdict')}</p>
          <p className="detail-value">
            {feedback
              ? feedback.inside
                ? t('Inside target')
                : t('Outside target')
              : t('Pending')}
          </p>
        </section>

        <section className="detail-card info-card">
          <p className="detail-label">{t('Feedback')}</p>
          <p className="detail-value detail-value-soft">
            {feedback
              ? `${feedback.distanceKm.toFixed(1)} km · ${feedback.direction}`
              : t('Result appears here after you lock your guess.')}
          </p>
        </section>
      </div>
    </aside>
  )
}
