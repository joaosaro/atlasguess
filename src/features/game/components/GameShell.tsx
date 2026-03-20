import { useClientUserId } from '../hooks/useClientUserId'
import { useDevCountryOverride } from '../hooks/useDevCountryOverride'
import { useGameSession } from '../hooks/useGameSession'
import { useViewPreference } from '../hooks/useViewPreference'
import { getStatusPillModels, getViewportActionModel } from '../lib/presentation'
import { GuessSummaryPanel } from './GuessSummaryPanel'
import { GlobeView } from './GlobeView'
import { InteractionViewport } from './InteractionViewport'
import { MapView } from './MapView'
import { ViewToggle } from './ViewToggle'

function iso2ToFlagEmoji(iso2: string): string {
  return iso2
    .toUpperCase()
    .replace(/./g, (char) => String.fromCodePoint(127397 + char.charCodeAt(0)))
}

export function GameShell() {
  const clientUserId = useClientUserId()
  const { viewMode, setViewMode } = useViewPreference()
  const { isDev, overrideIso2, setOverrideIso2, countryOptions } =
    useDevCountryOverride()
  const {
    dayKey,
    feedback,
    selectedPoint,
    pointForPanel,
    hasGuessedToday,
    isGuessConfirmed,
    isSubmittingGuess,
    isChallengeLoading,
    targetCountry,
    targetCountryIso2,
    setSelectedPoint,
    handleConfirmGuess,
    handleResetGuess,
  } = useGameSession({
    clientUserId,
    viewMode,
    overrideIso2,
  })

  const targetCountryFlag = iso2ToFlagEmoji(targetCountryIso2)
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
    <main className="app-page">
      <div className="app-frame">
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

        <section className="guess-prompt" aria-label="Current question">
          <div className="prompt-ornament" aria-hidden="true">
            <span className="prompt-ornament-line" />
            <span className="prompt-ornament-dot" />
            <span className="prompt-ornament-line" />
          </div>
          <p className="prompt-kicker">Today&apos;s Question</p>
          <p className="prompt-question">
            Where is{' '}
            {isChallengeLoading ? (
              <>
                <span
                  className="prompt-loading-block prompt-loading-flag"
                  aria-hidden="true"
                />
                <span
                  className="prompt-loading-block prompt-loading-country"
                  aria-hidden="true"
                />
              </>
            ) : (
              <>
                {targetCountryIso2 ? (
                  <span className="prompt-flag">{targetCountryFlag}</span>
                ) : null}{' '}
                <span className="prompt-country">{targetCountry}</span>
              </>
            )}
            ?
          </p>
          <p className="prompt-help">
            {hasGuessedToday
              ? 'Your guess is locked. Come back after your next 04:00 local reset.'
              : 'Place one pin on the globe or map, then lock in your only guess for today.'}
          </p>
        </section>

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
              {viewMode === 'globe' ? (
                <GlobeView
                  disabled={isInteractionLocked}
                  selectedPoint={selectedPoint}
                  revealPoint={feedback?.targetPoint ?? null}
                  distanceKm={feedback?.distanceKm ?? null}
                  revealGeometry={feedback?.targetGeometry ?? null}
                  onGuess={setSelectedPoint}
                />
              ) : (
                <MapView
                  disabled={isInteractionLocked}
                  selectedPoint={selectedPoint}
                  revealPoint={feedback?.targetPoint ?? null}
                  distanceKm={feedback?.distanceKm ?? null}
                  revealGeometry={feedback?.targetGeometry ?? null}
                  onGuess={setSelectedPoint}
                />
              )}
            </InteractionViewport>
          </div>

          <GuessSummaryPanel
            dayKey={dayKey}
            feedback={feedback}
            selectedPoint={pointForPanel}
            isGuessConfirmed={isGuessConfirmed}
            statusPills={statusPills}
          />
        </section>

        {isDev ? (
          <section className="dev-country-override">
            <label className="dev-country-label" htmlFor="dev-country-select">
              Dev target override
            </label>
            <select
              id="dev-country-select"
              className="dev-country-select"
              value={overrideIso2}
              onChange={(event) => setOverrideIso2(event.target.value)}
            >
              <option value="">Daily target</option>
              {countryOptions.map((country) => (
                <option key={country.iso2} value={country.iso2}>
                  {country.name}
                </option>
              ))}
            </select>
          </section>
        ) : null}
      </div>
    </main>
  )
}
