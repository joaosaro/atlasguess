import { computeLocalDayKey } from './dayKey'

describe('computeLocalDayKey', () => {
  it('uses the previous day before the 04:00 rollover', () => {
    const dayKey = computeLocalDayKey(new Date(2026, 2, 20, 3, 59))

    expect(dayKey).toBe('2026-03-19')
  })

  it('uses the current day at the 04:00 rollover', () => {
    const dayKey = computeLocalDayKey(new Date(2026, 2, 20, 4, 0))

    expect(dayKey).toBe('2026-03-20')
  })
})
