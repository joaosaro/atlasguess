import type { CapitalGuessMutationResult } from '../types'
import { getCapitalRecordByCountryIso2 } from './capitalCatalog'
import { getCapitalGuessOptions } from './capitalOptionsCatalog'
import { getDailyChallenge } from './getDailyChallenge'
import { parseSubmitCapitalGuessInput } from './inputValidation'

export interface SubmitCapitalGuessInput {
  dayKey: string
  answerText: string
  overrideIso2?: string | null
}

export async function submitCapitalGuess(
  input: SubmitCapitalGuessInput,
): Promise<CapitalGuessMutationResult> {
  const validatedInput = parseSubmitCapitalGuessInput(input)
  const challenge = await getDailyChallenge(
    validatedInput.dayKey,
    validatedInput.overrideIso2,
  )
  const capitalRecord = getCapitalRecordByCountryIso2(
    challenge.targetCountryIso2,
  )

  if (!capitalRecord) {
    throw new Error('Capital bonus is unavailable for this country.')
  }

  const options = await getCapitalGuessOptions(
    challenge.targetCountryIso2,
    validatedInput.dayKey,
  )

  if (!options?.includes(validatedInput.answerText)) {
    throw new Error('Invalid capital option.')
  }

  return {
    status: 'answered',
    result: {
      answer: validatedInput.answerText,
      isCorrect: validatedInput.answerText === capitalRecord.capitalName,
      correctAnswer: capitalRecord.capitalName,
    },
  }
}
