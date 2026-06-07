import { createFileRoute } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { LegalPageLayout, LegalSection } from '../components/LegalPageLayout'
import { buildCanonicalLink, buildSocialMetadata } from '../lib/metadata'
import { useLocalizedPageMetadata } from '../lib/useLocalizedPageMetadata'

export const Route = createFileRoute('/about')({
  head: () => ({
    meta: buildSocialMetadata({
      title: 'About AtlasGuess',
      description:
        'Learn what AtlasGuess is, how the daily geography game works, and which open data sources power the experience.',
      path: '/about',
    }),
    links: [buildCanonicalLink('/about')],
  }),
  component: About,
})

function About() {
  const { t } = useTranslation()
  useLocalizedPageMetadata({
    title: 'About AtlasGuess',
    description:
      'Learn what AtlasGuess is, how the daily geography game works, and which open data sources power the experience.',
    path: '/about',
  })

  return (
    <LegalPageLayout
      kicker="About"
      title="About AtlasGuess"
      intro="AtlasGuess is a daily geography game built around one high-stakes country guess each day. The product is intentionally small: one daily challenge, a map-based country step, a globe-based capital step, and lightweight data handling."
    >
      <LegalSection title="How the game works">
        <p className="panel-copy">
          {t(
            'Each local day, AtlasGuess selects one country target for players who share the same day key. Players get one main country guess. After the result is locked, the game can reveal follow-up capital challenges without changing the main outcome.',
          )}
        </p>
        <p className="panel-copy">
          {t(
            'Daily progress stays in this browser. AtlasGuess evaluates answers without retaining player records, so clearing browser storage or changing devices resets the local daily lock.',
          )}
        </p>
      </LegalSection>

      <LegalSection title="Maps and data">
        <p className="panel-copy">
          {t(
            'AtlasGuess uses open map and geography sources. The 2D planisphere uses Leaflet with OpenStreetMap-based tiles, and country boundary geometry is derived from Natural Earth data prepared for game use.',
          )}
        </p>
      </LegalSection>
    </LegalPageLayout>
  )
}
