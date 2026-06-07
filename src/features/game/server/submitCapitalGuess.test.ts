import { beforeEach, describe, expect, it, vi } from 'vitest'
import { submitCapitalGuess } from './submitCapitalGuess'

const mocks = vi.hoisted(() => ({
  getCapitalGuessOptions: vi.fn(),
  getCapitalRecordByCountryIso2: vi.fn(),
  getDailyChallenge: vi.fn(),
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

describe('submitCapitalGuess', () => {
  beforeEach(() => {
    mocks.getCapitalGuessOptions.mockReset()
    mocks.getCapitalRecordByCountryIso2.mockReset()
    mocks.getDailyChallenge.mockReset()

    mocks.getCapitalGuessOptions.mockResolvedValue([
      'Lisbon',
      'Porto',
      'Madrid',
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
  })

  it('evaluates an offered answer without prior server-side round state', async () => {
    await expect(
      submitCapitalGuess({
        dayKey: '2026-06-06',
        answerText: 'Porto',
      }),
    ).resolves.toEqual({
      status: 'answered',
      result: {
        answer: 'Porto',
        isCorrect: false,
        correctAnswer: 'Lisbon',
      },
    })
  })

  it('rejects an answer outside the deterministic option set', async () => {
    await expect(
      submitCapitalGuess({
        dayKey: '2026-06-06',
        answerText: 'Tokyo',
      }),
    ).rejects.toThrow('Invalid capital option.')
  })
})
