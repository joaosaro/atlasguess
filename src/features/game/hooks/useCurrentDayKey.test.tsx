import { act, render, screen } from '@testing-library/react'
import { useCurrentDayKey } from './useCurrentDayKey'

function TestCurrentDayKey() {
  const dayKey = useCurrentDayKey()
  return <div>{dayKey}</div>
}

describe('useCurrentDayKey', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('updates after the local midnight rollover without a reload', () => {
    vi.setSystemTime(new Date(2026, 2, 20, 23, 59, 59))

    render(<TestCurrentDayKey />)

    expect(screen.getByText('2026-03-20').textContent).toBe('2026-03-20')

    act(() => {
      vi.advanceTimersByTime(1_000)
    })

    expect(screen.getByText('2026-03-21').textContent).toBe('2026-03-21')
  })
})
