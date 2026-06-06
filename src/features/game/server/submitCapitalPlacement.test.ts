import { beforeEach, describe, expect, it, vi } from 'vitest'
import { submitCapitalPlacement } from './submitCapitalPlacement'

const mocks = vi.hoisted(() => ({
  getCapitalRecordByCountryIso2: vi.fn(),
  getCapitalPlacementAccuracyPercent: vi.fn(),
  getDailyChallenge: vi.fn(),
}))

vi.mock('./capitalCatalog', () => ({
  getCapitalRecordByCountryIso2: (...args: unknown[]) =>
    mocks.getCapitalRecordByCountryIso2(...args),
}))

vi.mock('./capitalPlacementAccuracy', () => ({
  getCapitalPlacementAccuracyPercent: (...args: unknown[]) =>
    mocks.getCapitalPlacementAccuracyPercent(...args),
}))

vi.mock('./getDailyChallenge', () => ({
  getDailyChallenge: (...args: unknown[]) => mocks.getDailyChallenge(...args),
}))

describe('submitCapitalPlacement', () => {
  beforeEach(() => {
    mocks.getCapitalRecordByCountryIso2.mockReset()
    mocks.getCapitalPlacementAccuracyPercent.mockReset()
    mocks.getDailyChallenge.mockReset()

    mocks.getCapitalRecordByCountryIso2.mockReturnValue({
      capitalName: 'Lisbon',
      capitalLat: 38.7223,
      capitalLng: -9.1393,
    })
    mocks.getCapitalPlacementAccuracyPercent.mockResolvedValue(97)
    mocks.getDailyChallenge.mockResolvedValue({
      targetCountryIso2: 'PT',
      targetCountryName: 'Portugal',
    })
  })

  it('evaluates placement without prior server-side round state', async () => {
    const result = await submitCapitalPlacement({
      dayKey: '2026-06-06',
      lat: 38.72,
      lng: -9.13,
    })

    expect(mocks.getCapitalPlacementAccuracyPercent).toHaveBeenCalledWith(
      'PT',
      expect.any(Number),
    )
    expect(result).toEqual({
      status: 'answered',
      result: {
        guessPoint: { lat: 38.72, lng: -9.13 },
        actualPoint: { lat: 38.7223, lng: -9.1393 },
        distanceKm: expect.any(Number),
        accuracyPercent: 97,
      },
    })
  })
})
