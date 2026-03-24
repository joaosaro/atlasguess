import { createFileRoute } from '@tanstack/react-router'
import { GameShell } from '../features/game'
import { buildCanonicalLink, buildSocialMetadata } from '../lib/metadata'
import { useLocalizedPageMetadata } from '../lib/useLocalizedPageMetadata'

export const Route = createFileRoute('/')({
  head: () => ({
    meta: buildSocialMetadata({
      title: 'AtlasGuess | One Guess. One Country. Daily.',
      description:
        'Find the daily country on the globe or map, then tackle the capital bonus round.',
      path: '/',
    }),
    links: [buildCanonicalLink('/')],
  }),
  component: Home,
})

function Home() {
  useLocalizedPageMetadata({
    title: 'AtlasGuess | One Guess. One Country. Daily.',
    description:
      'Find the daily country on the globe or map, then tackle the capital bonus round.',
    path: '/',
  })

  return <GameShell />
}
