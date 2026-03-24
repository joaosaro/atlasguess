import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import {
  LocalePreferenceProvider,
  useLocalePreferenceController,
} from '../features/game/hooks/useLocalePreference'
import { useLocalizedPageMetadata } from './useLocalizedPageMetadata'

function MetadataHarness() {
  const { setLocale } = useLocalePreferenceController()
  useLocalizedPageMetadata({
    title: 'About AtlasGuess',
    description:
      'Learn what AtlasGuess is, how the daily geography game works, and which open data sources power the experience.',
    path: '/about',
  })

  return (
    <button type="button" onClick={() => setLocale('pt')}>
      Change language
    </button>
  )
}

describe('useLocalizedPageMetadata', () => {
  beforeEach(() => {
    document.title = ''
    document.head
      .querySelectorAll(
        'meta[name="description"], meta[property="og:title"], meta[property="og:description"], meta[property="twitter:title"], meta[property="twitter:description"]',
      )
      .forEach((node) => node.remove())
  })

  it('updates document metadata when the active locale changes', async () => {
    render(
      <LocalePreferenceProvider>
        <MetadataHarness />
      </LocalePreferenceProvider>,
    )

    await waitFor(() => {
      expect(document.title).toBe('About AtlasGuess')
    })

    fireEvent.click(screen.getByRole('button', { name: 'Change language' }))

    await waitFor(() => {
      expect(document.title).toBe('Sobre o AtlasGuess')
    })

    expect(
      document.head
        .querySelector('meta[name="description"]')
        ?.getAttribute('content'),
    ).toBeTruthy()
  })
})
