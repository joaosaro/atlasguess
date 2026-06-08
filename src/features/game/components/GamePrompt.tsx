import { useTranslation } from 'react-i18next'

interface GamePromptProps {
  hasGuessedToday: boolean
  isChallengeLoading: boolean
  challengeErrorMessage: string | null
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
  challengeErrorMessage,
  targetCountry,
  targetCountryIso2,
}: GamePromptProps) {
  const { t } = useTranslation()
  const targetCountryFlag = targetCountryIso2
    ? iso2ToFlagEmoji(targetCountryIso2)
    : ''

  return (
    <section className="guess-prompt" aria-label={t('Current question')}>
      <div className="prompt-ornament" aria-hidden="true">
        <span className="prompt-ornament-line" />
        <span className="prompt-ornament-dot" />
        <span className="prompt-ornament-line" />
      </div>
      <p className="prompt-kicker">{t("Today's Question")}</p>
      <p className="prompt-question">
        {challengeErrorMessage ? (
          <span className="prompt-country">
            {t("Today's round is unavailable")}
          </span>
        ) : (
          <>
            {t('Where is {{country}}?', { country: '' }).replace(/\?$/, '')}{' '}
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
          </>
        )}
      </p>
      <p className="prompt-help">
        {challengeErrorMessage
          ? challengeErrorMessage
          : hasGuessedToday
            ? t(
                'Your guess is locked. Come back after your next local midnight reset.',
              )
            : t(
                'Place one pin on the map, then lock in your only guess for today.',
              )}
      </p>
    </section>
  )
}
