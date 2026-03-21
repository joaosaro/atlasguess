import type { CapitalGuessRoundState } from '../types'

interface CapitalGuessCardProps {
  countryName: string
  round: CapitalGuessRoundState
  onDraftChange: (answer: string) => void
  onSubmit: () => void
  onSkip: () => void
}

export function CapitalGuessCard({
  countryName,
  round,
  onDraftChange,
  onSubmit,
  onSkip,
}: CapitalGuessCardProps) {
  const isInteractive = round.status === 'available' || round.status === 'draft'

  return (
    <section className="bonus-card info-card">
      <div className="bonus-card-head">
        <div>
          <p className="detail-label">Capital Challenge</p>
          <h3 className="bonus-card-title">What is the capital of {countryName}?</h3>
        </div>
        <span className="bonus-status">
          {round.status === 'answered'
            ? round.isCorrect
              ? 'Correct'
              : 'Answered'
            : round.status === 'skipped'
              ? 'Skipped'
              : round.status === 'locked'
                ? 'Locked'
                : 'Open'}
        </span>
      </div>

      <div className="bonus-options" role="list" aria-label="Capital options">
        {round.options.map((option) => {
          const isSelected =
            round.draftAnswer === option || (!isInteractive && round.answer === option)
          const isResolvedCorrect =
            (round.status === 'answered' || round.status === 'skipped') &&
            round.correctAnswer === option

          return (
            <button
              key={option}
              type="button"
              className={`bonus-option ${isSelected ? 'is-selected' : ''} ${
                isResolvedCorrect ? 'is-correct' : ''
              }`}
              disabled={!isInteractive}
              onClick={() => onDraftChange(option)}
            >
              {option}
            </button>
          )
        })}
      </div>

      {round.correctAnswer ? (
        <p className="bonus-card-note">
          Correct capital: <strong>{round.correctAnswer}</strong>
        </p>
      ) : null}

      <div className="bonus-card-actions">
        <button
          type="button"
          className="cta-button cta-button-secondary"
          onClick={onSkip}
          disabled={!isInteractive}
        >
          Skip bonus
        </button>
        <button
          type="button"
          className="cta-button"
          onClick={onSubmit}
          disabled={!isInteractive || !round.draftAnswer}
        >
          {round.status === 'submitting' ? 'Submitting...' : 'Submit answer'}
        </button>
      </div>
    </section>
  )
}
