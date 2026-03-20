import { getIpCountryFromHeaders } from '../../../server/geo/ipCountry'
import { supabaseAdminRequest } from '../../../server/supabase/admin'
import { evaluateGuess } from './guessFeedback'
import { getGuessStatus } from './getGuessStatus'

export interface SubmitGuessInput {
  dayKey: string
  clientUserId: string
  lat: number
  lng: number
  viewMode: 'globe' | 'map'
  overrideIso2?: string | null
}

export type SubmitGuessResult = Awaited<ReturnType<typeof evaluateGuess>>

const IS_PRODUCTION = process.env.NODE_ENV === 'production'

export async function submitGuess(
  input: SubmitGuessInput,
  requestHeaders?: Headers,
): Promise<SubmitGuessResult> {
  const feedback = await evaluateGuess({
    dayKey: input.dayKey,
    lat: input.lat,
    lng: input.lng,
    overrideIso2: input.overrideIso2,
  })

  if (!IS_PRODUCTION) {
    return feedback
  }

  try {
    await supabaseAdminRequest({
      path: 'guesses',
      method: 'POST',
      body: {
        day_key: input.dayKey,
        client_user_id: input.clientUserId,
        guess_lat: input.lat,
        guess_lng: input.lng,
        inside: feedback.inside,
        distance_km: feedback.distanceKm,
        direction: feedback.direction,
        ip_country: requestHeaders
          ? getIpCountryFromHeaders(requestHeaders)
          : null,
      },
      prefer: 'return=minimal',
    })
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error)

    if (message.includes('23505') || message.includes('guesses_one_per_day')) {
      const existingStatus = await getGuessStatus(
        input.clientUserId,
        input.dayKey,
        input.overrideIso2,
      )

      if (existingStatus.feedback) {
        return existingStatus.feedback
      }
    }

    throw error
  }

  return feedback
}
