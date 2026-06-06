import { createFileRoute } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { LegalPageLayout, LegalSection } from '../components/LegalPageLayout'
import { buildCanonicalLink, buildSocialMetadata } from '../lib/metadata'
import {
  SITE_CONTACT_EMAIL,
  SITE_NAME,
  SITE_OPERATOR_NAME,
  SITE_OPERATOR_REGION,
} from '../lib/siteConfig'
import { useLocalizedPageMetadata } from '../lib/useLocalizedPageMetadata'

const privacyDescription =
  'How AtlasGuess keeps daily progress in your browser and evaluates gameplay without retaining player records.'

export const Route = createFileRoute('/privacy')({
  head: () => ({
    meta: buildSocialMetadata({
      title: 'Privacy | AtlasGuess',
      description: privacyDescription,
      path: '/privacy',
    }),
    links: [buildCanonicalLink('/privacy')],
  }),
  component: Privacy,
})

function Privacy() {
  const { t } = useTranslation()
  useLocalizedPageMetadata({
    title: 'Privacy | AtlasGuess',
    description: privacyDescription,
    path: '/privacy',
  })

  return (
    <LegalPageLayout
      kicker="Privacy"
      title="Privacy Policy"
      intro="AtlasGuess keeps current-day progress and preferences in your browser. The application does not create player accounts, retain gameplay records, or collect product analytics."
    >
      <LegalSection title="Controller and contact">
        <p className="panel-copy">
          {t(
            '{{operator}} operates {{site}}. For privacy questions or requests, email',
            {
              operator: SITE_OPERATOR_NAME,
              site: SITE_NAME,
            },
          )}{' '}
          <a href={`mailto:${SITE_CONTACT_EMAIL}`}>{SITE_CONTACT_EMAIL}</a>.{' '}
          {t('The operator is currently based in {{region}}.', {
            region: SITE_OPERATOR_REGION,
          })}
        </p>
      </LegalSection>

      <LegalSection title="Browser storage">
        <p className="panel-copy">
          {t(
            'AtlasGuess automatically stores the current local-day session, view preference, and language preference in localStorage. This information stays in the current browser and is used to restore the game after a reload.',
          )}
        </p>
        <ul className="legal-list">
          <li>
            <code>atlasguess:dailySession:v2</code>:{' '}
            {t('current-day drafts, answers, and evaluated results')}
          </li>
          <li>
            <code>atlasguess:viewMode</code>:{' '}
            {t('saved globe or map preference')}
          </li>
          <li>
            <code>atlasguess:locale</code>: {t('saved language preference')}
          </li>
        </ul>
        <p className="panel-copy">
          {t(
            'The daily session is replaced when a new local day starts. View and language preferences remain until you change them or clear browser storage.',
          )}
        </p>
      </LegalSection>

      <LegalSection title="Gameplay requests">
        <p className="panel-copy">
          {t(
            'When you submit an answer, AtlasGuess sends the day key and the selected answer or coordinates to a stateless server function. The function returns the evaluated result. AtlasGuess does not write the submission, a stable player identifier, IP-country metadata, or an analytics event to an application database.',
          )}
        </p>
        <p className="panel-copy">
          {t(
            'Vercel hosts AtlasGuess and necessarily processes requests and technical connection data to deliver the service. Its handling of infrastructure data is governed by its own service and privacy terms.',
          )}
        </p>
      </LegalSection>

      <LegalSection title="Daily lock">
        <p className="panel-copy">
          {t(
            'The one-guess-per-day lock applies only to the current browser storage. Clearing storage, using private browsing, or changing devices resets local progress and can permit another attempt.',
          )}
        </p>
      </LegalSection>

      <LegalSection title="Sales, advertising, and analytics">
        <p className="panel-copy">
          {t(
            'AtlasGuess does not sell personal data, use targeted advertising, or collect product analytics. If this changes, this policy and any required controls will be updated before those features launch.',
          )}
        </p>
      </LegalSection>

      <LegalSection title="Your choices and rights">
        <p className="panel-copy">
          {t(
            'You can remove AtlasGuess browser data at any time through your browser settings. Because AtlasGuess does not retain player records, there is no account or gameplay history for the operator to retrieve or delete. Privacy questions can be sent to',
          )}{' '}
          <a href={`mailto:${SITE_CONTACT_EMAIL}`}>{SITE_CONTACT_EMAIL}</a>.
        </p>
      </LegalSection>
    </LegalPageLayout>
  )
}
