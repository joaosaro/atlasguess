import { useEffect } from 'react'
import { useClientUserId } from '../hooks/useClientUserId'
import { useGameSession } from '../hooks/useGameSession'
import { useViewPreference } from '../hooks/useViewPreference'
import { getStatusPillModels, getViewportActionModel } from '../lib/presentation'
import { GuessSummaryPanel } from './GuessSummaryPanel'
import { GamePrompt } from './GamePrompt'
import { InteractionViewport } from './InteractionViewport'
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
  const clientUserId = useClientUserId({ persist })
  const { viewMode, setViewMode } = useViewPreference({ persist })
  const {
    dayKey,
    feedback,
    selectedPoint,
    pointForPanel,
    hasGuessedToday,
    isGuessConfirmed,
    isSubmittingGuess,
    isChallengeLoading,
    errorMessage,
    isGuessStatusLoading,
    challengeErrorMessage,
    targetCountry,
    targetCountryIso2,
    setSelectedPoint,
    handleConfirmGuess,
    handleResetGuess,
  } = useGameSession({
    clientUserId,
    viewMode,
    persist,
    overrideIso2,
  })

  const viewportAction = getViewportActionModel({
    feedback,
    selectedPoint,
    pointForPanel,
    hasGuessedToday,
    isChallengeLoading,
    isGuessStatusLoading,
    challengeErrorMessage,
  })
  const statusPills = getStatusPillModels({
    feedback,
    selectedPoint,
    hasGuessedToday,
    isChallengeLoading,
    isGuessStatusLoading,
    challengeErrorMessage,
  })
  const isInteractionUnavailable = Boolean(challengeErrorMessage)
  const isInteractionBooting = isChallengeLoading || isGuessStatusLoading
  const isInteractionLocked = hasGuessedToday || isInteractionUnavailable || isInteractionBooting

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
        <ViewToggle
          mode={viewMode}
          onModeChange={setViewMode}
          onPrepareMode={handlePrepareMode}
        />
      </header>

      <GamePrompt
        hasGuessedToday={hasGuessedToday}
        isChallengeLoading={isChallengeLoading}
        challengeErrorMessage={challengeErrorMessage}
        targetCountry={targetCountry}
        targetCountryIso2={targetCountryIso2}
      />

      <section className="play-layout">
        <div className="play-stage">
          <InteractionViewport
            mode={viewMode}
            disabled={isInteractionLocked}
            hasSelection={selectedPoint !== null}
            actionTitle={viewportAction.title}
            actionBody={viewportAction.body}
            isSubmittingGuess={isSubmittingGuess}
            onConfirmGuess={handleConfirmGuess}
            onResetGuess={handleResetGuess}
          >
            <RendererSwitcher
              viewMode={viewMode}
              disabled={isInteractionLocked}
              selectedPoint={selectedPoint}
              revealPoint={feedback?.targetPoint ?? null}
              distanceKm={feedback?.distanceKm ?? null}
              revealGeometry={feedback?.targetGeometry ?? null}
              isCorrectGuess={feedback?.inside ?? false}
              targetCountry={targetCountry}
              onGuess={setSelectedPoint}
            />
          </InteractionViewport>
        </div>

        <GuessSummaryPanel
          dayKey={dayKey}
          feedback={feedback}
          selectedPoint={pointForPanel}
          isGuessConfirmed={isGuessConfirmed}
          isChallengeLoading={isChallengeLoading}
          isGuessStatusLoading={isGuessStatusLoading}
          challengeErrorMessage={challengeErrorMessage}
          errorMessage={errorMessage}
          statusPills={statusPills}
        />
      </section>
    </>
  )
}
