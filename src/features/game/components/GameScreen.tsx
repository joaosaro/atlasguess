import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { BrandMark } from '../../../components/BrandMark'
import { LanguageSwitcher } from '../../../components/LanguageSwitcher'
import { ThemeToggle } from '../../../components/ThemeToggle'
import { ToggleGroup } from '../../../components/ui/ToggleGroup'
import { useDailySession } from '../hooks/useDailySession'
import { useMapBordersPreference } from '../hooks/useMapBordersPreference'
import { loadLeafletModule } from '../lib/rendererModules'
import type { DailySessionState, DailyStep } from '../types'
import { BonusResultsSummary } from './BonusResultsSummary'
import { CapitalGuessCard } from './CapitalGuessCard'
import { CapitalPlacementCard } from './CapitalPlacementCard'
import { CelebrationBurst } from './CelebrationBurst'
import { DailyStepNav, getStepStatus } from './DailyStepNav'
import { FlagChallengeCard } from './FlagChallengeCard'
import { GamePrompt } from './GamePrompt'
import { InteractionViewport } from './InteractionViewport'
import { MainRoundSummary } from './MainRoundSummary'
import { MapView } from './MapView'

interface GameScreenProps {
  persist?: boolean
  overrideIso2?: string | null
  resetNonce?: number
}

function getStepPanelId(step: DailyStep): string {
  return `daily-step-panel-${step}`
}

function getStepTabId(step: DailyStep): string {
  return `daily-step-tab-${step}`
}

