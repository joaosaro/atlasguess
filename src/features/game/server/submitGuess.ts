import { SUBMIT_ERROR_MESSAGES } from '../lib/submitErrors'
import { getGuessStatus } from './getGuessStatus'
import { evaluateGuess } from './guessFeedback'
import { persistGuess } from './guessPersistence'
import { parseSubmitGuessInput } from './inputValidation'
import { assertGuessSubmissionAllowed } from './submitRateLimit'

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
  options?: {
    ipCountry?: string | null
    persistGuess?: boolean
  },
): Promise<SubmitGuessResult> {
  const validatedInput = parseSubmitGuessInput(input)

  assertGuessSubmissionAllowed(
    validatedInput.clientUserId,
    validatedInput.dayKey,
  )

  const feedback = await evaluateGuess({
    dayKey: validatedInput.dayKey,
    lat: validatedInput.lat,
    lng: validatedInput.lng,
    overrideIso2: validatedInput.overrideIso2,
  })

  if (options?.persistGuess === false) {
    return feedback
  }

  try {
    await persistGuess({
      dayKey: validatedInput.dayKey,
      clientUserId: validatedInput.clientUserId,
      ipCountry: options?.ipCountry ?? null,
      confirmedPoint: {
        lat: validatedInput.lat,
        lng: validatedInput.lng,
      },
      feedback,
    })
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error)

    console.error('submitGuess persist failure', {
      dayKey: validatedInput.dayKey,
      clientUserId: validatedInput.clientUserId,
      viewMode: validatedInput.viewMode,
      overrideIso2: validatedInput.overrideIso2 ?? null,
      ipCountry: options?.ipCountry ?? null,
      feedback: {
        inside: feedback.inside,
        distanceKm: feedback.distanceKm,
        direction: feedback.direction,
      },
      error: message,
    })

    if (message.includes('23505') || message.includes('guesses_one_per_day')) {
      const existingStatus = await getGuessStatus(
        validatedInput.clientUserId,
        validatedInput.dayKey,
        validatedInput.overrideIso2,
      )

      if (existingStatus.feedback) {
        return existingStatus.feedback
      }
    }

    if (
      message.includes('guesses_direction_check') ||
      (message.includes('direction') && message.includes('On target'))
    ) {
      throw new Error(SUBMIT_ERROR_MESSAGES.schemaOutOfDate)
    }

    throw new Error(SUBMIT_ERROR_MESSAGES.unavailable)
  }

  return feedback
}
