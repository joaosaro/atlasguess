import { computeLocalDayKey, getNextLocalDayKeyUpdateTime } from './dayKey'

describe('computeLocalDayKey', () => {
  it('uses the previous day before the 04:00 rollover', () => {
    const dayKey = computeLocalDayKey(new Date(2026, 2, 20, 3, 59))

    expect(dayKey).toBe('2026-03-19')
  })

  it('uses the current day at the 04:00 rollover', () => {
    const dayKey = computeLocalDayKey(new Date(2026, 2, 20, 4, 0))

    expect(dayKey).toBe('2026-03-20')
  })

  it('computes the next rollover time for the same day before 04:00', () => {
    const next = getNextLocalDayKeyUpdateTime(new Date(2026, 2, 20, 3, 0))

    expect(next).toEqual(new Date(2026, 2, 20, 4, 0, 0, 0))
  })

  it('computes the next rollover time for the following day after 04:00', () => {
    const next = getNextLocalDayKeyUpdateTime(new Date(2026, 2, 20, 12, 0))

    expect(next).toEqual(new Date(2026, 2, 21, 4, 0, 0, 0))
  })
})
