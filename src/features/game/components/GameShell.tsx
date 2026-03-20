import { useClientUserId } from '../hooks/useClientUserId'
import { useDevCountryOverride } from '../hooks/useDevCountryOverride'
import { useGameSession } from '../hooks/useGameSession'
import { useViewPreference } from '../hooks/useViewPreference'
import type { MapPoint } from '../types'
import { GlobeView } from './GlobeView'
import { InfoPanel } from './InfoPanel'
import { MapView } from './MapView'
import { ViewToggle } from './ViewToggle'

function iso2ToFlagEmoji(iso2: string): string {
  return iso2
    .toUpperCase()
    .replace(/./g, (char) => String.fromCodePoint(127397 + char.charCodeAt(0)))
}

function formatPointLabel(point: MapPoint | null): string {
  if (!point) {
    return 'Place a pin to unlock actions'
  }

  return `${point.lat.toFixed(2)}°, ${point.lng.toFixed(2)}°`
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
    isGuessStatusLoading,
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
  const isInteractionLocked = hasGuessedToday || isGuessStatusLoading
  const mobilePointLabel = formatPointLabel(pointForPanel)
  const mobileActionTitle = hasGuessedToday
    ? feedback?.inside
      ? 'Direct hit'
      : 'Guess locked for today'
    : selectedPoint
      ? 'Pin ready to submit'
      : 'Place a pin'
  const mobileActionBody = hasGuessedToday
    ? feedback
      ? feedback.inside
        ? `${feedback.distanceKm.toFixed(1)} km · ${feedback.direction} · new round after 04:00 local`
        : `${feedback.distanceKm.toFixed(1)} km ${feedback.direction} of the target · new round after 04:00 local`
      : 'A new round opens after your next 04:00 local reset.'
    : selectedPoint
      ? mobilePointLabel
      : 'Tap the globe or map. Your confirm controls stay docked here.'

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
            {viewMode === 'globe' ? (
              <GlobeView
                disabled={isInteractionLocked}
                selectedPoint={selectedPoint}
                revealPoint={feedback?.targetPoint ?? null}
                distanceKm={feedback?.distanceKm ?? null}
                isCorrect={feedback?.inside ?? null}
                revealGeometry={feedback?.targetGeometry ?? null}
                onGuess={setSelectedPoint}
              />
            ) : (
              <MapView
                disabled={isInteractionLocked}
                selectedPoint={selectedPoint}
                revealPoint={feedback?.targetPoint ?? null}
                distanceKm={feedback?.distanceKm ?? null}
                isCorrect={feedback?.inside ?? null}
                revealGeometry={feedback?.targetGeometry ?? null}
                onGuess={setSelectedPoint}
              />
            )}

            <section
              className="desktop-action-bar"
              aria-label="Desktop guess actions"
            >
              {hasGuessedToday ? (
                <button type="button" className="cta-button" disabled>
                  Guess locked
                </button>
              ) : (
                <div className="desktop-action-buttons">
                  <button
                    type="button"
                    className="cta-button cta-button-secondary"
                    onClick={handleResetGuess}
                    disabled={
                      !selectedPoint || isSubmittingGuess || isGuessStatusLoading
                    }
                  >
                    Clear pin
                  </button>
                  <button
                    type="button"
                    className="cta-button"
                    onClick={handleConfirmGuess}
                    disabled={
                      !selectedPoint || isSubmittingGuess || isGuessStatusLoading
                    }
                  >
                    {isSubmittingGuess ? 'Locking...' : 'Lock my guess'}
                  </button>
                </div>
              )}
            </section>
          </div>

          <InfoPanel
            dayKey={dayKey}
            feedback={feedback}
            selectedPoint={pointForPanel}
            isGuessConfirmed={isGuessConfirmed}
            isSubmittingGuess={isSubmittingGuess}
            onConfirmGuess={handleConfirmGuess}
            onResetGuess={handleResetGuess}
            statusItems={[
              'Today only',
              hasGuessedToday ? 'Locked for today' : 'One guess available',
              feedback
                ? feedback.inside
                  ? 'Inside target'
                  : 'Outside target'
                : selectedPoint
                  ? 'Pin ready'
                  : 'Awaiting pin',
            ]}
          />
        </section>

        <section
          className="mobile-action-bar"
          aria-label="Mobile guess actions"
        >
          <div className="mobile-action-panel">
            <div className="mobile-action-copy" aria-live="polite">
              <p className="mobile-action-kicker">{mobileActionTitle}</p>
              <p className="mobile-action-text">{mobileActionBody}</p>
            </div>

            {hasGuessedToday ? (
              <button type="button" className="cta-button" disabled>
                Guess locked
              </button>
            ) : (
              <div className="mobile-action-buttons">
                <button
                  type="button"
                  className="cta-button cta-button-secondary"
                  onClick={handleResetGuess}
                  disabled={
                    !selectedPoint || isSubmittingGuess || isGuessStatusLoading
                  }
                >
                  Clear pin
                </button>
                <button
                  type="button"
                  className="cta-button"
                  onClick={handleConfirmGuess}
                  disabled={
                    !selectedPoint || isSubmittingGuess || isGuessStatusLoading
                  }
                >
                  {isSubmittingGuess ? 'Locking...' : 'Lock my guess'}
                </button>
              </div>
            )}
          </div>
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
