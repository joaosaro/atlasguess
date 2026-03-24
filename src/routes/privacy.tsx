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

export const Route = createFileRoute('/privacy')({
  head: () => ({
    meta: buildSocialMetadata({
      title: 'Privacy | AtlasGuess',
      description:
        'How AtlasGuess stores browser identifiers, gameplay state, and server-side results for the daily geography game.',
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
    description:
      'How AtlasGuess stores browser identifiers, gameplay state, and server-side results for the daily geography game.',
    path: '/privacy',
  })

  return (
    <LegalPageLayout
      kicker="Privacy"
      title="Privacy Policy"
      intro="This page explains what AtlasGuess stores, what it sends to the server, and how the MVP handles privacy requests. The goal is to keep data collection minimal while still running one daily guess per player."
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

      <LegalSection title="What AtlasGuess stores in your browser">
        <p className="panel-copy">
          {t(
            'AtlasGuess stores a small set of values in localStorage: a stable client identifier, your current-day guess restore state, local bonus-round drafts, and a consent record for optional remembered preferences. These keys are used to keep the daily session stable on reload and to restore the same browser to the correct day state.',
          )}
        </p>
        <p className="panel-copy">
          {t(
            'The gameplay-critical storage used to enforce one guess per day is required for the service to work. If browser storage is disabled, AtlasGuess cannot provide the daily game.',
          )}
        </p>
        <ul className="legal-list">
          <li>
            <code>atlasguess:clientUserId</code>:{' '}
            {t('stable browser identifier generated on first visit')}
          </li>
          <li>
            <code>atlasguess:consentPreferences</code>:{' '}
            {t(
              'records whether this device has enabled optional remembered preferences',
            )}
          </li>
          <li>
            <code>atlasguess:dailyGuess</code>:{' '}
            {t('current-day country guess state and result restore data')}
          </li>
          <li>
            <code>atlasguess:bonusDrafts</code>:{' '}
            {t('current-day draft answers for bonus challenges')}
          </li>
          <li>
            <code>atlasguess:viewMode</code>:{' '}
            {t(
              'saved globe or map preference only after optional preference storage is accepted',
            )}
          </li>
        </ul>
      </LegalSection>

      <LegalSection title="What AtlasGuess sends or stores server-side">
        <p className="panel-copy">
          {t(
            'When you play, AtlasGuess stores the gameplay data needed to validate one guess per day and restore results. This can include your stable client identifier, the day key, submitted coordinates, correctness, distance, direction, bonus-round results, and operational timestamps.',
          )}
        </p>
        <p className="panel-copy">
          {t(
            'AtlasGuess also derives an ip_country value from Vercel geolocation headers. This is stored as country-level metadata only for analytics and abuse monitoring. AtlasGuess does not intentionally store raw IP addresses as product analytics data.',
          )}
        </p>
      </LegalSection>

      <LegalSection title="Purposes and legal bases">
        <p className="panel-copy">
          {t(
            "AtlasGuess processes this data to run the daily game, enforce the one-guess-per-day rule, restore your result, prevent abuse, and understand country-level usage patterns. For users in the European Union, these activities are generally carried out on the basis of providing the requested service and the operator's legitimate interests in operating and defending the game.",
          )}
        </p>
        <p className="panel-copy">
          {t(
            'Optional remembered preferences, such as saved view mode, are stored only after the device has opted into preference storage.',
          )}
        </p>
      </LegalSection>

      <LegalSection title="Processors and transfers">
        <p className="panel-copy">
          {t(
            'AtlasGuess uses Vercel for hosting and request handling and Supabase for database infrastructure. Depending on deployment configuration, data may be processed outside your home country. If data is transferred outside the EEA, AtlasGuess expects its providers to rely on their standard transfer mechanisms and contractual commitments.',
          )}
        </p>
      </LegalSection>

      <LegalSection title="Retention">
        <p className="panel-copy">
          {t(
            'Browser storage remains until you clear it or replace it through normal gameplay. Server-side gameplay records and abuse-monitoring data are retained for product operations, debugging, and aggregate analytics, then reviewed as the product matures. Retention windows may change if the infrastructure or compliance posture changes.',
          )}
        </p>
      </LegalSection>

      <LegalSection title="Sales, sharing, and advertising">
        <p className="panel-copy">
          {t(
            'AtlasGuess does not sell personal data and does not use targeted advertising in the MVP. If that changes, this page and any required opt-out mechanisms will be updated before launch of those features.',
          )}
        </p>
      </LegalSection>

      <LegalSection title="Your rights">
        <p className="panel-copy">
          {t(
            'Depending on your location, you may have rights to request access, deletion, objection, or more information about how your data is used. Because AtlasGuess does not use accounts, some requests can only be handled to the extent the service can reliably identify the relevant browser-level record. Requests can be sent to',
          )}{' '}
          <a href={`mailto:${SITE_CONTACT_EMAIL}`}>{SITE_CONTACT_EMAIL}</a>.
        </p>
      </LegalSection>
    </LegalPageLayout>
  )
}
