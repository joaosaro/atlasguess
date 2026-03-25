import { vi } from 'vitest'
import { submitCapitalPlacement } from './submitCapitalPlacement'

const mocks = vi.hoisted(() => ({
  getPersistedBonusRoundResult: vi.fn(),
  persistBonusRoundResult: vi.fn(),
  getCapitalRecordByCountryIso2: vi.fn(),
  getCapitalPlacementAccuracyPercent: vi.fn(),
  getDailyChallenge: vi.fn(),
  getGuessStatus: vi.fn(),
}))

vi.mock('./bonusRoundPersistence', () => ({
  getPersistedBonusRoundResult: (...args: unknown[]) =>
    mocks.getPersistedBonusRoundResult(...args),
  persistBonusRoundResult: (...args: unknown[]) =>
    mocks.persistBonusRoundResult(...args),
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

vi.mock('./getGuessStatus', () => ({
  getGuessStatus: (...args: unknown[]) => mocks.getGuessStatus(...args),
}))

describe('submitCapitalPlacement', () => {
  beforeEach(() => {
    mocks.getPersistedBonusRoundResult.mockReset()
    mocks.persistBonusRoundResult.mockReset()
    mocks.getCapitalRecordByCountryIso2.mockReset()
    mocks.getCapitalPlacementAccuracyPercent.mockReset()
    mocks.getDailyChallenge.mockReset()
    mocks.getGuessStatus.mockReset()

    mocks.getPersistedBonusRoundResult
      .mockResolvedValueOnce({
        dayKey: '2026-03-20',
        clientUserId: '550e8400-e29b-41d4-a716-446655440000',
        roundType: 'capital_guess',
        status: 'answered',
        answerText: 'Lisbon',
        guessPoint: null,
        actualPoint: null,
        distanceKm: null,
        accuracyPercent: null,
        isCorrect: true,
      })
      .mockResolvedValueOnce(null)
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
    mocks.getGuessStatus.mockResolvedValue({
      hasGuessed: true,
      confirmedPoint: { lat: 38.72, lng: -9.13 },
      feedback: { inside: true },
    })
  })

  it('returns the existing capital placement result when already answered', async () => {
    mocks.getPersistedBonusRoundResult
      .mockReset()
      .mockResolvedValueOnce({
        dayKey: '2026-03-20',
        clientUserId: '550e8400-e29b-41d4-a716-446655440000',
        roundType: 'capital_guess',
        status: 'answered',
        answerText: 'Lisbon',
        guessPoint: null,
        actualPoint: null,
        distanceKm: null,
        accuracyPercent: null,
        isCorrect: true,
      })
      .mockResolvedValueOnce({
        dayKey: '2026-03-20',
        clientUserId: '550e8400-e29b-41d4-a716-446655440000',
        roundType: 'capital_place',
        status: 'answered',
        answerText: null,
        guessPoint: { lat: 38.7, lng: -9.1 },
        actualPoint: { lat: 38.7223, lng: -9.1393 },
        distanceKm: 4.2,
        accuracyPercent: 97,
        isCorrect: null,
      })

    const result = await submitCapitalPlacement({
      dayKey: '2026-03-20',
      clientUserId: '550e8400-e29b-41d4-a716-446655440000',
      lat: 0,
      lng: 0,
    })

    expect(result).toEqual({
      status: 'answered',
      result: {
        guessPoint: { lat: 38.7, lng: -9.1 },
        actualPoint: { lat: 38.7223, lng: -9.1393 },
        distanceKm: 4.2,
        accuracyPercent: 97,
      },
    })
    expect(mocks.persistBonusRoundResult).not.toHaveBeenCalled()
  })

  it('rejects submissions before capital guess is terminal', async () => {
    mocks.getPersistedBonusRoundResult
      .mockReset()
      .mockResolvedValueOnce(null)

    await expect(
      submitCapitalPlacement({
        dayKey: '2026-03-20',
        clientUserId: '550e8400-e29b-41d4-a716-446655440000',
        lat: 38.72,
        lng: -9.13,
      }),
    ).rejects.toThrow('Capital placement unlocks after the capital challenge.')
  })

  it('calculates and persists normalized capital accuracy', async () => {
    const result = await submitCapitalPlacement({
      dayKey: '2026-03-20',
      clientUserId: '550e8400-e29b-41d4-a716-446655440000',
      lat: 38.72,
      lng: -9.13,
    })

    expect(mocks.getCapitalPlacementAccuracyPercent).toHaveBeenCalledWith(
      'PT',
      expect.any(Number),
    )
    expect(mocks.persistBonusRoundResult).toHaveBeenCalledWith(
      expect.objectContaining({
        roundType: 'capital_place',
        accuracyPercent: 97,
      }),
    )
    expect(result).toEqual(
      expect.objectContaining({
        status: 'answered',
        result: expect.objectContaining({
          accuracyPercent: 97,
        }),
      }),
    )
  })
})
