interface PreferenceConsentPromptProps {
  onAccept: () => void
  onDecline: () => void
}

export function PreferenceConsentPrompt({
  onAccept,
  onDecline,
}: PreferenceConsentPromptProps) {
  return (
    <section
      className="preference-consent-card detail-card"
      aria-label="Preference storage choice"
    >
      <div className="preference-consent-copy">
        <p className="panel-kicker">Preferences</p>
        <p className="preference-consent-title">
          Remember this device&apos;s preferences?
        </p>
        <p className="panel-copy">
          AtlasGuess can remember optional settings like view mode on this
          device. Core gameplay storage stays separate and still works either
          way.
        </p>
      </div>
      <div className="preference-consent-actions">
        <button type="button" className="cta-button" onClick={onAccept}>
          Yes, remember preferences
        </button>
        <button
          type="button"
          className="cta-button cta-button-secondary"
          onClick={onDecline}
        >
          No, session only
        </button>
      </div>
    </section>
  )
}
