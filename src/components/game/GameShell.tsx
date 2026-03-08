import { useEffect, useMemo, useState } from 'react'
import { computeLocalDayKey } from '../../lib/dayKey'
import {
  getOrCreateClientUserId,
  getStoredViewMode,
  setStoredViewMode,
} from '../../lib/localStorage'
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
  const [viewMode, setViewMode] = useState<ViewMode>('globe')
  const [clientUserId, setClientUserId] = useState('')
  const [feedback] = useState<GuessFeedback | null>(null)
  const [selectedPoint, setSelectedPoint] = useState<MapPoint | null>(null)
  const [confirmedPoint, setConfirmedPoint] = useState<MapPoint | null>(null)
  const [isGuessConfirmed, setIsGuessConfirmed] = useState(false)

  const dayKey = useMemo(() => computeLocalDayKey(), [])
  const targetCountry = 'Brazil'
  const targetCountryIso2 = 'BR'
  const targetCountryFlag = iso2ToFlagEmoji(targetCountryIso2)
  const hasGuessedToday = isGuessConfirmed
  const pointForPanel = confirmedPoint ?? selectedPoint

  function handleConfirmGuess() {
    if (!selectedPoint || isGuessConfirmed) {
      return
    }

    setConfirmedPoint(selectedPoint)
    setIsGuessConfirmed(true)
  }

  function handleResetGuess() {
    if (isGuessConfirmed) {
      return
    }

    setSelectedPoint(null)
    setConfirmedPoint(null)
  }

  useEffect(() => {
    setViewMode(getStoredViewMode())
    setClientUserId(getOrCreateClientUserId())
  }, [])

  useEffect(() => {
    setStoredViewMode(viewMode)
  }, [viewMode])

  return (
    <main className="app-page">
      <div className="app-frame">
        <header className="app-header">
          <div className="header-copy">
            <p className="eyebrow">Daily Geography Game</p>
            <h1 className="brand">AtlasGuess</h1>
          </div>
          <ViewToggle mode={viewMode} onModeChange={setViewMode} />
        </header>

        <section className="guess-prompt" aria-label="Current question">
          <p className="prompt-kicker">Today&apos;s Question</p>
          <p className="prompt-question">
            Where is <span className="prompt-flag">{targetCountryFlag}</span>{' '}
            <span className="prompt-country">{targetCountry}</span>?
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
            onConfirmGuess={handleConfirmGuess}
            onResetGuess={handleResetGuess}
            statusItems={[
              `Day ${dayKey}`,
              hasGuessedToday ? 'Locked for today' : '1 guess available',
              'Target visible',
            ]}
          />
        </section>

        <p className="footnote">Client ID: {clientUserId || 'Loading...'}</p>
      </div>
    </main>
  )
}
