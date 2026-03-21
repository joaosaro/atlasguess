import { vi } from 'vitest'
import { SUBMIT_ERROR_MESSAGES } from '../lib/submitErrors'
import { resetGuessSubmissionRateLimit } from './submitRateLimit'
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
  beforeEach(() => {
    mockEvaluateGuess.mockReset()
    mockGetGuessStatus.mockReset()
    mockPersistGuess.mockReset()
    resetGuessSubmissionRateLimit()
  })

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
      clientUserId: '550e8400-e29b-41d4-a716-446655440000',
      lat: 1,
      lng: 2,
      viewMode: 'map',
    }, {
      ipCountry: 'PT',
    })

    expect(result).toEqual(feedback)
    expect(mockPersistGuess).toHaveBeenCalledWith({
      dayKey: '2026-03-20',
      clientUserId: '550e8400-e29b-41d4-a716-446655440000',
      ipCountry: 'PT',
      confirmedPoint: { lat: 1, lng: 2 },
      feedback,
    })
  })

  it('rejects invalid coordinates before evaluating the guess', async () => {
    await expect(
      submitGuess({
        dayKey: '2026-03-20',
        clientUserId: '550e8400-e29b-41d4-a716-446655440000',
        lat: 120,
        lng: 2,
        viewMode: 'map',
      }),
    ).rejects.toThrow('Invalid lat coordinate.')

    expect(mockEvaluateGuess).not.toHaveBeenCalled()
  })

  it('throttles repeated submissions for the same user and day key', async () => {
    const feedback = {
      inside: false,
      distanceKm: 312,
      direction: 'NE',
      targetPoint: { lat: 40, lng: -3 },
      targetGeometry: {
        type: 'Polygon' as const,
        coordinates: [
          [
            [-10, 35],
            [-5, 35],
            [-5, 45],
            [-10, 45],
            [-10, 35],
          ],
        ],
      },
    }

    mockEvaluateGuess.mockResolvedValue(feedback)
    mockPersistGuess.mockResolvedValue(undefined)

    const input = {
      dayKey: '2026-03-20',
      clientUserId: '550e8400-e29b-41d4-a716-446655440000',
      lat: 1,
      lng: 2,
      viewMode: 'map' as const,
    }

    for (let index = 0; index < 6; index += 1) {
      await submitGuess(input, { persistGuess: false })
    }

    await expect(submitGuess(input, { persistGuess: false })).rejects.toThrow(
      SUBMIT_ERROR_MESSAGES.rateLimited,
    )
  })

  it('reports an outdated database schema when the direction constraint rejects On target', async () => {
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
    mockPersistGuess.mockRejectedValueOnce(
      new Error(
        'Supabase request failed (409 Conflict): new row violates check constraint "guesses_direction_check": direction = On target',
      ),
    )

    await expect(
      submitGuess({
        dayKey: '2026-03-20',
        clientUserId: '550e8400-e29b-41d4-a716-446655440000',
        lat: 1,
        lng: 2,
        viewMode: 'map',
      }),
    ).rejects.toThrow(SUBMIT_ERROR_MESSAGES.schemaOutOfDate)
  })
})
