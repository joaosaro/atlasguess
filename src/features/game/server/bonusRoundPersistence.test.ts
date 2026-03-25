import { vi } from 'vitest'
import {
  getPersistedBonusRoundResults,
  persistBonusRoundResult,
  resetBonusRoundPersistenceCompatibilityForTests,
} from './bonusRoundPersistence'

const mockSupabaseAdminRequest = vi.fn()

vi.mock('../../../server/supabase/admin', () => ({
  supabaseAdminRequest: (...args: unknown[]) => mockSupabaseAdminRequest(...args),
}))

vi.mock('./guessPersistence', () => ({
  IS_GUESS_PERSISTENCE_ENABLED: true,
}))

describe('bonusRoundPersistence compatibility', () => {
  beforeEach(() => {
    mockSupabaseAdminRequest.mockReset()
    resetBonusRoundPersistenceCompatibilityForTests()
  })

  it('retries reads without accuracy_percent when column is missing', async () => {
    mockSupabaseAdminRequest
      .mockRejectedValueOnce(
        new Error(
          'Supabase request failed (400 Bad Request): {"message":"column bonus_round_results.accuracy_percent does not exist"}',
        ),
      )
      .mockResolvedValueOnce([
        {
          day_key: '2026-03-25',
          client_user_id: '550e8400-e29b-41d4-a716-446655440000',
          round_type: 'capital_place',
          status: 'answered',
          answer_text: null,
          guess_lat: 10,
          guess_lng: 12,
          actual_lat: 11,
          actual_lng: 13,
          distance_km: 100,
          is_correct: null,
        },
      ])

    const result = await getPersistedBonusRoundResults(
      '550e8400-e29b-41d4-a716-446655440000',
      '2026-03-25',
    )

    expect(result.capital_place?.accuracyPercent).toBeNull()
    expect(mockSupabaseAdminRequest).toHaveBeenCalledTimes(2)
    expect(mockSupabaseAdminRequest.mock.calls[1][0].query.select).not.toContain(
      'accuracy_percent',
    )
  })

  it('retries writes without accuracy_percent when column is missing', async () => {
    mockSupabaseAdminRequest
      .mockRejectedValueOnce(
        new Error(
          'Supabase request failed (400 Bad Request): {"message":"column bonus_round_results.accuracy_percent does not exist"}',
        ),
      )
      .mockResolvedValueOnce(undefined)

    await persistBonusRoundResult({
      dayKey: '2026-03-25',
      clientUserId: '550e8400-e29b-41d4-a716-446655440000',
      roundType: 'capital_place',
      status: 'answered',
      answerText: null,
      guessPoint: { lat: 10, lng: 20 },
      actualPoint: { lat: 11, lng: 21 },
      distanceKm: 99,
      accuracyPercent: 50,
      isCorrect: null,
    })

    expect(mockSupabaseAdminRequest).toHaveBeenCalledTimes(2)
    expect(mockSupabaseAdminRequest.mock.calls[1][0].body).not.toHaveProperty(
      'accuracy_percent',
    )
  })
})
