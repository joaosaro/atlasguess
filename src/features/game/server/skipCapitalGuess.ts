import type { CapitalGuessMutationResult } from '../types'
import type { BonusRoundResultRecord } from './bonusRoundPersistence'
import {
  getPersistedBonusRoundResult,
  persistBonusRoundResult,
} from './bonusRoundPersistence'
import { getCapitalRecordByCountryIso2 } from './capitalCatalog'
import { getDailyChallenge } from './getDailyChallenge'
import { getGuessStatus } from './getGuessStatus'
import { parseGuessStatusInput } from './inputValidation'
import { assertSubmissionAllowed } from './submitRateLimit'

export async function skipCapitalGuess(input: {
  dayKey: string
  clientUserId: string
  overrideIso2?: string | null
}): Promise<CapitalGuessMutationResult> {
  const validatedInput = parseGuessStatusInput(input)

  assertSubmissionAllowed(
    validatedInput.clientUserId,
    validatedInput.dayKey,
    'capital_guess',
  )

  const challenge = await getDailyChallenge(
    validatedInput.dayKey,
    validatedInput.overrideIso2,
  )
  const mainRoundStatus = await getGuessStatus(
    validatedInput.clientUserId,
    validatedInput.dayKey,
    validatedInput.overrideIso2,
  )

  if (!mainRoundStatus.hasGuessed) {
    throw new Error('Capital challenge unlocks after the daily round reveals.')
  }

  const capitalRecord = getCapitalRecordByCountryIso2(challenge.targetCountryIso2)

  if (!capitalRecord) {
    throw new Error('Capital bonus is unavailable for this country.')
  }

  const existing = await getPersistedBonusRoundResult(
    validatedInput.clientUserId,
    validatedInput.dayKey,
    'capital_guess',
  )

  if (existing) {
    return {
      status: existing.status,
      result: {
        answer: existing.answerText,
        isCorrect: existing.isCorrect,
        correctAnswer: capitalRecord.capitalName,
      },
    }
  }

  const record: BonusRoundResultRecord = {
    dayKey: validatedInput.dayKey,
    clientUserId: validatedInput.clientUserId,
    roundType: 'capital_guess',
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
      'capital_guess',
    )) ?? record

  return {
    status: resolvedRecord.status,
    result: {
      answer: resolvedRecord.answerText,
      isCorrect: resolvedRecord.isCorrect,
      correctAnswer: capitalRecord.capitalName,
    },
  }
}
