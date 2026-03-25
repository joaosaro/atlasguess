import type { CapitalPlacementMutationResult } from '../types'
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

export async function skipCapitalPlacement(input: {
  dayKey: string
  clientUserId: string
  overrideIso2?: string | null
}): Promise<CapitalPlacementMutationResult> {
  const validatedInput = parseGuessStatusInput(input)

  assertSubmissionAllowed(
    validatedInput.clientUserId,
    validatedInput.dayKey,
    'capital_place',
  )

  const capitalGuessResult = await getPersistedBonusRoundResult(
    validatedInput.clientUserId,
    validatedInput.dayKey,
    'capital_guess',
  )
  const mainRoundStatus = await getGuessStatus(
    validatedInput.clientUserId,
    validatedInput.dayKey,
    validatedInput.overrideIso2,
  )

  if (!mainRoundStatus.hasGuessed) {
    throw new Error('Capital placement unlocks after the daily round reveals.')
  }

  if (!capitalGuessResult) {
    throw new Error('Capital placement unlocks after the capital challenge.')
  }

  const challenge = await getDailyChallenge(
    validatedInput.dayKey,
    validatedInput.overrideIso2,
  )
  const capitalRecord = getCapitalRecordByCountryIso2(challenge.targetCountryIso2)

  if (!capitalRecord) {
    throw new Error('Capital bonus is unavailable for this country.')
  }

  const actualPoint = {
    lat: capitalRecord.capitalLat,
    lng: capitalRecord.capitalLng,
  }
  const existing = await getPersistedBonusRoundResult(
    validatedInput.clientUserId,
    validatedInput.dayKey,
    'capital_place',
  )

  if (existing) {
    return {
      status: existing.status,
      result: {
        guessPoint: existing.guessPoint,
        actualPoint: existing.actualPoint ?? actualPoint,
        distanceKm: existing.distanceKm,
        accuracyPercent: existing.accuracyPercent,
      },
    }
  }

  const record: BonusRoundResultRecord = {
    dayKey: validatedInput.dayKey,
    clientUserId: validatedInput.clientUserId,
    roundType: 'capital_place',
    status: 'skipped',
    answerText: null,
    guessPoint: null,
    actualPoint,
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
      'capital_place',
    )) ?? record

  return {
    status: resolvedRecord.status,
    result: {
      guessPoint: resolvedRecord.guessPoint,
      actualPoint: resolvedRecord.actualPoint ?? actualPoint,
      distanceKm: resolvedRecord.distanceKm,
      accuracyPercent: resolvedRecord.accuracyPercent,
    },
  }
}
