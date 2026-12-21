import { useTranslation } from 'react-i18next'
import type { DailySessionState, DailyStep } from '../types'

interface DailyStepNavProps {
  session: DailySessionState
  activeStep: DailyStep
  onStepChange: (step: DailyStep) => void
  orientation?: 'horizontal' | 'vertical'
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
  orientation = 'horizontal',
}: DailyStepNavProps) {
  const { t } = useTranslation()
  const steps: Array<{ id: DailyStep; label: string }> = [
    { id: 'daily-round', label: t('Country') },
    { id: 'capital-guess', label: t('Capital') },
    { id: 'capital-place', label: t('Place It') },
    { id: 'flag', label: t('Flag') },
  ]
  const reachableSteps = steps.filter((step) =>
    isStepReachable(session, step.id),
  )

  function selectStep(step: DailyStep) {
    onStepChange(step)
    document.getElementById(`daily-step-tab-${step}`)?.focus()
  }

  function handleStepKeyDown(
    event: React.KeyboardEvent<HTMLButtonElement>,
    step: DailyStep,
  ) {
    const currentIndex = reachableSteps.findIndex(
      (reachableStep) => reachableStep.id === step,
    )

    if (currentIndex < 0) {
      return
    }

    let targetIndex: number | null = null

    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
      targetIndex = (currentIndex + 1) % reachableSteps.length
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
      targetIndex =
        (currentIndex - 1 + reachableSteps.length) % reachableSteps.length
    } else if (event.key === 'Home') {
      targetIndex = 0
    } else if (event.key === 'End') {
      targetIndex = reachableSteps.length - 1
    }

    if (targetIndex === null) {
      return
    }

    event.preventDefault()
    selectStep(reachableSteps[targetIndex].id)
  }

  return (
    <nav
      className={`step-nav-card step-nav-${orientation}`}
      aria-label={t('Daily steps')}
    >
      <div
        className="step-nav-list"
        role="tablist"
        aria-orientation={orientation}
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
            <div className="step-nav-segment" key={step.id}>
              <button
                id={`daily-step-tab-${step.id}`}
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
                onClick={() => selectStep(step.id)}
                onKeyDown={(event) => handleStepKeyDown(event, step.id)}
              >
                <span className="step-nav-index" aria-hidden="true">
                  {status === 'done'
                    ? '✓'
                    : status === 'skipped'
                      ? '−'
                      : status === 'locked'
                        ? '🔒'
                        : index + 1}
                </span>
                <span className="step-nav-copy">
                  <strong>{step.label}</strong>
                  <span className="step-nav-status" aria-hidden="true">
                    {statusLabel}
                  </span>
                </span>
              </button>
              {index < steps.length - 1 ? (
                <span
                  className={`step-nav-connector step-nav-connector-${status}`}
                  aria-hidden="true"
                />
              ) : null}
            </div>
          )
        })}
      </div>
    </nav>
  )
}
