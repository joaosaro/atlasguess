import type { FlagMutationResult } from '../types'
import type { SkipBonusRoundInput } from './inputValidation'
import { getDailyChallenge } from './getDailyChallenge'
import { parseDayInput } from './inputValidation'

export async function skipFlag(
  input: SkipBonusRoundInput,
): Promise<FlagMutationResult> {
  const validatedInput = parseDayInput(input)
  const challenge = await getDailyChallenge(
    validatedInput.dayKey,
    validatedInput.overrideIso2,
  )

  return {
    status: 'skipped',
    result: {
      answerIso2: null,
      correctAnswerIso2: challenge.targetCountryIso2,
      isCorrect: null,
    },
  }
}
