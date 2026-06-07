import { evaluateGuess } from './guessFeedback'
import { parseSubmitGuessInput } from './inputValidation'

export interface SubmitGuessInput {
  dayKey: string
  lat: number
  lng: number
  viewMode: 'globe' | 'map'
  overrideIso2?: string | null
}

export type SubmitGuessResult = Awaited<ReturnType<typeof evaluateGuess>>

export async function submitGuess(
  input: SubmitGuessInput,
): Promise<SubmitGuessResult> {
  const validatedInput = parseSubmitGuessInput(input)

  return evaluateGuess({
    dayKey: validatedInput.dayKey,
    lat: validatedInput.lat,
    lng: validatedInput.lng,
    overrideIso2: validatedInput.overrideIso2,
  })
}
