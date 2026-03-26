import type { FlagMutationResult, FlagResult } from '../types'
import type { BonusRoundResultRecord } from './bonusRoundPersistence'
import {
  getPersistedBonusRoundResult,
  persistBonusRoundResult,
} from './bonusRoundPersistence'
import { getFlagOptions } from './flagOptionsCatalog'
import { getDailyChallenge } from './getDailyChallenge'
import { getGuessStatus } from './getGuessStatus'
import { parseSubmitFlagInput } from './inputValidation'
import { assertSubmissionAllowed } from './submitRateLimit'

export interface SubmitFlagInput {
  dayKey: string
  clientUserId: string
  answerIso2: string
  overrideIso2?: string | null
}

function mapFlagRecordToResult(
  record: BonusRoundResultRecord,
  correctAnswerIso2: string,
): FlagResult {
  return {
    answerIso2: record.answerText,
    correctAnswerIso2,
    isCorrect: record.isCorrect,
  }
}

export async function submitFlag(
  input: SubmitFlagInput,
): Promise<FlagMutationResult> {
  const validatedInput = parseSubmitFlagInput(input)

  assertSubmissionAllowed(
    validatedInput.clientUserId,
    validatedInput.dayKey,
    'flag',
  )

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

  const existing = await getPersistedBonusRoundResult(
    validatedInput.clientUserId,
    validatedInput.dayKey,
    'flag',
  )
  const challenge = await getDailyChallenge(
    validatedInput.dayKey,
    validatedInput.overrideIso2,
  )

  if (existing) {
    return {
      status: existing.status,
      result: mapFlagRecordToResult(existing, challenge.targetCountryIso2),
    }
  }

  const options = await getFlagOptions(
    challenge.targetCountryIso2,
    validatedInput.dayKey,
  )

  if (!options || !options.includes(validatedInput.answerIso2)) {
    throw new Error('Invalid flag option.')
  }

  const record: BonusRoundResultRecord = {
    dayKey: validatedInput.dayKey,
    clientUserId: validatedInput.clientUserId,
    roundType: 'flag',
    status: 'answered',
    answerText: validatedInput.answerIso2,
    guessPoint: null,
    actualPoint: null,
    distanceKm: null,
    accuracyPercent: null,
    isCorrect: validatedInput.answerIso2 === challenge.targetCountryIso2,
  }

  try {
    await persistBonusRoundResult(record)

    return {
      status: record.status,
      result: mapFlagRecordToResult(record, challenge.targetCountryIso2),
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error)

    if (
      message.includes('23505') ||
      message.includes('bonus_round_results_unique')
    ) {
      const resolvedRecord = await getPersistedBonusRoundResult(
        validatedInput.clientUserId,
        validatedInput.dayKey,
        'flag',
      )

      if (resolvedRecord) {
        return {
          status: resolvedRecord.status,
          result: mapFlagRecordToResult(
            resolvedRecord,
            challenge.targetCountryIso2,
          ),
        }
      }
    }

    throw error
  }
}
