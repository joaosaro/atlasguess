import { useTranslation } from 'react-i18next'

interface PreferenceConsentPromptProps {
  onAccept: () => void
  onDecline: () => void
}

export function PreferenceConsentPrompt({
  onAccept,
  onDecline,
}: PreferenceConsentPromptProps) {
  const { t } = useTranslation()

  return (
    <section
      className="preference-consent-card detail-card"
      aria-label={t('Preference storage choice')}
    >
      <div className="preference-consent-copy">
        <p className="panel-kicker">{t('Preferences')}</p>
        <p className="preference-consent-title">
          {t("Remember this device's preferences?")}
        </p>
        <p className="panel-copy">
          {t(
            'AtlasGuess can remember optional settings like view mode on this device. Core gameplay storage stays separate and still works either way.',
          )}
        </p>
      </div>
      <div className="preference-consent-actions">
        <button type="button" className="cta-button" onClick={onAccept}>
          {t('Yes, remember preferences')}
        </button>
        <button
          type="button"
          className="cta-button cta-button-secondary"
          onClick={onDecline}
        >
          {t('No, session only')}
        </button>
      </div>
    </section>
  )
}
