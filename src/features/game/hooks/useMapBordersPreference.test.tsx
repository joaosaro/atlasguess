import { fireEvent, render, screen } from '@testing-library/react'
import { STORAGE_KEYS } from '../lib/localStorage'
import { useMapBordersPreference } from './useMapBordersPreference'

function PreferenceHarness({ persist = true }: { persist?: boolean }) {
  const { borders, setBorders } = useMapBordersPreference({ persist })

  return (
    <div>
      <span data-testid="borders">{borders}</span>
      <button type="button" onClick={() => setBorders('off')}>
        Hide borders
      </button>
    </div>
  )
}

describe('useMapBordersPreference', () => {
  beforeEach(() => {
    window.localStorage.clear()
  })

  it('restores a stored off preference', () => {
    window.localStorage.setItem(STORAGE_KEYS.mapBorders, 'off')

    render(<PreferenceHarness />)

    expect(screen.getByTestId('borders').textContent).toBe('off')
  })

  it('persists preference changes', () => {
    render(<PreferenceHarness />)

    fireEvent.click(screen.getByRole('button', { name: 'Hide borders' }))

    expect(screen.getByTestId('borders').textContent).toBe('off')
    expect(window.localStorage.getItem(STORAGE_KEYS.mapBorders)).toBe('off')
  })

  it('does not read or write storage when persistence is disabled', () => {
    window.localStorage.setItem(STORAGE_KEYS.mapBorders, 'off')

    render(<PreferenceHarness persist={false} />)

    expect(screen.getByTestId('borders').textContent).toBe('on')

    fireEvent.click(screen.getByRole('button', { name: 'Hide borders' }))

    expect(screen.getByTestId('borders').textContent).toBe('off')
    expect(window.localStorage.getItem(STORAGE_KEYS.mapBorders)).toBe('off')
  })
})
