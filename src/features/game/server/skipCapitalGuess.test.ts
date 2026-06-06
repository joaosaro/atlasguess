import { beforeEach, describe, expect, it, vi } from 'vitest'
import { skipCapitalGuess } from './skipCapitalGuess'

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

describe('skipCapitalGuess', () => {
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

  it('returns the canonical capital without retaining a skip record', async () => {
    await expect(skipCapitalGuess({ dayKey: '2026-06-06' })).resolves.toEqual({
      status: 'skipped',
      result: {
        answer: null,
        isCorrect: null,
        correctAnswer: 'Lisbon',
      },
    })
  })
})
