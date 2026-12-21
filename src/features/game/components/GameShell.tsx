import { SiteFooter } from '../../../components/SiteFooter'
import { useRequiredStorage } from '../hooks/useRequiredStorage'
import { useDevCountryOverride } from '../hooks/useDevCountryOverride'
import { DevGameControls } from './DevGameControls'
import { GameScreen } from './GameScreen'
import { RequiredStorageNotice } from './RequiredStorageNotice'

interface GameShellProps {
  persist?: boolean
}

export function GameShell({ persist = true }: GameShellProps) {
  const { isStorageAvailable, requiresStorage } = useRequiredStorage({
    persist,
  })
  const {
    isDev,
    overrideIso2,
    setOverrideIso2,
    countryOptions,
    resetNonce,
    resetLocalGuess,
  } = useDevCountryOverride({ persist })

  return (
    <main className="app-page app-page-play">
      <div className="app-frame">
        {requiresStorage && !isStorageAvailable ? (
          <RequiredStorageNotice />
        ) : (
          <GameScreen
            persist={persist}
            overrideIso2={overrideIso2}
            resetNonce={resetNonce}
          />
        )}
        <SiteFooter />
        {requiresStorage && !isStorageAvailable ? null : (
          <DevGameControls
            isVisible={isDev}
            overrideIso2={overrideIso2}
            countryOptions={countryOptions}
            onOverrideChange={setOverrideIso2}
            onResetLocalGuess={resetLocalGuess}
          />
        )}
      </div>
    </main>
  )
}
