import type { FlagMutationResult } from '../types'
import type { BonusRoundResultRecord } from './bonusRoundPersistence'
import {
  getPersistedBonusRoundResult,
  persistBonusRoundResult,
} from './bonusRoundPersistence'
import { getDailyChallenge } from './getDailyChallenge'
import { getGuessStatus } from './getGuessStatus'
import { parseGuessStatusInput } from './inputValidation'
import { assertSubmissionAllowed } from './submitRateLimit'

export async function skipFlag(input: {
  dayKey: string
  clientUserId: string
  overrideIso2?: string | null
}): Promise<FlagMutationResult> {
  const validatedInput = parseGuessStatusInput(input)

  assertSubmissionAllowed(validatedInput.clientUserId, validatedInput.dayKey, 'flag')

  const capitalPlacementResult = await getPersistedBonusRoundResult(
    validatedInput.clientUserId,
    validatedInput.dayKey,
    'capital_place',
  )
  const mainRoundStatus = await getGuessStatus(
    validatedInput.clientUserId,
    validatedInput.dayKey,
    validatedInput.overrideIso2,
  )

  if (!mainRoundStatus.hasGuessed) {
    throw new Error('Flag challenge unlocks after the daily round reveals.')
  }

  if (!capitalPlacementResult) {
    throw new Error('Flag challenge unlocks after capital placement.')
  }

  const challenge = await getDailyChallenge(
    validatedInput.dayKey,
    validatedInput.overrideIso2,
  )
  const existing = await getPersistedBonusRoundResult(
    validatedInput.clientUserId,
    validatedInput.dayKey,
    'flag',
  )

  if (existing) {
    return {
      status: existing.status,
      result: {
        answerIso2: existing.answerText,
        correctAnswerIso2: challenge.targetCountryIso2,
        isCorrect: existing.isCorrect,
      },
    }
  }

  const record: BonusRoundResultRecord = {
    dayKey: validatedInput.dayKey,
    clientUserId: validatedInput.clientUserId,
    roundType: 'flag',
    status: 'skipped',
    answerText: null,
    guessPoint: null,
    actualPoint: null,
    distanceKm: null,
    accuracyPercent: null,
    isCorrect: null,
  }

  try {
    await persistBonusRoundResult(record)
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error)

    if (!message.includes('23505') && !message.includes('bonus_round_results_unique')) {
      throw error
    }
  }

  const resolvedRecord =
    (await getPersistedBonusRoundResult(
      validatedInput.clientUserId,
      validatedInput.dayKey,
      'flag',
    )) ?? record

  return {
    status: resolvedRecord.status,
    result: {
      answerIso2: resolvedRecord.answerText,
      correctAnswerIso2: challenge.targetCountryIso2,
      isCorrect: resolvedRecord.isCorrect,
    },
  }
}
