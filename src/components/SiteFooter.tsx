import { useTranslation } from 'react-i18next'
import { LanguageSwitcher } from './LanguageSwitcher'

export function SiteFooter() {
  const { t } = useTranslation()

  return (
    <footer className="site-footer" aria-label={t('Site footer')}>
      <div className="site-footer-top">
        <nav className="site-footer-nav" aria-label={t('Legal and site links')}>
          <a href="/" className="site-footer-link text-link">
            {t('Play')}
          </a>
          <a href="/about" className="site-footer-link text-link">
            {t('About')}
          </a>
          <a href="/privacy" className="site-footer-link text-link">
            {t('Privacy')}
          </a>
          <a href="/terms" className="site-footer-link text-link">
            {t('Terms')}
          </a>
          <a href="/legal" className="site-footer-link text-link">
            {t('Legal')}
          </a>
        </nav>
        <LanguageSwitcher />
      </div>
      <p className="site-footer-copy">
        {t(
          'Map mode uses OpenStreetMap contributors and CARTO tiles. Country boundary geometry is derived from Natural Earth.',
        )}
      </p>
    </footer>
  )
}
