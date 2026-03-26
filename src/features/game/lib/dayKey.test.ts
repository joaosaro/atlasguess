import { computeLocalDayKey, getNextLocalDayKeyUpdateTime } from './dayKey'

describe('computeLocalDayKey', () => {
  it('uses the current day before the midnight rollover', () => {
    const dayKey = computeLocalDayKey(new Date(2026, 2, 20, 23, 59))

    expect(dayKey).toBe('2026-03-20')
  })

  it('uses the next day at the midnight rollover', () => {
    const dayKey = computeLocalDayKey(new Date(2026, 2, 21, 0, 0))

    expect(dayKey).toBe('2026-03-21')
  })

  it('computes the next rollover time for the next midnight before rollover', () => {
    const next = getNextLocalDayKeyUpdateTime(new Date(2026, 2, 20, 23, 0))

    expect(next).toEqual(new Date(2026, 2, 21, 0, 0, 0, 0))
  })

  it('computes the next rollover time for the following day after midnight', () => {
    const next = getNextLocalDayKeyUpdateTime(new Date(2026, 2, 20, 0, 0))

    expect(next).toEqual(new Date(2026, 2, 21, 0, 0, 0, 0))
  })
})
