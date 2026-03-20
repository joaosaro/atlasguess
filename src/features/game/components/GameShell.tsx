import { useDevCountryOverride } from '../hooks/useDevCountryOverride'
import { DevGameControls } from './DevGameControls'
import { GameScreen } from './GameScreen'

export function GameShell() {
  const { isDev, overrideIso2, setOverrideIso2, countryOptions, resetLocalGuess } =
    useDevCountryOverride()

  return (
    <main className="app-page">
      <div className="app-frame">
        <GameScreen overrideIso2={overrideIso2} />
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
