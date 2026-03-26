import { useTranslation } from 'react-i18next'
import { getFlagCountryName } from '../lib/flagCatalog'
import type { DailySessionState } from '../types'

interface BonusResultsSummaryProps {
  session: DailySessionState
}

function getCapitalGuessTone(
  session: DailySessionState,
): 'success' | 'danger' | 'neutral' {
  const { capitalGuess } = session.bonusRounds

  if (capitalGuess.status === 'answered') {
    return capitalGuess.isCorrect ? 'success' : 'danger'
  }

  return 'neutral'
}

function getCapitalPlacementLabel(
  accuracyPercent: number | null | undefined,
  t: (key: string) => string,
) {
  if (accuracyPercent === null || accuracyPercent === undefined) {
    return t('Measured')
  }

  if (accuracyPercent >= 85) {
    return t('Excellent')
  }

  if (accuracyPercent >= 60) {
    return t('Close')
  }

  return t('Missed')
}

function getCapitalPlacementTone(
  session: DailySessionState,
): 'success' | 'danger' | 'neutral' {
  const { capitalPlace } = session.bonusRounds

  if (capitalPlace.status !== 'answered') {
    return 'neutral'
  }

  return (capitalPlace.accuracyPercent ?? 0) >= 60 ? 'success' : 'danger'
}

export function BonusResultsSummary({ session }: BonusResultsSummaryProps) {
  const { t } = useTranslation()
  const feedback = session.mainRound.feedback
  const { capitalGuess, capitalPlace, flag } = session.bonusRounds

  if (!feedback) {
    return null
  }

  const capitalGuessTone = getCapitalGuessTone(session)
  const capitalPlaceTone = getCapitalPlacementTone(session)
  const countryTone = feedback.inside ? 'success' : 'danger'
  const capitalGuessAnswerLabel =
    capitalGuess.status === 'answered'
      ? (capitalGuess.answer ?? t('Unknown'))
      : capitalGuess.status === 'skipped'
        ? t('Skipped')
        : t('Pending')
  const capitalGuessCorrectAnswerLabel =
    capitalGuess.status === 'answered' || capitalGuess.status === 'skipped'
      ? (capitalGuess.correctAnswer ?? t('Unknown'))
      : t('Pending')
  const flagTone =
    flag.status === 'answered'
      ? flag.isCorrect
        ? 'success'
        : 'danger'
      : 'neutral'
  const flagAnswerLabel =
    flag.status === 'answered'
      ? (getFlagCountryName(flag.answerIso2) ?? t('Unknown'))
      : flag.status === 'skipped'
        ? t('Skipped')
        : t('Pending')
  const flagCorrectAnswerLabel =
    flag.status === 'answered' || flag.status === 'skipped'
      ? (getFlagCountryName(flag.correctAnswerIso2) ?? t('Unknown'))
      : t('Pending')

  return (
    <section className="bonus-summary-card info-card">
      <div className="bonus-summary-head">
        <p className="detail-label">{t('Round recap')}</p>
        <h3 className="bonus-summary-title">{t('All four results')}</h3>
      </div>

      <div className="bonus-summary-grid">
        <article
          className={`result-card bonus-recap-card result-card-${countryTone}`}
        >
          <div className="result-card-head">
            <div>
              <p className="detail-label">Step 1</p>
              <p className="bonus-recap-title">{t('Country')}</p>
            </div>
            <span
              className={`bonus-recap-badge bonus-recap-badge-${countryTone}`}
            >
              {feedback.inside ? t('Correct') : t('Missed')}
            </span>
          </div>
          <p className="bonus-recap-answer">
            {session.challenge.targetCountryName}
          </p>
          <p className="detail-value-soft">
            {feedback.inside
              ? t('Inside target')
              : `${feedback.distanceKm.toFixed(1)} km · ${feedback.direction}`}
          </p>
        </article>

        <article
          className={`result-card bonus-recap-card result-card-${capitalGuessTone}`}
        >
          <div className="result-card-head">
            <div>
              <p className="detail-label">Step 2</p>
              <p className="bonus-recap-title">{t('Capital challenge')}</p>
            </div>
            <span
              className={`bonus-recap-badge bonus-recap-badge-${capitalGuessTone}`}
            >
              {capitalGuess.status === 'answered'
                ? capitalGuess.isCorrect
                  ? t('Correct')
                  : t('Wrong')
                : capitalGuess.status === 'skipped'
                  ? t('Skipped')
                  : t('Pending')}
            </span>
          </div>
          <div className="bonus-recap-rows">
            <div className="bonus-recap-row">
              <span className="detail-label">{t('Your answer')}</span>
              <strong className="bonus-recap-answer bonus-recap-answer-user">
                {capitalGuessAnswerLabel}
              </strong>
            </div>
            <div className="bonus-recap-row">
              <span className="detail-label">{t('Correct answer')}</span>
              <strong className="bonus-recap-answer">
                {capitalGuessCorrectAnswerLabel}
              </strong>
            </div>
          </div>
        </article>

        <article
          className={`result-card bonus-recap-card result-card-${capitalPlaceTone}`}
        >
          <div className="result-card-head">
            <div>
              <p className="detail-label">Step 3</p>
              <p className="bonus-recap-title">{t('Capital placement')}</p>
            </div>
            <span
              className={`bonus-recap-badge bonus-recap-badge-${capitalPlaceTone}`}
            >
              {capitalPlace.status === 'answered'
                ? getCapitalPlacementLabel(capitalPlace.accuracyPercent, t)
                : capitalPlace.status === 'skipped'
                  ? t('Skipped')
                  : t('Pending')}
            </span>
          </div>
          <p className="bonus-recap-answer">
            {capitalPlace.distanceKm !== null
              ? capitalPlace.accuracyPercent === null ||
                capitalPlace.accuracyPercent === undefined
                ? `${capitalPlace.distanceKm.toFixed(1)} km`
                : t(
                    'Distance to capital: {{distance}} km · {{accuracy}}% {{label}}',
                    {
                      distance: capitalPlace.distanceKm.toFixed(1),
                      accuracy: capitalPlace.accuracyPercent,
                      label: getCapitalPlacementLabel(
                        capitalPlace.accuracyPercent,
                        t,
                      ),
                    },
                  )
              : capitalPlace.status === 'skipped'
                ? t('Skipped')
                : t('Pending')}
          </p>
        </article>

        <article
          className={`result-card bonus-recap-card result-card-${flagTone}`}
        >
          <div className="result-card-head">
            <div>
              <p className="detail-label">Step 4</p>
              <p className="bonus-recap-title">{t('Flag challenge')}</p>
            </div>
            <span className={`bonus-recap-badge bonus-recap-badge-${flagTone}`}>
              {flag.status === 'answered'
                ? flag.isCorrect
                  ? t('Correct')
                  : t('Wrong')
                : flag.status === 'skipped'
                  ? t('Skipped')
                  : t('Pending')}
            </span>
          </div>
          <div className="bonus-recap-rows">
            <div className="bonus-recap-row">
              <span className="detail-label">{t('Your selection')}</span>
              <strong className="bonus-recap-answer bonus-recap-answer-user">
                {flagAnswerLabel}
              </strong>
            </div>
            <div className="bonus-recap-row">
              <span className="detail-label">{t('Correct flag')}</span>
              <strong className="bonus-recap-answer">
                {flagCorrectAnswerLabel}
              </strong>
            </div>
          </div>
        </article>
      </div>
    </section>
  )
}
