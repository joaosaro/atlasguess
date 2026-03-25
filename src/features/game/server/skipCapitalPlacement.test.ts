import { describe, expect, it, vi, beforeEach } from 'vitest'
import { skipCapitalPlacement } from './skipCapitalPlacement'

const mocks = vi.hoisted(() => ({
  getPersistedBonusRoundResult: vi.fn(),
  persistBonusRoundResult: vi.fn(),
  getCapitalRecordByCountryIso2: vi.fn(),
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

vi.mock('./getDailyChallenge', () => ({
  getDailyChallenge: (...args: unknown[]) => mocks.getDailyChallenge(...args),
}))

vi.mock('./getGuessStatus', () => ({
  getGuessStatus: (...args: unknown[]) => mocks.getGuessStatus(...args),
}))

describe('skipCapitalPlacement', () => {
  beforeEach(() => {
    mocks.getPersistedBonusRoundResult.mockReset()
    mocks.persistBonusRoundResult.mockReset()
    mocks.getCapitalRecordByCountryIso2.mockReset()
    mocks.getDailyChallenge.mockReset()
    mocks.getGuessStatus.mockReset()

    mocks.getCapitalRecordByCountryIso2.mockReturnValue({
      capitalName: 'Lisbon',
      capitalLat: 38.7223,
      capitalLng: -9.1393,
    })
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

  it('returns canonical answered status when a terminal record already exists', async () => {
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

    const result = await skipCapitalPlacement({
      dayKey: '2026-03-20',
      clientUserId: '550e8400-e29b-41d4-a716-446655440000',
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
  })

  it('returns skipped status after persisting a skip record', async () => {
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
      .mockResolvedValueOnce({
        dayKey: '2026-03-20',
        clientUserId: '550e8400-e29b-41d4-a716-446655440000',
        roundType: 'capital_place',
        status: 'skipped',
        answerText: null,
        guessPoint: null,
        actualPoint: { lat: 38.7223, lng: -9.1393 },
        distanceKm: null,
        accuracyPercent: null,
        isCorrect: null,
      })

    const result = await skipCapitalPlacement({
      dayKey: '2026-03-20',
      clientUserId: '550e8400-e29b-41d4-a716-446655440000',
    })

    expect(result).toEqual({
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