function getRestoredStep(
  session: DailySessionState,
  hasGuessedToday: boolean,
): DailyStep {
  if (!hasGuessedToday) {
    return 'daily-round'
  }

  if (session.phase === 'revealed-bonus-complete') {
    return 'flag'
  }

  if (getStepStatus(session, session.ui.activeStep) !== 'locked') {
    return session.ui.activeStep
  }

  const firstReachableStep = (
    ['daily-round', 'capital-guess', 'capital-place', 'flag'] as DailyStep[]
  ).find((step) => getStepStatus(session, step) !== 'locked')

  return firstReachableStep ?? 'daily-round'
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
  const [pendingPanelFocus, setPendingPanelFocus] = useState<DailyStep | null>(
    null,
  )
  const initializedDayKeyRef = useRef<string | null>(null)
  const previousHasGuessedRef = useRef(false)
  const { borders, showBorders, setBorders } = useMapBordersPreference({
    persist,
  })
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
    viewMode: 'map',
    persist,
    overrideIso2,
    resetNonce,
  })
  useEffect(() => {
    if (typeof window === 'undefined') {
      return
    }

    const preloadMap = () => {
      void loadLeafletModule()
    }

    if (typeof window.requestIdleCallback === 'function') {
      const idleId = window.requestIdleCallback(preloadMap, {
        timeout: 800,
      })

      return () => window.cancelIdleCallback(idleId)
    }

    const timeoutId = globalThis.setTimeout(preloadMap, 250)
    return () => globalThis.clearTimeout(timeoutId)
  }, [])

  useEffect(() => {
    if (session.phase !== 'revealed-bonus-complete') {
      setShowBonusRecap(false)
    }
  }, [dayKey, session.phase])

  useEffect(() => {
    if (isSessionLoading) {
      return
    }

    const isFirstStateForDay = initializedDayKeyRef.current !== dayKey

    if (isFirstStateForDay) {
      initializedDayKeyRef.current = dayKey
      previousHasGuessedRef.current = hasGuessedToday
      setActiveStep(getRestoredStep(session, hasGuessedToday))
      setShowBonusRecap(false)
      return
    }

    if (!previousHasGuessedRef.current && hasGuessedToday) {
      setActiveStep('daily-round')
      setShowBonusRecap(false)
    } else {
      setActiveStep((current) =>
        getStepStatus(session, current) === 'locked'
          ? getRestoredStep(session, hasGuessedToday)
          : current,
      )
    }

    previousHasGuessedRef.current = hasGuessedToday
  }, [
    dayKey,
    hasGuessedToday,
    isSessionLoading,
    session,
    session.phase,
    session.ui.activeStep,
  ])

  useEffect(() => {
    if (!pendingPanelFocus || activeStep !== pendingPanelFocus) {
      return
    }

    document
      .getElementById(getStepPanelId(activeStep))
      ?.focus({ preventScroll: true })
    setPendingPanelFocus(null)
  }, [activeStep, pendingPanelFocus])

  const hasMountedCelebrationRef = useRef(false)
  const previousStepOneSuccessRef = useRef(false)
  const previousStepThreeSuccessRef = useRef(false)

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

  const isMainViewportLocked =
    hasGuessedToday || Boolean(challengeErrorMessage) || isSessionLoading
  const capitalGuessStatus = session.bonusRounds.capitalGuess.status
  const capitalPlacementStatus = session.bonusRounds.capitalPlace.status
  const flagStatus = session.bonusRounds.flag.status
  const isCapitalGuessResolved =
    capitalGuessStatus === 'answered' || capitalGuessStatus === 'skipped'
  const isCapitalPlacementResolved =
    capitalPlacementStatus === 'answered' ||
    capitalPlacementStatus === 'skipped'
  const isFlagResolved = flagStatus === 'answered' || flagStatus === 'skipped'
  const canContinueToCapital =
    hasGuessedToday && getStepStatus(session, 'capital-guess') !== 'locked'
  const canContinueToCapitalPlacement =
    isCapitalGuessResolved &&
    getStepStatus(session, 'capital-place') !== 'locked'
  const canContinueToFlag =
    isCapitalPlacementResolved && getStepStatus(session, 'flag') !== 'locked'

  function selectStep(step: DailyStep, focusPanel = false) {
    if (getStepStatus(session, step) === 'locked') {
      return
    }

    setShowBonusRecap(false)
    setActiveStep(step)

    if (focusPanel) {
      setPendingPanelFocus(step)
    }
  }

  function showResults() {
    setShowBonusRecap(true)
  }

  function renderCountryStep() {
    return (
      <>
        <GamePrompt
          hasGuessedToday={hasGuessedToday}
          isChallengeLoading={isSessionLoading}
          challengeErrorMessage={challengeErrorMessage}
          targetCountry={targetCountry}
          targetCountryIso2={targetCountryIso2}
        />
        <div className="daily-step-content">
          <div className="play-stage" id="play-stage">
            <InteractionViewport
              mode="map"
              disabled={isMainViewportLocked}
              hasSelection={mainSelectedPoint !== null}
              isSubmittingGuess={isSubmittingGuess}
              lockedActionLabel={
                canContinueToCapital ? t('Continue to Capital') : undefined
              }
              onConfirmGuess={handleConfirmGuess}
              onResetGuess={handleResetGuess}
              onLockedAction={
                canContinueToCapital
                  ? () => selectStep('capital-guess', true)
                  : null
              }
            >
              <MapView
                disabled={isMainViewportLocked}
                selectedPoint={mainSelectedPoint}
                revealPoint={feedback?.targetPoint ?? null}
                focusGeometry={feedback?.targetGeometry ?? null}
                showBorders={showBorders}
                distanceKm={feedback?.distanceKm ?? null}
                revealGeometry={feedback?.targetGeometry ?? null}
                isCorrectGuess={feedback?.inside ?? false}
                targetCountry={targetCountry}
                onGuess={setMainSelectedPoint}
              />
            </InteractionViewport>
          </div>

          <div className="info-stack">
            <MainRoundSummary
              dayKey={dayKey}
              session={session}
              errorMessage={errorMessage}
            />

            {hasGuessedToday &&
            capitalGuessStatus === 'locked' &&
            capitalPlacementStatus === 'locked' &&
            flagStatus === 'locked' ? (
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
                  {pointForPanel.lat.toFixed(2)}°,
                  {` ${pointForPanel.lng.toFixed(2)}°`}
                </p>
              </section>
            ) : null}
          </div>
        </div>
      </>
    )
  }

  function renderCapitalGuessStep() {
    return (
      <div className="daily-step-content daily-step-content-card">
        <div className="info-stack">
          <CapitalGuessCard
            countryName={targetCountry}
            round={session.bonusRounds.capitalGuess}
            onDraftChange={setCapitalGuessDraft}
            onSubmit={submitCapitalGuess}
            onSkip={skipCapitalGuess}
            resolvedActionLabel={
              canContinueToCapitalPlacement
                ? t('Continue to Place It')
                : undefined
            }
            onResolvedAction={
              canContinueToCapitalPlacement
                ? () => selectStep('capital-place', true)
                : null
            }
          />
        </div>
      </div>
    )
  }

  function renderCapitalPlacementStep() {
    const placementRound = session.bonusRounds.capitalPlace
    const placementDisabled =
      isCapitalPlacementResolved || capitalPlacementStatus === 'locked'

    return (
      <div className="daily-step-content">
        <div className="play-stage" id="play-stage">
          <InteractionViewport
            mode="map"
            disabled={placementDisabled}
            hideActions={placementDisabled}
            hasSelection={placementRound.draftPoint !== null}
            isSubmittingGuess={capitalPlacementStatus === 'submitting'}
            statusLabelOverride={
              capitalPlacementStatus === 'locked'
                ? 'Unlocks after capital challenge'
                : undefined
            }
            lockedLabel="Placement locked"
            submitLabel="Submit placement"
            submittingLabel="Submitting..."
            resetLabel="Clear point"
            onConfirmGuess={submitCapitalPlacement}
            onResetGuess={resetCapitalPlacementDraft}
          >
            <MapView
              disabled={placementDisabled}
              selectedPoint={
                placementRound.guessPoint ?? placementRound.draftPoint
              }
              revealPoint={placementRound.actualPoint}
              focusGeometry={feedback?.targetGeometry ?? null}
              showBorders={showBorders}
              distanceKm={placementRound.distanceKm}
              revealGeometry={feedback?.targetGeometry ?? null}
              isCorrectGuess={false}
              targetCountry={targetCountry}
              onGuess={setCapitalPlacementDraft}
            />
          </InteractionViewport>
        </div>

        <div className="info-stack">
          <CapitalPlacementCard
            countryName={targetCountry}
            round={placementRound}
            onSubmit={submitCapitalPlacement}
            onSkip={skipCapitalPlacement}
            resolvedActionLabel={
              canContinueToFlag ? t('Continue to Flag') : undefined
            }
            onResolvedAction={
              canContinueToFlag ? () => selectStep('flag', true) : null
            }
          />
        </div>
      </div>
    )
  }

  function renderFlagStep() {
    return (
      <div className="daily-step-content daily-step-content-card">
        <div className="info-stack">
          <FlagChallengeCard
            countryName={targetCountry}
            round={session.bonusRounds.flag}
            onDraftChange={setFlagDraft}
            onSubmit={submitFlagAnswer}
            onSkip={skipFlag}
            resolvedActionLabel={isFlagResolved ? t('View results') : undefined}
            onResolvedAction={isFlagResolved ? showResults : null}
          />
        </div>
      </div>
    )
  }

  function renderActiveStep() {
    if (activeStep === 'capital-guess') {
      return renderCapitalGuessStep()
    }

    if (activeStep === 'capital-place') {
      return renderCapitalPlacementStep()
    }

    if (activeStep === 'flag') {
      return renderFlagStep()
    }

    return renderCountryStep()
  }

  return (
    <div className="game-screen">
      <CelebrationBurst
        burstId={celebrationBurstId}
        onComplete={() => setCelebrationBurstId(null)}
      />
      <header className="app-header">
        <div className="brand-lockup">
          <BrandMark className="brand-logo" />
          <div className="header-copy">
            <p className="eyebrow">{t('Daily Geography Game')}</p>
            <h1 className="brand">AtlasGuess</h1>
            <p className="brand-note">{t('Cartographic daily challenge')}</p>
          </div>
        </div>
        <div className="header-actions">
          <div className="header-preferences">
            <div className="map-borders-preference">
              <span className="map-borders-label">{t('Map borders')}</span>
              <ToggleGroup
                label={t('Map borders')}
                value={borders}
                options={[
                  { value: 'on', label: t('On') },
                  { value: 'off', label: t('Off') },
                ]}
                size="sm"
                onChange={setBorders}
              />
            </div>
            <ThemeToggle />
            <LanguageSwitcher compact />
          </div>
        </div>
      </header>

      <DailyStepNav
        session={session}
        activeStep={activeStep}
        onStepChange={selectStep}
      />

      {showBonusRecap ? (
        <div className="daily-step-panel daily-step-recap">
          <BonusResultsSummary session={session} />
        </div>
      ) : (
        <section
          id={getStepPanelId(activeStep)}
          className="daily-step-panel"
          role="tabpanel"
          aria-labelledby={getStepTabId(activeStep)}
          tabIndex={-1}
        >
          {renderActiveStep()}
        </section>
      )}
    </div>
  )
}
