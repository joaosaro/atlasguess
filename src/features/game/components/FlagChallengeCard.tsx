import { useTranslation } from 'react-i18next'
import { Badge } from '../../../components/ui/Badge'
import { Button } from '../../../components/ui/Button'
import { Card } from '../../../components/ui/Card'
import { getFlagCountryName } from '../lib/flagCatalog'
import type { FlagRoundState } from '../types'

interface FlagChallengeCardProps {
  countryName: string
  round: FlagRoundState
  onDraftChange: (answerIso2: string) => void
  onSubmit: () => void
  onSkip: () => void
  resolvedActionLabel?: string
  onResolvedAction?: (() => void) | null
}

export function FlagChallengeCard({
  countryName,
  round,
  onDraftChange,
  onSubmit,
  onSkip,
  resolvedActionLabel,
  onResolvedAction,
}: FlagChallengeCardProps) {
  const { t } = useTranslation()
  const isInteractive = round.status === 'available' || round.status === 'draft'
  const isResolved = round.status === 'answered' || round.status === 'skipped'
  const hasAnswered = round.status === 'answered'
  const selectedIso2 = round.answerIso2 ?? round.draftAnswerIso2
  const feedbackTone =
    hasAnswered && round.isCorrect === true
      ? 'success'
      : hasAnswered && round.isCorrect === false
        ? 'danger'
        : 'neutral'
  const selectedCountryName =
    getFlagCountryName(round.answerIso2 ?? round.draftAnswerIso2) ?? t('Unknown')
  const correctCountryName =
    getFlagCountryName(round.correctAnswerIso2) ?? countryName
  const feedbackMessage =
    hasAnswered && round.isCorrect === true
      ? t('Correct. You picked the right flag.')
      : hasAnswered && round.isCorrect === false
        ? t('Incorrect. You selected {{answer}}.', {
            answer: selectedCountryName,
          })
        : round.status === 'skipped'
          ? t('Bonus skipped.')
          : t('Choose one flag, then submit.')

  return (
    <Card className="bonus-card info-card">
      <div className="bonus-card-head">
        <div>
          <p className="detail-label">{t('Flag challenge')}</p>
          <h3 className="bonus-card-title">
            {t('Which flag belongs to {{country}}?', { country: countryName })}
          </h3>
        </div>
        <Badge
          className="bonus-status"
          tone={
            round.status === 'answered'
              ? round.isCorrect
                ? 'success'
                : 'danger'
              : round.status === 'skipped'
                ? 'warn'
                : round.status === 'locked'
                  ? 'neutral'
                  : 'accent'
          }
        >
          {round.status === 'answered'
            ? round.isCorrect
              ? t('Correct')
              : t('Wrong')
            : round.status === 'skipped'
              ? t('Skipped')
              : round.status === 'locked'
                ? t('Locked')
                : t('Open')}
        </Badge>
      </div>

      <div className="flag-grid" role="list" aria-label={t('Flag')}>
        {round.options.map((optionIso2) => {
          const optionCountryName =
            getFlagCountryName(optionIso2) ?? optionIso2.toUpperCase()
          const isSelected = selectedIso2 === optionIso2
          const isCorrect = isResolved && round.correctAnswerIso2 === optionIso2
          const isWrongSelected =
            hasAnswered && round.isCorrect === false && round.answerIso2 === optionIso2
          const isMuted = isResolved && !isCorrect && !isWrongSelected
          const optionStateClass = [
            'flag-option',
            isSelected ? 'is-selected' : '',
            isCorrect ? 'is-correct' : '',
            isWrongSelected ? 'is-wrong' : '',
            isMuted ? 'is-muted' : '',
          ]
            .filter(Boolean)
            .join(' ')

          return (
            <button
              key={optionIso2}
              type="button"
              className={optionStateClass}
              disabled={!isInteractive}
              onClick={() => onDraftChange(optionIso2)}
              aria-pressed={isSelected}
              aria-label={optionCountryName}
            >
              <span className="flag-option-frame">
                <img
                  src={`/flags/${optionIso2.toLowerCase()}.svg`}
                  alt=""
                  className="flag-option-image"
                  loading="lazy"
                />
              </span>
              {isResolved ? (
                <span className="flag-option-caption">{optionCountryName}</span>
              ) : null}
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

      {isResolved ? (
        <div className="bonus-recap-rows">
          <div className="bonus-recap-row">
            <span className="detail-label">{t('Correct flag')}</span>
            <strong className="bonus-recap-answer">{correctCountryName}</strong>
          </div>
          {hasAnswered ? (
            <div className="bonus-recap-row">
              <span className="detail-label">{t('Your selection')}</span>
              <strong className="bonus-recap-answer bonus-recap-answer-user">
                {selectedCountryName}
              </strong>
            </div>
          ) : null}
        </div>
      ) : null}

      <div className="bonus-card-actions">
        {isResolved && resolvedActionLabel && onResolvedAction ? (
          <Button className="cta-button" onClick={onResolvedAction}>
            {resolvedActionLabel}
          </Button>
        ) : (
          <>
            <Button
              variant="secondary"
              className="cta-button cta-button-secondary"
              onClick={onSkip}
              disabled={!isInteractive}
            >
              {t('Skip bonus')}
            </Button>
            <Button
              className="cta-button"
              onClick={onSubmit}
              disabled={!isInteractive || !round.draftAnswerIso2}
            >
              {round.status === 'submitting'
                ? t('Submitting...')
                : t('Submit answer')}
            </Button>
          </>
        )}
      </div>
    </Card>
  )
}
