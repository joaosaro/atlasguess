import { describe, expect, it, vi, beforeEach } from 'vitest'
import { submitCapitalGuess } from './submitCapitalGuess'

const mocks = vi.hoisted(() => ({
  getPersistedBonusRoundResult: vi.fn(),
  persistBonusRoundResult: vi.fn(),
  getCapitalGuessOptions: vi.fn(),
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

vi.mock('./capitalOptionsCatalog', () => ({
  getCapitalGuessOptions: (...args: unknown[]) =>
    mocks.getCapitalGuessOptions(...args),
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

describe('submitCapitalGuess behavior', () => {
  beforeEach(() => {
    mocks.getPersistedBonusRoundResult.mockReset()
    mocks.persistBonusRoundResult.mockReset()
    mocks.getCapitalGuessOptions.mockReset()
    mocks.getCapitalRecordByCountryIso2.mockReset()
    mocks.getDailyChallenge.mockReset()
    mocks.getGuessStatus.mockReset()

    mocks.getPersistedBonusRoundResult.mockResolvedValue(null)
    mocks.getCapitalGuessOptions.mockResolvedValue([
      'Lisbon',
      'Porto',
      'Braga',
    ])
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

  it('returns isCorrect false for a wrong capital answer', async () => {
    const result = await submitCapitalGuess({
      dayKey: '2026-03-20',
      clientUserId: '550e8400-e29b-41d4-a716-446655440000',
      answerText: 'Porto',
    })

    expect(result).toEqual({
      status: 'answered',
      result: {
        answer: 'Porto',
        isCorrect: false,
        correctAnswer: 'Lisbon',
      },
    })
    expect(mocks.persistBonusRoundResult).toHaveBeenCalledWith(
      expect.objectContaining({
        answerText: 'Porto',
        isCorrect: false,
      }),
    )
  })
})
