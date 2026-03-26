import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { LanguageSwitcher } from '../../../components/LanguageSwitcher'
import { useClientUserId } from '../hooks/useClientUserId'
import { useDailySession } from '../hooks/useDailySession'
import { useViewPreference } from '../hooks/useViewPreference'
import { loadGlobeModule, loadLeafletModule } from '../lib/rendererModules'
import type { DailyStep } from '../types'
import { BonusResultsSummary } from './BonusResultsSummary'
import { CapitalGuessCard } from './CapitalGuessCard'
import { CapitalPlacementCard } from './CapitalPlacementCard'
import { CelebrationBurst } from './CelebrationBurst'
import { DailyStepNav, getStepStatus } from './DailyStepNav'
import { FlagChallengeCard } from './FlagChallengeCard'
import { GamePrompt } from './GamePrompt'
import { InteractionViewport } from './InteractionViewport'
import { MainRoundSummary } from './MainRoundSummary'
import { PreferenceConsentPrompt } from './PreferenceConsentPrompt'
import { RendererSwitcher } from './RendererSwitcher'
import { ViewToggle } from './ViewToggle'

interface GameScreenProps {
  persist?: boolean
  overrideIso2?: string | null
  resetNonce?: number
}

function getStepPanelId(step: DailyStep): string {
  return `daily-step-panel-${step}`
}

function renderNextStepReadyCue(
  t: ReturnType<typeof useTranslation>['t'],
  stepLabel: string,
) {
  const [prefix, suffix = ''] = t(
    'Click {{step}} in the step bar to continue.',
    {
      step: stepLabel,
    },
  ).split(stepLabel)

  return (
    <section className="info-card detail-card">
      <p className="detail-label">{t('Next step ready')}</p>
      <p className="detail-value detail-value-soft">
        {prefix}
        <strong>{stepLabel}</strong>
        {suffix}
      </p>
    </section>
  )
}

