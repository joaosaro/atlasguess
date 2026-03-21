import { useClientUserId } from '../hooks/useClientUserId'
import { useGameSession } from '../hooks/useGameSession'
import { useViewPreference } from '../hooks/useViewPreference'
import { getStatusPillModels, getViewportActionModel } from '../lib/presentation'
import { GuessSummaryPanel } from './GuessSummaryPanel'
import { GamePrompt } from './GamePrompt'
import { InteractionViewport } from './InteractionViewport'
import { RendererSwitcher } from './RendererSwitcher'
import { ViewToggle } from './ViewToggle'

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

  const isInteractionLocked = hasGuessedToday
  const viewportAction = getViewportActionModel({
    feedback,
    selectedPoint,
    pointForPanel,
    hasGuessedToday,
  })
  const statusPills = getStatusPillModels({
    feedback,
    selectedPoint,
    hasGuessedToday,
  })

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
        <ViewToggle mode={viewMode} onModeChange={setViewMode} />
      </header>

      <GamePrompt
        hasGuessedToday={hasGuessedToday}
        isChallengeLoading={isChallengeLoading}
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
          errorMessage={errorMessage}
          statusPills={statusPills}
        />
      </section>
    </>
  )
}
