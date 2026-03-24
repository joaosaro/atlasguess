import { TanStackDevtools } from '@tanstack/react-devtools'
import { HeadContent, Scripts, createRootRoute } from '@tanstack/react-router'
import { TanStackRouterDevtoolsPanel } from '@tanstack/react-router-devtools'

import { LocalePreferenceProvider } from '../features/game/hooks/useLocalePreference'
import { buildCanonicalLink, buildSocialMetadata } from '../lib/metadata'
import appCss from '../styles.css?url'

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1' },
      ...buildSocialMetadata({
        title: 'AtlasGuess',
        description:
          'AtlasGuess is a daily geography game with one guess per day.',
      }),
    ],
    links: [
      { rel: 'stylesheet', href: appCss },
      { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg?v=2' },
      { rel: 'shortcut icon', href: '/favicon.svg?v=2' },
      { rel: 'apple-touch-icon', href: '/atlasguess-logo.svg?v=1' },
      { rel: 'manifest', href: '/manifest.json?v=2' },
      buildCanonicalLink('/'),
    ],
  }),
  shellComponent: RootDocument,
})

function RootDocument({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        <LocalePreferenceProvider>{children}</LocalePreferenceProvider>
        {import.meta.env.DEV ? (
          <TanStackDevtools
            config={{ position: 'bottom-right' }}
            plugins={[
              {
                name: 'Tanstack Router',
                render: <TanStackRouterDevtoolsPanel />,
              },
            ]}
          />
        ) : null}
        <Scripts />
      </body>
    </html>
  )
}
