import type { FlagMutationResult } from '../types'
import { getFlagOptions } from './flagOptionsCatalog'
import { getDailyChallenge } from './getDailyChallenge'
import { parseSubmitFlagInput } from './inputValidation'

export interface SubmitFlagInput {
  dayKey: string
  answerIso2: string
  overrideIso2?: string | null
}

export async function submitFlag(
  input: SubmitFlagInput,
): Promise<FlagMutationResult> {
  const validatedInput = parseSubmitFlagInput(input)
  const challenge = await getDailyChallenge(
    validatedInput.dayKey,
    validatedInput.overrideIso2,
  )
  const options = await getFlagOptions(
    challenge.targetCountryIso2,
    validatedInput.dayKey,
  )

  if (!options?.includes(validatedInput.answerIso2)) {
    throw new Error('Invalid flag option.')
  }

  return {
    status: 'answered',
    result: {
      answerIso2: validatedInput.answerIso2,
      correctAnswerIso2: challenge.targetCountryIso2,
      isCorrect: validatedInput.answerIso2 === challenge.targetCountryIso2,
    },
  }
}
