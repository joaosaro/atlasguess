import { fireEvent, render, screen } from '@testing-library/react'
import { STORAGE_KEYS } from '../lib/localStorage'
import { useViewPreference } from './useViewPreference'

function PreferenceHarness() {
  const { viewMode, setViewMode } = useViewPreference()

  return (
    <div>
      <span data-testid="mode">{viewMode}</span>
      <button type="button" onClick={() => setViewMode('map')}>
        Set map
      </button>
      <button type="button" onClick={() => setViewMode('globe')}>
        Set globe
      </button>
    </div>
  )
}

describe('useViewPreference', () => {
  beforeEach(() => {
    window.localStorage.clear()
  })

  it('restores the stored view preference without a consent record', () => {
    window.localStorage.setItem(STORAGE_KEYS.viewMode, 'globe')

    render(<PreferenceHarness />)

    expect(screen.getByTestId('mode').textContent).toBe('globe')
  })

  it('persists view preference updates automatically', () => {
    render(<PreferenceHarness />)

    fireEvent.click(screen.getByRole('button', { name: 'Set globe' }))

    expect(window.localStorage.getItem(STORAGE_KEYS.viewMode)).toBe('globe')
    expect(screen.getByTestId('mode').textContent).toBe('globe')
  })
})
