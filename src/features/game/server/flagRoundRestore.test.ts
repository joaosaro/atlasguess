import { beforeEach, describe, expect, it, vi } from 'vitest'
import { skipFlag } from './skipFlag'
import { submitFlag } from './submitFlag'

const mocks = vi.hoisted(() => ({
  getPersistedBonusRoundResult: vi.fn(),
  persistBonusRoundResult: vi.fn(),
  getFlagOptions: vi.fn(),
  getDailyChallenge: vi.fn(),
  getGuessStatus: vi.fn(),
}))

vi.mock('./bonusRoundPersistence', () => ({
  getPersistedBonusRoundResult: (...args: unknown[]) =>
    mocks.getPersistedBonusRoundResult(...args),
  persistBonusRoundResult: (...args: unknown[]) =>
    mocks.persistBonusRoundResult(...args),
}))

vi.mock('./flagOptionsCatalog', () => ({
  getFlagOptions: (...args: unknown[]) => mocks.getFlagOptions(...args),
}))

vi.mock('./getDailyChallenge', () => ({
  getDailyChallenge: (...args: unknown[]) => mocks.getDailyChallenge(...args),
}))

vi.mock('./getGuessStatus', () => ({
  getGuessStatus: (...args: unknown[]) => mocks.getGuessStatus(...args),
}))

describe('flag round terminal restore', () => {
  beforeEach(() => {
    mocks.getPersistedBonusRoundResult.mockReset()
    mocks.persistBonusRoundResult.mockReset()
    mocks.getFlagOptions.mockReset()
    mocks.getDailyChallenge.mockReset()
    mocks.getGuessStatus.mockReset()

    mocks.getDailyChallenge.mockResolvedValue({
      targetCountryIso2: 'PT',
      targetCountryName: 'Portugal',
    })
    mocks.getGuessStatus.mockResolvedValue({
      hasGuessed: true,
      confirmedPoint: { lat: 38.72, lng: -9.13 },
      feedback: { inside: true },
    })
    mocks.getFlagOptions.mockResolvedValue([
      'PT',
      'ES',
      'IT',
      'FR',
      'AD',
      'MC',
      'SM',
      'VA',
    ])
  })

  it('submitFlag returns an existing answered record without re-persisting', async () => {
    mocks.getPersistedBonusRoundResult
      .mockResolvedValueOnce({
        dayKey: '2026-03-25',
        clientUserId: '550e8400-e29b-41d4-a716-446655440000',
        roundType: 'capital_place',
        status: 'answered',
        answerText: null,
        guessPoint: { lat: 38.72, lng: -9.13 },
        actualPoint: { lat: 38.72, lng: -9.13 },
        distanceKm: 0,
        accuracyPercent: 100,
        isCorrect: null,
      })
      .mockResolvedValueOnce({
        dayKey: '2026-03-25',
        clientUserId: '550e8400-e29b-41d4-a716-446655440000',
        roundType: 'flag',
        status: 'answered',
        answerText: 'ES',
        guessPoint: null,
        actualPoint: null,
        distanceKm: null,
        accuracyPercent: null,
        isCorrect: false,
      })

    const result = await submitFlag({
      dayKey: '2026-03-25',
      clientUserId: '550e8400-e29b-41d4-a716-446655440000',
      answerIso2: 'PT',
    })

    expect(result).toEqual({
      status: 'answered',
      result: {
        answerIso2: 'ES',
        correctAnswerIso2: 'PT',
        isCorrect: false,
      },
    })
    expect(mocks.persistBonusRoundResult).not.toHaveBeenCalled()
    expect(mocks.getFlagOptions).not.toHaveBeenCalled()
  })

  it('skipFlag returns an existing terminal record without overwriting it', async () => {
    mocks.getPersistedBonusRoundResult
      .mockResolvedValueOnce({
        dayKey: '2026-03-25',
        clientUserId: '550e8400-e29b-41d4-a716-446655440000',
        roundType: 'capital_place',
        status: 'skipped',
        answerText: null,
        guessPoint: null,
        actualPoint: { lat: 38.72, lng: -9.13 },
        distanceKm: null,
        accuracyPercent: null,
        isCorrect: null,
      })
      .mockResolvedValueOnce({
        dayKey: '2026-03-25',
        clientUserId: '550e8400-e29b-41d4-a716-446655440000',
        roundType: 'flag',
        status: 'answered',
        answerText: 'ES',
        guessPoint: null,
        actualPoint: null,
        distanceKm: null,
        accuracyPercent: null,
        isCorrect: false,
      })

    const result = await skipFlag({
      dayKey: '2026-03-25',
      clientUserId: '550e8400-e29b-41d4-a716-446655440000',
    })

    expect(result).toEqual({
      status: 'answered',
      result: {
        answerIso2: 'ES',
        correctAnswerIso2: 'PT',
        isCorrect: false,
      },
    })
    expect(mocks.persistBonusRoundResult).not.toHaveBeenCalled()
  })
})
