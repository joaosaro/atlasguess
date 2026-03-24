import type { ReactNode } from 'react'
import {
  SITE_CONTACT_EMAIL,
  SITE_LEGAL_UPDATED_AT,
  SITE_NAME,
  SITE_OPERATOR_NAME,
} from '../lib/siteConfig'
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
  return (
    <main className="app-page">
      <div className="app-frame">
        <header className="legal-hero detail-card">
          <div className="legal-hero-top">
            <p className="panel-kicker">{kicker}</p>
            <a href="/" className="legal-back-link">
              Back to play
            </a>
          </div>
          <h1 className="legal-title">{title}</h1>
          <p className="legal-intro">{intro}</p>
          <div className="legal-meta">
            <span>Last updated {SITE_LEGAL_UPDATED_AT}</span>
            <span>{SITE_OPERATOR_NAME}</span>
            <a href={`mailto:${SITE_CONTACT_EMAIL}`}>{SITE_CONTACT_EMAIL}</a>
          </div>
        </header>

        <div className="legal-content">{children}</div>

        <section className="detail-card legal-note-card" aria-labelledby="legal-note">
          <h2 id="legal-note" className="legal-section-title">
            Practical note
          </h2>
          <p className="panel-copy">
            {SITE_NAME} is designed to run with minimal data. The game uses local
            browser storage for a stable client identifier and view preferences,
            and it stores gameplay results server-side so one daily guess can be
            enforced.
          </p>
        </section>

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
  return (
    <section className="detail-card legal-section">
      <h2 className="legal-section-title">{title}</h2>
      <div className="legal-section-body">{children}</div>
    </section>
  )
}
