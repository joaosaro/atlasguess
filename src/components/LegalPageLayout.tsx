import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import {
  SITE_CONTACT_EMAIL,
  SITE_LEGAL_UPDATED_AT,
  SITE_NAME,
  SITE_OPERATOR_NAME,
} from '../lib/siteConfig'
import { LanguageSwitcher } from './LanguageSwitcher'
import { Card } from './ui/Card'
import { SiteFooter } from './SiteFooter'

interface LegalPageLayoutProps {
  title: string
  intro: string
  kicker: string
  children: ReactNode
}

export function LegalPageLayout({
  title,
  intro,
  kicker,
  children,
}: LegalPageLayoutProps) {
  const { t } = useTranslation()

  return (
    <main className="app-page">
      <div className="app-frame">
        <Card as="header" className="legal-hero">
          <div className="legal-hero-top">
            <div className="stack-sm">
              <p className="panel-kicker">{t(kicker)}</p>
              <a href="/" className="legal-back-link text-link">
                {t('Back to play')}
              </a>
            </div>
            <LanguageSwitcher />
          </div>
          <h1 className="legal-title">{t(title)}</h1>
          <p className="legal-intro">{t(intro)}</p>
          <div className="legal-meta">
            <span>
              {t('Last updated {{date}}', { date: SITE_LEGAL_UPDATED_AT })}
            </span>
            <span>{SITE_OPERATOR_NAME}</span>
            <a href={`mailto:${SITE_CONTACT_EMAIL}`}>{SITE_CONTACT_EMAIL}</a>
          </div>
        </Card>

        <div className="legal-content">{children}</div>

        <Card className="legal-note-card" aria-labelledby="legal-note">
          <h2 id="legal-note" className="legal-section-title">
            {t('Practical note')}
          </h2>
          <p className="panel-copy">
            {t(
              'AtlasGuess is designed to run with minimal data. The game uses local browser storage for a stable client identifier and optional language preference, and it stores gameplay results server-side so one daily guess can be enforced.',
              { siteName: SITE_NAME },
            )}
          </p>
        </Card>

        <SiteFooter />
      </div>
    </main>
  )
}

interface LegalSectionProps {
  title: string
  children: ReactNode
}

export function LegalSection({ title, children }: LegalSectionProps) {
  const { t } = useTranslation()

  return (
    <Card className="legal-section">
      <h2 className="legal-section-title">{t(title)}</h2>
      <div className="legal-section-body">{children}</div>
    </Card>
  )
}
