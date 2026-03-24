import type { CapitalGuessRoundState } from '../types'
import { useTranslation } from 'react-i18next'

interface CapitalGuessCardProps {
  countryName: string
  round: CapitalGuessRoundState
  onDraftChange: (answer: string) => void
  onSubmit: () => void
  onSkip: () => void
  resolvedActionLabel?: string
  onResolvedAction?: (() => void) | null
}

export function CapitalGuessCard({
  countryName,
  round,
  onDraftChange,
  onSubmit,
  onSkip,
  resolvedActionLabel,
  onResolvedAction,
}: CapitalGuessCardProps) {
  const { t } = useTranslation()
  const isInteractive = round.status === 'available' || round.status === 'draft'
  const isResolved = round.status === 'answered' || round.status === 'skipped'
  const hasAnswered = round.status === 'answered'
  const selectedAnswer = round.answer ?? round.draftAnswer
  const feedbackTone =
    hasAnswered && round.isCorrect === true
      ? 'success'
      : hasAnswered && round.isCorrect === false
        ? 'danger'
        : 'neutral'
  const feedbackMessage =
    hasAnswered && round.isCorrect === true
      ? t('Correct. You picked the right capital.')
    : hasAnswered && round.isCorrect === false
        ? t('Incorrect. You selected {{answer}}.', {
            answer: round.answer ?? t('Unknown'),
          })
        : round.status === 'skipped'
          ? t('Bonus skipped.')
          : t('Choose one capital, then submit.')

  return (
    <section className="bonus-card info-card">
      <div className="bonus-card-head">
        <div>
          <p className="detail-label">{t('Capital Challenge')}</p>
          <h3 className="bonus-card-title">
            {t('What is the capital of {{country}}?', { country: countryName })}
          </h3>
        </div>
        <span className="bonus-status">
          {round.status === 'answered'
            ? round.isCorrect
              ? t('Correct')
              : t('Incorrect')
            : round.status === 'skipped'
              ? t('Skipped')
              : round.status === 'locked'
                ? t('Locked')
                : t('Open')}
        </span>
      </div>

      <div className="bonus-options" role="list" aria-label={t('Capital')}>
        {round.options.map((option) => {
          const isSelected = selectedAnswer === option
          const isResolvedCorrect = isResolved && round.correctAnswer === option
          const isResolvedWrongSelected =
            hasAnswered && round.isCorrect === false && round.answer === option
          const optionStateClass = isResolvedCorrect
            ? 'is-correct'
            : isResolvedWrongSelected
              ? 'is-wrong'
              : isSelected
                ? 'is-selected'
                : ''

          return (
            <button
              key={option}
              type="button"
              className={`bonus-option ${optionStateClass}`.trim()}
              disabled={!isInteractive}
              onClick={() => onDraftChange(option)}
              aria-pressed={isSelected}
            >
              {option}
            </button>
          )
        })}
      </div>

      <p
        className={`bonus-card-note bonus-card-note-${feedbackTone}`}
        aria-live="polite"
      >
        {feedbackMessage}
      </p>

      {isResolved && round.correctAnswer ? (
        <p className="bonus-card-note">
          {t('Correct capital')}: <strong>{round.correctAnswer}</strong>
        </p>
      ) : null}

      <div className="bonus-card-actions">
        <button
          type="button"
          className="cta-button cta-button-secondary"
          onClick={onSkip}
          disabled={!isInteractive}
        >
          {t('Skip bonus')}
        </button>
        {isResolved && resolvedActionLabel && onResolvedAction ? (
          <button
            type="button"
            className="cta-button"
            onClick={onResolvedAction}
          >
            {resolvedActionLabel}
          </button>
        ) : (
          <button
            type="button"
            className="cta-button"
            onClick={onSubmit}
            disabled={!isInteractive || !round.draftAnswer}
          >
            {round.status === 'submitting'
              ? t('Submitting...')
              : t('Submit answer')}
          </button>
        )}
      </div>
    </section>
  )
}
