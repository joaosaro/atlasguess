import { useEffect, useMemo, useState } from 'react'
import { computeLocalDayKey } from '../../lib/dayKey'
import {
  getOrCreateClientUserId,
  getStoredViewMode,
  setStoredViewMode,
} from '../../lib/localStorage'
import {
  getDailyChallengeServerFn,
  submitGuessServerFn,
} from '../../server/game/functions'
import type { GuessFeedback, MapPoint, ViewMode } from '../../types/game'
import { GlobeView } from './GlobeView'
import { InfoPanel } from './InfoPanel'
import { MapView } from './MapView'
import { ViewToggle } from './ViewToggle'

function iso2ToFlagEmoji(iso2: string): string {
  return iso2
    .toUpperCase()
    .replace(/./g, (char) => String.fromCodePoint(127397 + char.charCodeAt(0)))
}

export function GameShell() {
  const [viewMode, setViewMode] = useState<ViewMode>(() => getStoredViewMode())
  const [clientUserId, setClientUserId] = useState('')
  const [feedback, setFeedback] = useState<GuessFeedback | null>(null)
  const [selectedPoint, setSelectedPoint] = useState<MapPoint | null>(null)
  const [confirmedPoint, setConfirmedPoint] = useState<MapPoint | null>(null)
  const [isGuessConfirmed, setIsGuessConfirmed] = useState(false)
  const [isSubmittingGuess, setIsSubmittingGuess] = useState(false)
  const [isChallengeLoading, setIsChallengeLoading] = useState(true)
  const [targetCountry, setTargetCountry] = useState('')
  const [targetCountryIso2, setTargetCountryIso2] = useState('')

  const dayKey = useMemo(() => computeLocalDayKey(), [])
  const targetCountryFlag = iso2ToFlagEmoji(targetCountryIso2)
  const hasGuessedToday = isGuessConfirmed
  const pointForPanel = confirmedPoint ?? selectedPoint

  function handleConfirmGuess() {
    if (!selectedPoint || isGuessConfirmed) {
      return
    }

    void (async () => {
      setIsSubmittingGuess(true)

      try {
        const result = await submitGuessServerFn({
          data: {
            dayKey,
            clientUserId,
            lat: selectedPoint.lat,
            lng: selectedPoint.lng,
            viewMode,
          },
        })

        setFeedback(result)
        setConfirmedPoint(selectedPoint)
        setIsGuessConfirmed(true)
      } finally {
        setIsSubmittingGuess(false)
      }
    })()
  }

  function handleResetGuess() {
    if (isGuessConfirmed) {
      return
    }

    setSelectedPoint(null)
    setConfirmedPoint(null)
    setFeedback(null)
  }

  useEffect(() => {
    setViewMode(getStoredViewMode())
    setClientUserId(getOrCreateClientUserId())
  }, [])

  useEffect(() => {
    void (async () => {
      try {
        setIsChallengeLoading(true)
        const challenge = await getDailyChallengeServerFn({ data: { dayKey } })

        setTargetCountry(challenge.targetCountryName)
        setTargetCountryIso2(challenge.targetCountryIso2)
      } catch {
        setTargetCountry('Unavailable')
        setTargetCountryIso2('')
      } finally {
        setIsChallengeLoading(false)
      }
    })()
  }, [dayKey])

  useEffect(() => {
    setStoredViewMode(viewMode)
  }, [viewMode])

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
            </div>
          </div>
          <ViewToggle mode={viewMode} onModeChange={setViewMode} />
        </header>

        <section className="guess-prompt" aria-label="Current question">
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
              ? 'Your guess is locked for today.'
              : 'Tap the globe or map, then confirm your one daily guess.'}
          </p>
        </section>

        <section className="play-layout">
          {viewMode === 'globe' ? (
            <GlobeView
              disabled={hasGuessedToday}
              selectedPoint={selectedPoint}
              onGuess={setSelectedPoint}
            />
          ) : (
            <MapView
              disabled={hasGuessedToday}
              selectedPoint={selectedPoint}
              onGuess={setSelectedPoint}
            />
          )}

          <InfoPanel
            dayKey={dayKey}
            feedback={feedback}
            selectedPoint={pointForPanel}
            isGuessConfirmed={isGuessConfirmed}
            isSubmittingGuess={isSubmittingGuess}
            onConfirmGuess={handleConfirmGuess}
            onResetGuess={handleResetGuess}
            statusItems={[
              `Day ${dayKey}`,
              hasGuessedToday ? 'Locked for today' : '1 guess available',
              feedback
                ? feedback.inside
                  ? 'Correct guess'
                  : 'Wrong guess'
                : 'Target visible',
            ]}
          />
        </section>

        <p className="footnote">Client ID: {clientUserId || 'Loading...'}</p>
      </div>
    </main>
  )
}
