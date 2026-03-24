import { createFileRoute } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import {
  LegalPageLayout,
  LegalSection,
} from '../components/LegalPageLayout'
import { buildCanonicalLink, buildSocialMetadata } from '../lib/metadata'
import {
  SITE_CONTACT_EMAIL,
  SITE_NAME,
  SITE_OPERATOR_NAME,
  SITE_OPERATOR_REGION,
} from '../lib/siteConfig'
import { useLocalizedPageMetadata } from '../lib/useLocalizedPageMetadata'

export const Route = createFileRoute('/legal')({
  head: () => ({
    meta: buildSocialMetadata({
      title: 'Legal | AtlasGuess',
      description:
        'Operator details, contact information, and attribution notes for AtlasGuess.',
      path: '/legal',
    }),
    links: [buildCanonicalLink('/legal')],
  }),
  component: Legal,
})

function Legal() {
  const { t } = useTranslation()
  useLocalizedPageMetadata({
    title: 'Legal | AtlasGuess',
    description:
      'Operator details, contact information, and attribution notes for AtlasGuess.',
    path: '/legal',
  })

  return (
    <LegalPageLayout
      kicker="Legal"
      title="Legal and Contact"
      intro="This page collects the operator contact path and the main source attributions used by the AtlasGuess MVP."
    >
      <LegalSection title="Operator">
        <p className="panel-copy">
          {t('Operator')}: {SITE_OPERATOR_NAME}
          <br />
          {t('Region')}: {SITE_OPERATOR_REGION}
          <br />
          {t('Contact')}:{' '}
          <a href={`mailto:${SITE_CONTACT_EMAIL}`}>{SITE_CONTACT_EMAIL}</a>
        </p>
      </LegalSection>

      <LegalSection title="Privacy and support requests">
        <p className="panel-copy">
          {t(
            'Use the contact address above for privacy requests, accessibility issues, abuse reports, or support questions related to the current MVP. Because AtlasGuess does not use accounts, requests should include as much detail as possible about the browser or day involved.',
          )}
        </p>
      </LegalSection>

      <LegalSection title="Attribution">
        <p className="panel-copy">
          {t(
            'AtlasGuess uses Leaflet in map mode with tiles attributed to OpenStreetMap contributors and CARTO. Country boundary geometry is derived from Natural Earth Admin 0 data. Additional open-source libraries are credited through the project source and package metadata.',
            { siteName: SITE_NAME },
          )}
        </p>
      </LegalSection>
    </LegalPageLayout>
  )
}
