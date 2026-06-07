import { beforeEach, describe, expect, it, vi } from 'vitest'
import { skipCapitalPlacement } from './skipCapitalPlacement'

const mocks = vi.hoisted(() => ({
  getCapitalRecordByCountryIso2: vi.fn(),
  getDailyChallenge: vi.fn(),
}))

vi.mock('./capitalCatalog', () => ({
  getCapitalRecordByCountryIso2: (...args: unknown[]) =>
    mocks.getCapitalRecordByCountryIso2(...args),
}))

vi.mock('./getDailyChallenge', () => ({
  getDailyChallenge: (...args: unknown[]) => mocks.getDailyChallenge(...args),
}))

describe('skipCapitalPlacement', () => {
  beforeEach(() => {
    mocks.getCapitalRecordByCountryIso2.mockReturnValue({
      capitalName: 'Lisbon',
      capitalLat: 38.7223,
      capitalLng: -9.1393,
    })
    mocks.getDailyChallenge.mockResolvedValue({
      targetCountryIso2: 'PT',
      targetCountryName: 'Portugal',
    })
  })

  it('returns the canonical point without retaining a skip record', async () => {
    await expect(
      skipCapitalPlacement({ dayKey: '2026-06-06' }),
    ).resolves.toEqual({
      status: 'skipped',
      result: {
        guessPoint: null,
        actualPoint: { lat: 38.7223, lng: -9.1393 },
        distanceKm: null,
        accuracyPercent: null,
      },
    })
  })
})
