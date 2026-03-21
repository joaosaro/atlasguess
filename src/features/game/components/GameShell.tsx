import { useEffect } from 'react'
import { useDevCountryOverride } from '../hooks/useDevCountryOverride'
import { clearStoredGameState } from '../lib/localStorage'
import { DevGameControls } from './DevGameControls'
import { GameScreen } from './GameScreen'

interface GameShellProps {
  persist?: boolean
}

export function GameShell({ persist = true }: GameShellProps) {
  const {
    isDev,
    overrideIso2,
    setOverrideIso2,
    countryOptions,
    resetNonce,
    resetLocalGuess,
  } = useDevCountryOverride({ persist })

  useEffect(() => {
    if (persist) {
      return
    }

    clearStoredGameState()
  }, [persist])

  return (
    <main className="app-page">
      <div className="app-frame">
        <GameScreen
          persist={persist}
          overrideIso2={overrideIso2}
          resetNonce={resetNonce}
        />
        <DevGameControls
          isVisible={isDev}
          overrideIso2={overrideIso2}
          countryOptions={countryOptions}
          onOverrideChange={setOverrideIso2}
          onResetLocalGuess={resetLocalGuess}
        />
      </div>
    </main>
  )
}
