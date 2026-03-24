import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { STORAGE_KEYS } from '../lib/localStorage'
import {
  LocalePreferenceProvider,
  useLocalePreferenceController,
} from './useLocalePreference'

function LocaleHarness() {
  const { locale, setLocale, canPersistLocale } = useLocalePreferenceController()

  return (
    <div>
      <span data-testid="locale">{locale}</span>
      <span data-testid="persist">{canPersistLocale ? 'yes' : 'no'}</span>
      <button type="button" onClick={() => setLocale('pt')}>
        Set Portuguese
      </button>
    </div>
  )
}

function renderLocaleHarness() {
  return render(
    <LocalePreferenceProvider>
      <LocaleHarness />
    </LocalePreferenceProvider>,
  )
}

describe('useLocalePreference', () => {
  beforeEach(() => {
    window.localStorage.clear()
    Object.defineProperty(window.navigator, 'language', {
      configurable: true,
      value: 'en-US',
    })
    Object.defineProperty(window.navigator, 'languages', {
      configurable: true,
      value: ['en-US'],
    })
    document.documentElement.lang = 'en'
  })

  it('prefers the stored locale when preference consent is granted', async () => {
    window.localStorage.setItem(
      STORAGE_KEYS.consentPreferences,
      JSON.stringify({
        preferences: true,
        analytics: null,
        marketing: null,
        updatedAt: new Date().toISOString(),
      }),
    )
    window.localStorage.setItem(STORAGE_KEYS.locale, 'pt')
    Object.defineProperty(window.navigator, 'languages', {
      configurable: true,
      value: ['fr-FR'],
    })

    renderLocaleHarness()

    expect(screen.getByTestId('locale').textContent).toBe('pt')
    await waitFor(() => {
      expect(document.documentElement.lang).toBe('pt')
    })
  })

  it('detects a supported browser locale when no stored locale exists', () => {
    Object.defineProperty(window.navigator, 'languages', {
      configurable: true,
      value: ['fr-FR'],
    })

    renderLocaleHarness()

    expect(screen.getByTestId('locale').textContent).toBe('fr')
  })

  it('falls back to english when the browser locale is unsupported', () => {
    Object.defineProperty(window.navigator, 'languages', {
      configurable: true,
      value: ['de-DE'],
    })

    renderLocaleHarness()

    expect(screen.getByTestId('locale').textContent).toBe('en')
  })

  it('keeps locale changes session-only until preference consent is granted', async () => {
    renderLocaleHarness()

    fireEvent.click(screen.getByRole('button', { name: 'Set Portuguese' }))

    expect(screen.getByTestId('locale').textContent).toBe('pt')
    expect(screen.getByTestId('persist').textContent).toBe('no')
    expect(window.localStorage.getItem(STORAGE_KEYS.locale)).toBe(null)
    await waitFor(() => {
      expect(document.documentElement.lang).toBe('pt')
    })
  })
})
