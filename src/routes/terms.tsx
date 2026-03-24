import { createFileRoute } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import {
  LegalPageLayout,
  LegalSection,
} from '../components/LegalPageLayout'
import { buildCanonicalLink, buildSocialMetadata } from '../lib/metadata'
import { SITE_NAME } from '../lib/siteConfig'
import { useLocalizedPageMetadata } from '../lib/useLocalizedPageMetadata'

export const Route = createFileRoute('/terms')({
  head: () => ({
    meta: buildSocialMetadata({
      title: 'Terms | AtlasGuess',
      description: 'Terms of use for the AtlasGuess daily geography game.',
      path: '/terms',
    }),
    links: [buildCanonicalLink('/terms')],
  }),
  component: Terms,
})

function Terms() {
  const { t } = useTranslation()
  useLocalizedPageMetadata({
    title: 'Terms | AtlasGuess',
    description: 'Terms of use for the AtlasGuess daily geography game.',
    path: '/terms',
  })

  return (
    <LegalPageLayout
      kicker="Terms"
      title="Terms of Use"
      intro="These terms describe the basic rules for using AtlasGuess. They are written for the current MVP: one daily geography game, no account system, and no paid features."
    >
      <LegalSection title="Using the service">
        <p className="panel-copy">
          {t(
            'AtlasGuess is a daily geography game. You may use the service for personal, non-commercial play, subject to these terms and any reasonable product limits applied to keep the game fair and available.',
            { siteName: SITE_NAME },
          )}
        </p>
      </LegalSection>

      <LegalSection title="Daily gameplay rules">
        <p className="panel-copy">
          {t(
            'AtlasGuess is built around one primary country guess per day key and client identifier. Once a daily result is submitted, it is locked for that day. Follow-up bonus rounds, if offered, do not change the main daily result.',
          )}
        </p>
      </LegalSection>

      <LegalSection title="Fair use and abuse restrictions">
        <p className="panel-copy">
          {t(
            'You may not use bots, scraping, automation, reverse-engineered request flows, or other abusive methods to interfere with gameplay, bypass one-guess-per-day limits, harm the service, or distort product analytics. AtlasGuess may limit, reject, or block abusive traffic to protect the game and its infrastructure.',
          )}
        </p>
      </LegalSection>

      <LegalSection title="Intellectual property">
        <p className="panel-copy">
          {t(
            'The AtlasGuess product, branding, interface, and original game logic are owned by the operator or its licensors. Open-source software, map tiles, and geographic datasets remain subject to their own licenses and attribution requirements.',
          )}
        </p>
      </LegalSection>

      <LegalSection title="Availability and disclaimers">
        <p className="panel-copy">
          {t(
            'AtlasGuess is provided on an as-is and as-available basis. The service may change, be interrupted, or be withdrawn without notice. The operator does not guarantee uninterrupted availability, bug-free operation, or permanent preservation of gameplay history.',
          )}
        </p>
      </LegalSection>

      <LegalSection title="Liability">
        <p className="panel-copy">
          {t(
            'To the extent permitted by law, the operator is not liable for indirect or consequential damages arising from use of the service. Nothing in these terms excludes liability that cannot be excluded under applicable law.',
          )}
        </p>
      </LegalSection>
    </LegalPageLayout>
  )
}
