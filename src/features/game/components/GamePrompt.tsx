interface GamePromptProps {
  hasGuessedToday: boolean
  isChallengeLoading: boolean
  targetCountry: string
  targetCountryIso2: string
}

function iso2ToFlagEmoji(iso2: string): string {
  return iso2
    .toUpperCase()
    .replace(/./g, (char) => String.fromCodePoint(127397 + char.charCodeAt(0)))
}

export function GamePrompt({
  hasGuessedToday,
  isChallengeLoading,
  targetCountry,
  targetCountryIso2,
}: GamePromptProps) {
  const targetCountryFlag = targetCountryIso2
    ? iso2ToFlagEmoji(targetCountryIso2)
    : ''

  return (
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
  )
}
