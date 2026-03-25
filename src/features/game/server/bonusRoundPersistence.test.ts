import { beforeEach, describe, expect, it, vi } from 'vitest'
const mocks = vi.hoisted(() => ({
  supabaseAdminRequest: vi.fn(),
}))

vi.mock('../../../server/supabase/admin', () => ({
  supabaseAdminRequest: (...args: unknown[]) => mocks.supabaseAdminRequest(...args),
}))

vi.mock('./guessPersistence', () => ({
  IS_GUESS_PERSISTENCE_ENABLED: true,
}))

describe('bonusRoundPersistence', () => {
  beforeEach(() => {
    vi.resetModules()
    mocks.supabaseAdminRequest.mockReset()
  })

  it('falls back to select without accuracy_percent when column is missing', async () => {
    const { getPersistedBonusRoundResults } = await import('./bonusRoundPersistence')

    mocks.supabaseAdminRequest
      .mockRejectedValueOnce(
        new Error(
          'Supabase request failed (400 Bad Request): {"code":"42703","message":"column bonus_round_results.accuracy_percent does not exist"}',
        ),
      )
      .mockResolvedValueOnce([
        {
          day_key: '2026-03-25',
          client_user_id: 'u1',
          round_type: 'capital_guess',
          status: 'answered',
          answer_text: 'Brazzaville',
          guess_lat: null,
          guess_lng: null,
          actual_lat: null,
          actual_lng: null,
          distance_km: null,
          is_correct: true,
        },
      ])

    const result = await getPersistedBonusRoundResults('u1', '2026-03-25')

    expect(result.capital_guess?.accuracyPercent).toBeNull()
    expect(mocks.supabaseAdminRequest).toHaveBeenNthCalledWith(
      2,
      expect.objectContaining({
        query: expect.objectContaining({
          select:
            'day_key,client_user_id,round_type,status,answer_text,guess_lat,guess_lng,actual_lat,actual_lng,distance_km,is_correct',
        }),
      }),
    )
  })

  it('falls back to insert without accuracy_percent when column is missing', async () => {
    const { persistBonusRoundResult } = await import('./bonusRoundPersistence')

    mocks.supabaseAdminRequest
      .mockRejectedValueOnce(
        new Error(
          'Supabase request failed (400 Bad Request): {"code":"42703","message":"column bonus_round_results.accuracy_percent does not exist"}',
        ),
      )
      .mockResolvedValueOnce(undefined)

    await persistBonusRoundResult({
      dayKey: '2026-03-25',
      clientUserId: 'u1',
      roundType: 'capital_place',
      status: 'answered',
      answerText: null,
      guessPoint: { lat: 1, lng: 2 },
      actualPoint: { lat: 3, lng: 4 },
      distanceKm: 100,
      accuracyPercent: 75,
      isCorrect: null,
    })

    expect(mocks.supabaseAdminRequest).toHaveBeenNthCalledWith(
      2,
      expect.objectContaining({
        body: expect.not.objectContaining({
          accuracy_percent: expect.anything(),
        }),
      }),
    )
  })
})
