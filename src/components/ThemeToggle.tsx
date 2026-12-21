import { useTranslation } from 'react-i18next'
import { useThemePreference } from '../lib/useThemePreference'

/** Sun/moon button that switches between the dark (default) and light theme. */
export function ThemeToggle() {
  const { t } = useTranslation()
  const { theme, toggleTheme } = useThemePreference()
  const label =
    theme === 'dark' ? t('Switch to light mode') : t('Switch to dark mode')

  return (
    <button
      type="button"
      className="theme-toggle"
      onClick={toggleTheme}
      aria-label={label}
      title={label}
      data-theme-current={theme}
    >
      {/* Both icons render; CSS picks one from <html data-theme>, which is
          set before first paint, so the icon is right even before hydration. */}
      <svg
        className="theme-icon theme-icon-sun"
        viewBox="0 0 24 24"
        aria-hidden="true"
        focusable="false"
      >
        <circle cx="12" cy="12" r="4.2" />
        <path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6" />
      </svg>
      <svg
        className="theme-icon theme-icon-moon"
        viewBox="0 0 24 24"
        aria-hidden="true"
        focusable="false"
      >
        <path d="M20 14.6A8.4 8.4 0 0 1 9.4 4 8.4 8.4 0 1 0 20 14.6Z" />
      </svg>
    </button>
  )
}
