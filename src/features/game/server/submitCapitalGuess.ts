import type { CapitalGuessMutationResult, CapitalGuessResult } from '../types'
import type { BonusRoundResultRecord } from './bonusRoundPersistence'
import {
  getPersistedBonusRoundResult,
  persistBonusRoundResult,
} from './bonusRoundPersistence'
import { getCapitalRecordByCountryIso2 } from './capitalCatalog'
import { getCapitalGuessOptions } from './capitalOptionsCatalog'
import { getDailyChallenge } from './getDailyChallenge'
import { getGuessStatus } from './getGuessStatus'
import { parseSubmitCapitalGuessInput } from './inputValidation'
import { assertSubmissionAllowed } from './submitRateLimit'

export interface SubmitCapitalGuessInput {
  dayKey: string
  clientUserId: string
  answerText: string
  overrideIso2?: string | null
}

export interface SubmitCapitalPlacementInput {
  dayKey: string
  clientUserId: string
  lat: number
  lng: number
  overrideIso2?: string | null
}

function mapCapitalGuessRecordToResult(
  record: BonusRoundResultRecord,
  correctAnswer: string | null,
): CapitalGuessResult {
  return {
    answer: record.answerText,
    isCorrect: record.isCorrect,
    correctAnswer,
  }
}

export async function submitCapitalGuess(
  input: SubmitCapitalGuessInput,
): Promise<CapitalGuessMutationResult> {
  const validatedInput = parseSubmitCapitalGuessInput(input)

  assertSubmissionAllowed(
    validatedInput.clientUserId,
    validatedInput.dayKey,
    'capital_guess',
  )

  const existing = await getPersistedBonusRoundResult(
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

  const capitalRecord = getCapitalRecordByCountryIso2(
    challenge.targetCountryIso2,
  )

  if (!capitalRecord) {
    throw new Error('Capital bonus is unavailable for this country.')
  }

  if (existing) {
    return {
      status: existing.status,
      result: mapCapitalGuessRecordToResult(existing, capitalRecord.capitalName),
    }
  }

  const options = await getCapitalGuessOptions(
    challenge.targetCountryIso2,
    validatedInput.dayKey,
  )

  if (!options || !options.includes(validatedInput.answerText)) {
    throw new Error('Invalid capital option.')
  }

  const persistedRecord: BonusRoundResultRecord = {
    dayKey: validatedInput.dayKey,
    clientUserId: validatedInput.clientUserId,
    roundType: 'capital_guess',
    status: 'answered',
    answerText: validatedInput.answerText,
    guessPoint: null,
    actualPoint: null,
    distanceKm: null,
    accuracyPercent: null,
    isCorrect: validatedInput.answerText === capitalRecord.capitalName,
  }

  try {
    await persistBonusRoundResult(persistedRecord)
    return {
      status: persistedRecord.status,
      result: mapCapitalGuessRecordToResult(
        persistedRecord,
        capitalRecord.capitalName,
      ),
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
        'capital_guess',
      )

      if (resolvedRecord) {
        return {
          status: resolvedRecord.status,
          result: mapCapitalGuessRecordToResult(
            resolvedRecord,
            capitalRecord.capitalName,
          ),
        }
      }
    }

    throw error
  }
}
