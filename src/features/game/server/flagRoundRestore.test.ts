import { beforeEach, describe, expect, it, vi } from 'vitest'
import { skipFlag } from './skipFlag'
import { submitFlag } from './submitFlag'

const mocks = vi.hoisted(() => ({
  getFlagOptions: vi.fn(),
  getDailyChallenge: vi.fn(),
}))

vi.mock('./flagOptionsCatalog', () => ({
  getFlagOptions: (...args: unknown[]) => mocks.getFlagOptions(...args),
}))

vi.mock('./getDailyChallenge', () => ({
  getDailyChallenge: (...args: unknown[]) => mocks.getDailyChallenge(...args),
}))

describe('stateless flag evaluation', () => {
  beforeEach(() => {
    mocks.getFlagOptions.mockReset()
    mocks.getDailyChallenge.mockReset()
    mocks.getDailyChallenge.mockResolvedValue({
      targetCountryIso2: 'PT',
      targetCountryName: 'Portugal',
    })
    mocks.getFlagOptions.mockResolvedValue(['PT', 'ES', 'FR'])
  })

  it('evaluates an offered flag without prior server-side state', async () => {
    await expect(
      submitFlag({
        dayKey: '2026-06-06',
        answerIso2: 'ES',
      }),
    ).resolves.toEqual({
      status: 'answered',
      result: {
        answerIso2: 'ES',
        correctAnswerIso2: 'PT',
        isCorrect: false,
      },
    })
  })

  it('returns the canonical flag when skipped', async () => {
    await expect(skipFlag({ dayKey: '2026-06-06' })).resolves.toEqual({
      status: 'skipped',
      result: {
        answerIso2: null,
        correctAnswerIso2: 'PT',
        isCorrect: null,
      },
    })
  })
})
