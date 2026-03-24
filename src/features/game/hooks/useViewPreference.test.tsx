import { fireEvent, render, screen } from '@testing-library/react'
import { STORAGE_KEYS } from '../lib/localStorage'
import { useViewPreference } from './useViewPreference'

function PreferenceHarness() {
  const {
    viewMode,
    setViewMode,
    acceptPreferenceStorage,
    needsPreferenceConsent,
  } = useViewPreference()

  return (
    <div>
      <span data-testid="mode">{viewMode}</span>
      <span data-testid="needs-consent">
        {needsPreferenceConsent ? 'yes' : 'no'}
      </span>
      <button type="button" onClick={() => setViewMode('map')}>
        Set map
      </button>
      <button type="button" onClick={() => setViewMode('globe')}>
        Set globe
      </button>
      <button type="button" onClick={acceptPreferenceStorage}>
        Allow preferences
      </button>
    </div>
  )
}

describe('useViewPreference', () => {
  beforeEach(() => {
    window.localStorage.clear()
  })

  it('restores the stored view preference on load', () => {
    window.localStorage.setItem(
      STORAGE_KEYS.consentPreferences,
      JSON.stringify({
        preferences: true,
        analytics: null,
        marketing: null,
        updatedAt: new Date().toISOString(),
      }),
    )
    window.localStorage.setItem(STORAGE_KEYS.viewMode, 'globe')

    render(<PreferenceHarness />)

    expect(screen.getByTestId('mode').textContent).toBe('globe')
  })

  it('persists view preference updates after preference consent is granted', () => {
    render(<PreferenceHarness />)

    fireEvent.click(screen.getByRole('button', { name: 'Allow preferences' }))
    fireEvent.click(screen.getByRole('button', { name: 'Set globe' }))

    expect(window.localStorage.getItem(STORAGE_KEYS.viewMode)).toBe('globe')
    expect(screen.getByTestId('mode').textContent).toBe('globe')
  })

  it('keeps view mode session-only until preference consent is granted', () => {
    render(<PreferenceHarness />)

    fireEvent.click(screen.getByRole('button', { name: 'Set globe' }))

    expect(screen.getByTestId('needs-consent').textContent).toBe('yes')
    expect(window.localStorage.getItem(STORAGE_KEYS.viewMode)).toBe(null)
    expect(screen.getByTestId('mode').textContent).toBe('globe')
  })
})
