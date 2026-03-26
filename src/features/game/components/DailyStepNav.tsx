import { useTranslation } from 'react-i18next'
import type { DailySessionState, DailyStep } from '../types'

interface DailyStepNavProps {
  session: DailySessionState
  activeStep: DailyStep
  onStepChange: (step: DailyStep) => void
}

export function getStepStatus(session: DailySessionState, step: DailyStep) {
  if (step === 'daily-round') {
    return session.mainRound.status === 'revealed' ? 'done' : 'current'
  }

  if (step === 'capital-guess') {
    const status = session.bonusRounds.capitalGuess.status
    if (status === 'answered') return 'done'
    if (status === 'skipped') return 'skipped'
    if (status === 'locked') return 'locked'
    return 'current'
  }

  if (step === 'capital-place') {
    const status = session.bonusRounds.capitalPlace.status
    if (status === 'answered') return 'done'
    if (status === 'skipped') return 'skipped'
    if (status === 'locked') return 'locked'
    return 'current'
  }

  const status = session.bonusRounds.flag.status
  if (status === 'answered') return 'done'
  if (status === 'skipped') return 'skipped'
  if (status === 'locked') return 'locked'
  return 'current'
}

function isStepReachable(session: DailySessionState, step: DailyStep) {
  return getStepStatus(session, step) !== 'locked'
}

export function DailyStepNav({
  session,
  activeStep,
  onStepChange,
}: DailyStepNavProps) {
  const { t } = useTranslation()
  const steps: Array<{ id: DailyStep; label: string }> = [
    { id: 'daily-round', label: t('Country') },
    { id: 'capital-guess', label: t('Capital') },
    { id: 'capital-place', label: t('Place It') },
    { id: 'flag', label: t('Flag') },
  ]

  return (
    <nav className="step-nav-card" aria-label={t('Daily steps')}>
      <div
        className="step-nav-list"
        role="tablist"
        aria-orientation="horizontal"
      >
        {steps.map((step, index) => {
          const status = getStepStatus(session, step.id)
          const isActive = activeStep === step.id
          const isReachable = isStepReachable(session, step.id)
          const statusLabel =
            status === 'done'
              ? t('Done')
              : status === 'skipped'
                ? t('Skipped')
                : status === 'locked'
                  ? t('Locked')
                  : t('Current')

          return (
            <button
              key={step.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              aria-controls={`daily-step-panel-${step.id}`}
              aria-label={`${index + 1}. ${step.label}. ${statusLabel}`}
              tabIndex={isActive ? 0 : -1}
              disabled={!isReachable}
              className={`step-nav-item step-nav-item-${status} ${
                isActive ? 'step-nav-item-active' : ''
              }`}
              onClick={() => onStepChange(step.id)}
            >
              <span className="step-nav-index">{index + 1}</span>
              <div className="step-nav-copy">
                <strong>{step.label}</strong>
              </div>
            </button>
          )
        })}
      </div>
    </nav>
  )
}
