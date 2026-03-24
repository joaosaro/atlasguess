import { useTranslation } from 'react-i18next'
import { useLocalePreferenceController } from '../features/game/hooks/useLocalePreference'

export function LanguageSwitcher() {
  const { t } = useTranslation()
  const { locale, supportedLocales, localeLabels, canPersistLocale, setLocale } =
    useLocalePreferenceController()

  return (
    <div className="language-switcher" aria-label={t('Language preference')}>
      <label className="language-switcher-label" htmlFor="language-switcher">
        {t('Language')}
      </label>
      <div className="language-switcher-controls">
        <select
          id="language-switcher"
          className="language-switcher-select"
          value={locale}
          onChange={(event) => setLocale(event.target.value as typeof locale)}
        >
          {supportedLocales.map((supportedLocale) => (
            <option key={supportedLocale} value={supportedLocale}>
              {localeLabels[supportedLocale]}
            </option>
          ))}
        </select>
        <span className="language-switcher-note">
          {canPersistLocale
            ? t('Remembered on this device')
            : t('Session only')}
        </span>
      </div>
    </div>
  )
}
