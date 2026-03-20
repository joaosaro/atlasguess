import { vi } from 'vitest'
import { submitGuess } from './submitGuess'

const mockEvaluateGuess = vi.fn()
const mockGetGuessStatus = vi.fn()
const mockPersistGuess = vi.fn()

vi.mock('./guessFeedback', () => ({
  evaluateGuess: (...args: unknown[]) => mockEvaluateGuess(...args),
}))

vi.mock('./getGuessStatus', () => ({
  getGuessStatus: (...args: unknown[]) => mockGetGuessStatus(...args),
}))

vi.mock('./guessPersistence', () => ({
  IS_GUESS_PERSISTENCE_ENABLED: true,
  persistGuess: (...args: unknown[]) => mockPersistGuess(...args),
}))

describe('submitGuess', () => {
  it('returns the existing feedback when the unique constraint is hit', async () => {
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

    mockEvaluateGuess.mockResolvedValue(feedback)
    mockPersistGuess.mockRejectedValueOnce(new Error('23505 duplicate key'))
    mockGetGuessStatus.mockResolvedValue({
      hasGuessed: true,
      confirmedPoint: { lat: 1, lng: 2 },
      feedback,
    })

    const result = await submitGuess({
      dayKey: '2026-03-20',
      clientUserId: 'client-id',
      lat: 1,
      lng: 2,
      viewMode: 'map',
    }, {
      ipCountry: 'PT',
    })

    expect(result).toEqual(feedback)
    expect(mockPersistGuess).toHaveBeenCalledWith({
      dayKey: '2026-03-20',
      clientUserId: 'client-id',
      ipCountry: 'PT',
      confirmedPoint: { lat: 1, lng: 2 },
      feedback,
    })
  })
})
