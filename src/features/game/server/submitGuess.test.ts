import { beforeEach, describe, expect, it, vi } from 'vitest'
import { submitGuess } from './submitGuess'

const mockEvaluateGuess = vi.fn()

vi.mock('./guessFeedback', () => ({
  evaluateGuess: (...args: unknown[]) => mockEvaluateGuess(...args),
}))

describe('submitGuess', () => {
  beforeEach(() => {
    mockEvaluateGuess.mockReset()
  })

  it('evaluates repeated identical requests without retaining player state', async () => {
    const feedback = {
      inside: true,
      distanceKm: 0,
      direction: 'On target',
      targetPoint: { lat: 1, lng: 2 },
      targetGeometry: {
        type: 'Polygon' as const,
        coordinates: [
          [
            [0, 0],
            [1, 0],
            [1, 1],
            [0, 1],
            [0, 0],
          ],
        ],
      },
    }
    const input = {
      dayKey: '2026-06-06',
      lat: 1,
      lng: 2,
      viewMode: 'map' as const,
    }
    mockEvaluateGuess.mockResolvedValue(feedback)

    await expect(submitGuess(input)).resolves.toEqual(feedback)
    await expect(submitGuess(input)).resolves.toEqual(feedback)

    expect(mockEvaluateGuess).toHaveBeenCalledTimes(2)
    expect(mockEvaluateGuess).toHaveBeenCalledWith({
      dayKey: '2026-06-06',
      lat: 1,
      lng: 2,
      overrideIso2: undefined,
    })
  })

  it('rejects invalid coordinates before evaluation', async () => {
    await expect(
      submitGuess({
        dayKey: '2026-06-06',
        lat: 120,
        lng: 2,
        viewMode: 'map',
      }),
    ).rejects.toThrow('Invalid lat coordinate.')

    expect(mockEvaluateGuess).not.toHaveBeenCalled()
  })
})