export function GameScreen({
  persist = true,
  overrideIso2,
  resetNonce = 0,
}: GameScreenProps) {
  const { t } = useTranslation()
  const [activeStep, setActiveStep] = useState<DailyStep>('daily-round')
  const [showBonusRecap, setShowBonusRecap] = useState(false)
  const [celebrationBurstId, setCelebrationBurstId] = useState<number | null>(
    null,
  )
  const [pendingScrollStep, setPendingScrollStep] = useState<DailyStep | null>(
    null,
  )
  const [pendingScrollTarget, setPendingScrollTarget] = useState<
    'panel' | 'map' | null
  >(null)
  const clientUserId = useClientUserId({ persist, resetNonce })
  const {
    viewMode,
    setViewMode,
    needsPreferenceConsent,
    acceptPreferenceStorage,
    declinePreferenceStorage,
  } = useViewPreference({ persist })
  const {
    dayKey,
    session,
    targetCountry,
    targetCountryIso2,
    mainSelectedPoint,
    pointForPanel,
    feedback,
    hasGuessedToday,
    isSubmittingGuess,
    isSessionLoading,
    challengeErrorMessage,
    errorMessage,
    setMainSelectedPoint,
    handleConfirmGuess,
    handleResetGuess,
    setCapitalGuessDraft,
    submitCapitalGuess,
    skipCapitalGuess,
    setCapitalPlacementDraft,
    resetCapitalPlacementDraft,
    submitCapitalPlacement,
    skipCapitalPlacement,
    setFlagDraft,
    submitFlagAnswer,
    skipFlag,
  } = useDailySession({
    clientUserId,
    viewMode,
    persist,
    overrideIso2,
    resetNonce,
  })

  useEffect(() => {
    if (typeof window === 'undefined') {
      return
    }

    const preloadCurrentMode = () => {
      if (viewMode === 'globe') {
        void loadGlobeModule()
        return
      }

      void loadLeafletModule()
    }

    if (typeof window.requestIdleCallback === 'function') {
      const idleId = window.requestIdleCallback(preloadCurrentMode, {
        timeout: 800,
      })

      return () => window.cancelIdleCallback(idleId)
    }

    const timeoutId = globalThis.setTimeout(preloadCurrentMode, 250)
    return () => globalThis.clearTimeout(timeoutId)
  }, [viewMode])

  useEffect(() => {
    if (session.phase !== 'revealed-bonus-complete') {
      setShowBonusRecap(false)
    }
  }, [dayKey, session.phase])

  useEffect(() => {
    if (!hasGuessedToday) {
      setActiveStep('daily-round')
      return
    }

    setActiveStep((current) => {
      if (getStepStatus(session, current) === 'locked') {
        if (getStepStatus(session, 'daily-round') !== 'locked') {
          return 'daily-round'
        }

        if (getStepStatus(session, 'capital-guess') !== 'locked') {
          return 'capital-guess'
        }

        if (getStepStatus(session, 'capital-place') !== 'locked') {
          return 'capital-place'
        }

        if (getStepStatus(session, 'flag') !== 'locked') {
          return 'flag'
        }
      }

      return current
    })
  }, [hasGuessedToday, session])

  useEffect(() => {
    if (!pendingScrollStep || activeStep !== pendingScrollStep) {
      return
    }

    const target =
      pendingScrollTarget === 'map'
        ? document.getElementById('play-stage')
        : document.getElementById(getStepPanelId(pendingScrollStep))

    target?.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    })

    setPendingScrollStep(null)
    setPendingScrollTarget(null)
  }, [activeStep, pendingScrollStep, pendingScrollTarget])

  const isMainViewportLocked =
    hasGuessedToday || Boolean(challengeErrorMessage) || isSessionLoading
  const hasMountedCelebrationRef = useRef(false)
  const previousStepOneSuccessRef = useRef(false)
  const previousStepThreeSuccessRef = useRef(false)
  const showCapitalPlacementViewport = activeStep === 'capital-place'
  const suggestedStep =
    activeStep !== 'capital-guess' &&
    getStepStatus(session, 'capital-guess') === 'current'
      ? 'capital-guess'
      : activeStep !== 'capital-place' &&
          getStepStatus(session, 'capital-place') === 'current'
        ? 'capital-place'
        : activeStep !== 'flag' && getStepStatus(session, 'flag') === 'current'
          ? 'flag'
          : null
  const suggestedStepLabel =
    suggestedStep === 'capital-guess'
      ? t('Capital')
      : suggestedStep === 'capital-place'
        ? t('Place It')
        : suggestedStep === 'flag'
          ? t('Flag')
          : null
  const lockedActionLabel =
    suggestedStep === 'capital-guess'
      ? `↓ ${t('Capital challenge')} ↓`
      : suggestedStep === 'capital-place'
        ? t('Place It')
        : suggestedStep === 'flag'
          ? t('Flag')
          : undefined
  const canJumpToCapitalPlacement =
    activeStep === 'capital-guess' &&
    getStepStatus(session, 'capital-place') === 'current'

  function handlePrepareMode(mode: 'globe' | 'map') {
    if (mode === 'globe') {
      void loadGlobeModule()
      return
    }

    void loadLeafletModule()
  }

  function focusStep(step: DailyStep, scrollTarget: 'panel' | 'map' = 'panel') {
    setActiveStep(step)
    setPendingScrollStep(step)
    setPendingScrollTarget(scrollTarget)
  }

  useEffect(() => {
    const stepOneSuccess =
      session.mainRound.status === 'revealed' &&
      session.mainRound.feedback?.inside === true
    const stepThreeSuccess =
      session.bonusRounds.capitalPlace.status === 'answered' &&
      (session.bonusRounds.capitalPlace.accuracyPercent ?? -1) >= 85

    if (!hasMountedCelebrationRef.current) {
      hasMountedCelebrationRef.current = true
      previousStepOneSuccessRef.current = stepOneSuccess
      previousStepThreeSuccessRef.current = stepThreeSuccess
      return
    }

    if (
      (stepOneSuccess && !previousStepOneSuccessRef.current) ||
      (stepThreeSuccess && !previousStepThreeSuccessRef.current)
    ) {
      setCelebrationBurstId(Date.now())
    }

    previousStepOneSuccessRef.current = stepOneSuccess
    previousStepThreeSuccessRef.current = stepThreeSuccess
  }, [
    session.mainRound.status,
    session.mainRound.feedback?.inside,
    session.bonusRounds.capitalPlace.status,
    session.bonusRounds.capitalPlace.accuracyPercent,
  ])

  useEffect(() => {
    if (!hasGuessedToday) {
      return
    }

    const nextSuggestedStep = session.ui.activeStep

    setActiveStep((current) => {
      if (current === nextSuggestedStep) {
        return current
      }

      if (getStepStatus(session, nextSuggestedStep) !== 'current') {
        return current
      }

      if (getStepStatus(session, current) !== 'locked') {
        return current
      }

      setPendingScrollStep(nextSuggestedStep)
      setPendingScrollTarget(
        nextSuggestedStep === 'capital-place' ? 'map' : 'panel',
      )

      return nextSuggestedStep
    })
  }, [hasGuessedToday, session, session.ui.activeStep])

  return (
    <div className="game-screen">
      <CelebrationBurst
        burstId={celebrationBurstId}
        onComplete={() => setCelebrationBurstId(null)}
      />
      <header className="app-header">
        <div className="brand-lockup">
          <img
            src="/atlasguess-logo.svg"
            alt="AtlasGuess logo"
            className="brand-logo"
            width="72"
            height="72"
          />
          <div className="header-copy">
            <p className="eyebrow">{t('Daily Geography Game')}</p>
            <h1 className="brand">AtlasGuess</h1>
            <p className="brand-note">{t('Cartographic daily challenge')}</p>
          </div>
        </div>
        <div className="header-actions">
          <div className="header-preferences">
            <LanguageSwitcher compact />
            <ViewToggle
              mode={viewMode}
              onModeChange={setViewMode}
              onPrepareMode={handlePrepareMode}
            />
          </div>
          {hasGuessedToday ? (
            <DailyStepNav
              session={session}
              activeStep={activeStep}
              onStepChange={setActiveStep}
            />
          ) : null}
        </div>
      </header>

      <GamePrompt
        hasGuessedToday={hasGuessedToday}
        isChallengeLoading={isSessionLoading}
        challengeErrorMessage={challengeErrorMessage}
        targetCountry={targetCountry}
        targetCountryIso2={targetCountryIso2}
      />

      <section className="play-layout">
        {needsPreferenceConsent ? (
          <PreferenceConsentPrompt
            onAccept={acceptPreferenceStorage}
            onDecline={declinePreferenceStorage}
          />
        ) : null}
        {!showBonusRecap ? (
          <div className="play-stage" id="play-stage">
            {showCapitalPlacementViewport ? (
              <InteractionViewport
                mode="map"
                disabled={
                  session.bonusRounds.capitalPlace.status === 'answered' ||
                  session.bonusRounds.capitalPlace.status === 'skipped' ||
                  session.bonusRounds.capitalPlace.status === 'locked'
                }
                hasSelection={
                  session.bonusRounds.capitalPlace.draftPoint !== null
                }
                isSubmittingGuess={
                  session.bonusRounds.capitalPlace.status === 'submitting'
                }
                ariaLabel="Capital placement map"
                surfaceLabelOverride="Capital map"
                statusLabelOverride={
                  session.bonusRounds.capitalPlace.status === 'locked'
                    ? 'Unlocks after capital challenge'
                    : undefined
                }
                lockedLabel="Placement locked"
                lockedActionLabel="Back to Country"
                submitLabel="Submit placement"
                submittingLabel="Submitting..."
                resetLabel="Clear point"
                onConfirmGuess={submitCapitalPlacement}
                onResetGuess={resetCapitalPlacementDraft}
                onLockedAction={() => focusStep('daily-round', 'map')}
              >
                <RendererSwitcher
                  viewMode="map"
                  disabled={
                    session.bonusRounds.capitalPlace.status === 'answered' ||
                    session.bonusRounds.capitalPlace.status === 'skipped' ||
                    session.bonusRounds.capitalPlace.status === 'locked'
                  }
                  selectedPoint={
                    session.bonusRounds.capitalPlace.guessPoint ??
                    session.bonusRounds.capitalPlace.draftPoint
                  }
                  revealPoint={session.bonusRounds.capitalPlace.actualPoint}
                  distanceKm={session.bonusRounds.capitalPlace.distanceKm}
                  revealGeometry={feedback?.targetGeometry ?? null}
                  isCorrectGuess={false}
                  targetCountry={targetCountry}
                  onGuess={setCapitalPlacementDraft}
                />
              </InteractionViewport>
            ) : (
              <InteractionViewport
                mode={viewMode}
                disabled={isMainViewportLocked}
                hideActions={activeStep !== 'daily-round' && hasGuessedToday}
                hasSelection={mainSelectedPoint !== null}
                isSubmittingGuess={isSubmittingGuess}
                lockedActionLabel={lockedActionLabel}
                onConfirmGuess={handleConfirmGuess}
                onResetGuess={handleResetGuess}
                onLockedAction={
                  suggestedStep
                    ? () =>
                        focusStep(
                          suggestedStep,
                          suggestedStep === 'capital-guess' ? 'panel' : 'map',
                        )
                    : null
                }
              >
                <RendererSwitcher
                  viewMode={viewMode}
                  disabled={isMainViewportLocked}
                  selectedPoint={mainSelectedPoint}
                  revealPoint={feedback?.targetPoint ?? null}
                  distanceKm={feedback?.distanceKm ?? null}
                  revealGeometry={feedback?.targetGeometry ?? null}
                  isCorrectGuess={feedback?.inside ?? false}
                  targetCountry={targetCountry}
                  onGuess={setMainSelectedPoint}
                />
              </InteractionViewport>
            )}
          </div>
        ) : null}

        <div className="info-stack">
          {!showBonusRecap && activeStep === 'daily-round' ? (
            <div id={getStepPanelId('daily-round')}>
              <MainRoundSummary
                dayKey={dayKey}
                session={session}
                errorMessage={errorMessage}
              />
              {suggestedStepLabel
                ? renderNextStepReadyCue(t, suggestedStepLabel)
                : null}
            </div>
          ) : null}

          {hasGuessedToday ? (
            <>
              {!showBonusRecap &&
              activeStep === 'capital-guess' &&
              (session.bonusRounds.capitalGuess.status !== 'locked' ||
                session.bonusRounds.capitalGuess.correctAnswer) ? (
                <div id={getStepPanelId('capital-guess')}>
                  <CapitalGuessCard
                    countryName={targetCountry}
                    round={session.bonusRounds.capitalGuess}
                    onDraftChange={setCapitalGuessDraft}
                    onSubmit={submitCapitalGuess}
                    onSkip={skipCapitalGuess}
                    resolvedActionLabel={
                      canJumpToCapitalPlacement
                        ? '↑ Jump to step 3 ↑'
                        : undefined
                    }
                    onResolvedAction={
                      canJumpToCapitalPlacement
                        ? () => focusStep('capital-place', 'map')
                        : null
                    }
                  />
                </div>
              ) : null}
              {!showBonusRecap &&
              activeStep === 'capital-place' &&
              (session.bonusRounds.capitalPlace.status !== 'locked' ||
                session.bonusRounds.capitalPlace.actualPoint) ? (
                <div id={getStepPanelId('capital-place')}>
                  <CapitalPlacementCard
                    countryName={targetCountry}
                    round={session.bonusRounds.capitalPlace}
                    onSubmit={submitCapitalPlacement}
                    onSkip={skipCapitalPlacement}
                    resolvedActionLabel={
                      suggestedStep === 'flag' ? t('Jump to step 4') : undefined
                    }
                    onResolvedAction={
                      suggestedStep === 'flag'
                        ? () => focusStep('flag', 'panel')
                        : null
                    }
                  />
                  {suggestedStep === 'flag' && suggestedStepLabel
                    ? renderNextStepReadyCue(t, suggestedStepLabel)
                    : null}
                </div>
              ) : null}
              {!showBonusRecap &&
              activeStep === 'flag' &&
              session.bonusRounds.flag.status !== 'locked' ? (
                <div id={getStepPanelId('flag')}>
                  <FlagChallengeCard
                    countryName={targetCountry}
                    round={session.bonusRounds.flag}
                    onDraftChange={setFlagDraft}
                    onSubmit={submitFlagAnswer}
                    onSkip={skipFlag}
                    resolvedActionLabel={
                      !showBonusRecap &&
                      session.phase === 'revealed-bonus-complete'
                        ? t('Recap the results')
                        : undefined
                    }
                    onResolvedAction={
                      !showBonusRecap &&
                      session.phase === 'revealed-bonus-complete'
                        ? () => setShowBonusRecap(true)
                        : null
                    }
                  />
                </div>
              ) : null}
              {showBonusRecap ? (
                <BonusResultsSummary session={session} />
              ) : null}
            </>
          ) : null}

          {hasGuessedToday &&
          session.bonusRounds.capitalGuess.status === 'locked' &&
          session.bonusRounds.capitalPlace.status === 'locked' &&
          session.bonusRounds.flag.status === 'locked' ? (
            <section className="info-card detail-card">
              <p className="detail-label">{t('Bonus rounds')}</p>
              <p className="detail-value detail-value-soft">
                {t(
                  'Bonus data is not available for this country yet. The daily result still remains final.',
                )}
              </p>
            </section>
          ) : null}

          {pointForPanel && !hasGuessedToday ? (
            <section className="info-card detail-card">
              <p className="detail-label">{t('Current pin')}</p>
              <p className="detail-value">
                {pointForPanel.lat.toFixed(2)}°, {pointForPanel.lng.toFixed(2)}°
              </p>
            </section>
          ) : null}
        </div>
      </section>
    </div>
  )
}
