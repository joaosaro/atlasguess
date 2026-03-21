import { useEffect, useState } from 'react'
import { useClientUserId } from '../hooks/useClientUserId'
import { useDailySession } from '../hooks/useDailySession'
import { useViewPreference } from '../hooks/useViewPreference'
import type { DailyStep } from '../types'
import { BonusResultsSummary } from './BonusResultsSummary'
import { CapitalGuessCard } from './CapitalGuessCard'
import { CapitalPlacementCard } from './CapitalPlacementCard'
import { DailyStepNav, getStepStatus } from './DailyStepNav'
import { GamePrompt } from './GamePrompt'
import { InteractionViewport } from './InteractionViewport'
import { MainRoundSummary } from './MainRoundSummary'
import { RendererSwitcher } from './RendererSwitcher'
import { ViewToggle } from './ViewToggle'
import { loadGlobeView, loadMapView } from './rendererLoaders'

interface GameScreenProps {
  persist?: boolean
  overrideIso2?: string | null
}

export function GameScreen({
  persist = true,
  overrideIso2,
}: GameScreenProps) {
  const [activeStep, setActiveStep] = useState<DailyStep>('daily-round')
  const clientUserId = useClientUserId({ persist })
  const { viewMode, setViewMode } = useViewPreference({ persist })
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
  } = useDailySession({
    clientUserId,
    viewMode,
    persist,
    overrideIso2,
  })

  useEffect(() => {
    if (typeof window === 'undefined') {
      return
    }

    const preloadCurrentMode = () => {
      if (viewMode === 'globe') {
        void loadGlobeView()
        return
      }

      void loadMapView()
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
    if (!hasGuessedToday) {
      setActiveStep('daily-round')
      return
    }

    const preferredStep = session.ui.activeStep

    setActiveStep((current) => {
      if (getStepStatus(session, current) === 'locked') {
        return preferredStep
      }

      const stepOrder: Record<DailyStep, number> = {
        'daily-round': 0,
        'capital-guess': 1,
        'capital-place': 2,
      }

      const currentStatus = getStepStatus(session, current)
      if (
        stepOrder[preferredStep] > stepOrder[current] &&
        currentStatus !== 'current'
      ) {
        return preferredStep
      }

      return current
    })
  }, [hasGuessedToday, session])

  const isMainViewportLocked =
    hasGuessedToday || Boolean(challengeErrorMessage) || isSessionLoading
  const showCapitalPlacementViewport = activeStep === 'capital-place'

  function handlePrepareMode(mode: 'globe' | 'map') {
    if (mode === 'globe') {
      void loadGlobeView()
      return
    }

    void loadMapView()
  }

  return (
    <>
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
            <p className="eyebrow">Daily Geography Game</p>
            <h1 className="brand">AtlasGuess</h1>
            <p className="brand-note">Cartographic daily challenge</p>
          </div>
        </div>
        <div className="header-actions">
          {hasGuessedToday ? (
            <DailyStepNav
              session={session}
              activeStep={activeStep}
              onStepChange={setActiveStep}
            />
          ) : null}
          <ViewToggle
            mode={viewMode}
            onModeChange={setViewMode}
            onPrepareMode={handlePrepareMode}
          />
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
        <div className="play-stage">
          {showCapitalPlacementViewport ? (
            <InteractionViewport
              mode="map"
              disabled={
                session.bonusRounds.capitalPlace.status === 'answered' ||
                session.bonusRounds.capitalPlace.status === 'skipped' ||
                session.bonusRounds.capitalPlace.status === 'locked'
              }
              hasSelection={session.bonusRounds.capitalPlace.draftPoint !== null}
              actionTitle="Capital placement"
              actionBody={
                session.bonusRounds.capitalPlace.distanceKm !== null
                  ? `Resolved at ${session.bonusRounds.capitalPlace.distanceKm.toFixed(1)} km from the capital.`
                  : 'Place one point on the 2D map, then submit or skip.'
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
              submitLabel="Submit placement"
              submittingLabel="Submitting..."
              resetLabel="Clear point"
              onConfirmGuess={submitCapitalPlacement}
              onResetGuess={resetCapitalPlacementDraft}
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
              hasSelection={mainSelectedPoint !== null}
              actionTitle={
                feedback
                  ? feedback.inside
                    ? 'Correct country found'
                    : 'Daily result locked'
                  : 'Place your only daily pin'
              }
              actionBody={
                feedback
                  ? `${feedback.distanceKm.toFixed(1)} km · ${feedback.direction} · bonus rounds below`
                  : 'Tap the globe or map, then lock your one daily guess.'
              }
              isSubmittingGuess={isSubmittingGuess}
              onConfirmGuess={handleConfirmGuess}
              onResetGuess={handleResetGuess}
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

        <div className="info-stack">
          {activeStep === 'daily-round' ? (
            <div id="daily-step-panel-daily-round">
              <MainRoundSummary
                dayKey={dayKey}
                session={session}
                errorMessage={errorMessage}
              />
            </div>
          ) : null}

          {hasGuessedToday ? (
            <>
              {activeStep === 'capital-guess' &&
              (session.bonusRounds.capitalGuess.status !== 'locked' ||
                session.bonusRounds.capitalGuess.correctAnswer) ? (
                <div id="daily-step-panel-capital-guess">
                  <CapitalGuessCard
                    countryName={targetCountry}
                    round={session.bonusRounds.capitalGuess}
                    onDraftChange={setCapitalGuessDraft}
                    onSubmit={submitCapitalGuess}
                    onSkip={skipCapitalGuess}
                  />
                </div>
              ) : null}
              {activeStep === 'capital-place' &&
              (session.bonusRounds.capitalPlace.status !== 'locked' ||
                session.bonusRounds.capitalPlace.actualPoint) ? (
                <div id="daily-step-panel-capital-place">
                  <CapitalPlacementCard
                    countryName={targetCountry}
                    round={session.bonusRounds.capitalPlace}
                    onSubmit={submitCapitalPlacement}
                    onSkip={skipCapitalPlacement}
                  />
                </div>
              ) : null}
              <BonusResultsSummary session={session} />
            </>
          ) : null}

          {hasGuessedToday &&
          session.bonusRounds.capitalGuess.status === 'locked' &&
          session.bonusRounds.capitalPlace.status === 'locked' ? (
            <section className="info-card detail-card">
              <p className="detail-label">Bonus rounds</p>
              <p className="detail-value detail-value-soft">
                Bonus data is not available for this country yet. The daily result still remains final.
              </p>
            </section>
          ) : null}

          {pointForPanel && !hasGuessedToday ? (
            <section className="info-card detail-card">
              <p className="detail-label">Current pin</p>
              <p className="detail-value">
                {pointForPanel.lat.toFixed(2)}°, {pointForPanel.lng.toFixed(2)}°
              </p>
            </section>
          ) : null}
        </div>
      </section>
    </>
  )
}
