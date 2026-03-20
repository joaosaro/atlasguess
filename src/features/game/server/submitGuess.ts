import { getIpCountryFromHeaders } from '../../../server/geo/ipCountry'
import { evaluateGuess } from './guessFeedback'
import { getGuessStatus } from './getGuessStatus'
import {
  IS_GUESS_PERSISTENCE_ENABLED,
  persistGuess,
} from './guessPersistence'

export interface SubmitGuessInput {
  dayKey: string
  clientUserId: string
  lat: number
  lng: number
  viewMode: 'globe' | 'map'
  overrideIso2?: string | null
}

export type SubmitGuessResult = Awaited<ReturnType<typeof evaluateGuess>>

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

  if (!IS_GUESS_PERSISTENCE_ENABLED) {
    return feedback
  }

  try {
    await persistGuess({
      dayKey: input.dayKey,
      clientUserId: input.clientUserId,
      confirmedPoint: {
        lat: input.lat,
        lng: input.lng,
      },
      feedback,
      ipCountry: requestHeaders ? getIpCountryFromHeaders(requestHeaders) : null,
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
