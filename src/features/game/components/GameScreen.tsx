import { useEffect, useMemo, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { BrandMark } from '../../../components/BrandMark'
import { LanguageSwitcher } from '../../../components/LanguageSwitcher'
import { ThemeToggle } from '../../../components/ThemeToggle'
import { ToggleGroup } from '../../../components/ui/ToggleGroup'
import { useDailySession } from '../hooks/useDailySession'
import { useMapBordersPreference } from '../hooks/useMapBordersPreference'
import { useRailLayout } from '../hooks/useRailLayout'
import { formatGeoPointLabel } from '../lib/presentation'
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
import { ViewportActions } from './ViewportActions'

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
  const { t, i18n } = useTranslation()
  const isRailLayout = useRailLayout()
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

  const dayLabel = useMemo(() => {
    const date = new Date(`${dayKey}T12:00:00`)

    if (Number.isNaN(date.getTime())) {
      return null
    }

    try {
      return new Intl.DateTimeFormat(i18n.language, {
        weekday: 'short',
        day: 'numeric',
        month: 'short',
      }).format(date)
    } catch {
      return dayKey
    }
  }, [dayKey, i18n.language])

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

  const bordersControl = (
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
  )

  function renderCountryStep() {
    return (
      <>
        <div className="play-question">
          <GamePrompt
            hasGuessedToday={hasGuessedToday}
            isChallengeLoading={isSessionLoading}
            challengeErrorMessage={challengeErrorMessage}
            targetCountry={targetCountry}
            targetCountryIso2={targetCountryIso2}
          />
        </div>

        <div className="play-stage" id="play-stage">
          <InteractionViewport
            mode="map"
            disabled={isMainViewportLocked}
            controls={bordersControl}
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

        <div className="play-details">
          <MainRoundSummary session={session} errorMessage={errorMessage} />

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

          <ViewportActions
            disabled={isMainViewportLocked}
            hasSelection={mainSelectedPoint !== null}
            isSubmittingGuess={isSubmittingGuess}
            pointLabel={
              pointForPanel && !hasGuessedToday
                ? formatGeoPointLabel(pointForPanel)
                : null
            }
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
          />
        </div>
      </>
    )
  }

  function renderCountryResult() {
    return (
      <div className="play-details">
        <MainRoundSummary session={session} errorMessage={errorMessage} />
      </div>
    )
  }

  function renderCapitalGuessStep() {
    return (
      <>
        <div className="play-stage play-stage-card">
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
        {renderCountryResult()}
      </>
    )
  }

  function renderCapitalPlacementStep() {
    const placementRound = session.bonusRounds.capitalPlace
    const placementDisabled =
      isCapitalPlacementResolved || capitalPlacementStatus === 'locked'

    return (
      <>
        <div className="play-stage" id="play-stage">
          <InteractionViewport
            mode="map"
            disabled={placementDisabled}
            statusLabel={
              capitalPlacementStatus === 'locked'
                ? 'Unlocks after capital challenge'
                : undefined
            }
            controls={bordersControl}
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

        <div className="play-details">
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
      </>
    )
  }

  function renderFlagStep() {
    return (
      <>
        <div className="play-stage play-stage-card">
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
        {renderCountryResult()}
      </>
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

  const stepKind =
    showBonusRecap || activeStep === 'capital-guess' || activeStep === 'flag'
      ? 'card'
      : 'map'

  return (
    <div className="game-screen">
      <CelebrationBurst
        burstId={celebrationBurstId}
        onComplete={() => setCelebrationBurstId(null)}
      />
      <header className="app-topbar">
        <div className="topbar-brand">
          <BrandMark className="brand-logo" />
          <h1 className="brand">AtlasGuess</h1>
        </div>
        <div className="topbar-actions">
          {dayLabel ? (
            <time className="topbar-date" dateTime={dayKey}>
              {dayLabel}
            </time>
          ) : null}
          <ThemeToggle />
          <LanguageSwitcher compact />
        </div>
      </header>

      <div className="play-layout" data-step-kind={stepKind}>
        <DailyStepNav
          session={session}
          activeStep={activeStep}
          onStepChange={selectStep}
          orientation={isRailLayout ? 'vertical' : 'horizontal'}
        />

        {showBonusRecap ? (
          <div className="daily-step-panel daily-step-recap">
            <div className="play-stage play-stage-card">
              <BonusResultsSummary session={session} />
            </div>
            {renderCountryResult()}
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
    </div>
  )
}
