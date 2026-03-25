import { useTranslation } from 'react-i18next'
import { SelectField } from './ui/SelectField'
import { useLocalePreferenceController } from '../features/game/hooks/useLocalePreference'

interface LanguageSwitcherProps {
  compact?: boolean
}

export function LanguageSwitcher({
  compact = false,
}: LanguageSwitcherProps = {}) {
  const { t } = useTranslation()
  const { locale, supportedLocales, localeLabels, setLocale } =
    useLocalePreferenceController()

  return (
    <div aria-label={t('Language preference')}>
      <SelectField
        id="language-switcher"
        label={t('Language')}
        hint={compact ? undefined : t('Remembered on this device')}
        shellClassName={
          compact
            ? 'language-switcher language-switcher-compact'
            : 'language-switcher'
        }
        className={
          compact
            ? 'language-switcher-select language-switcher-select-compact'
            : 'language-switcher-select'
        }
        value={locale}
        onChange={(event) => setLocale(event.target.value as typeof locale)}
      >
        {supportedLocales.map((supportedLocale) => (
          <option key={supportedLocale} value={supportedLocale}>
            {localeLabels[supportedLocale]}
          </option>
        ))}
      </SelectField>
    </div>
  )
}
