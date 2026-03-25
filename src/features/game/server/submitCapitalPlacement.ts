import type {
  CapitalPlacementMutationResult,
  CapitalPlacementResult,
} from '../types'
import type { BonusRoundResultRecord } from './bonusRoundPersistence'
import {
  getPersistedBonusRoundResult,
  persistBonusRoundResult,
} from './bonusRoundPersistence'
import { getCapitalRecordByCountryIso2 } from './capitalCatalog'
import { getCapitalPlacementAccuracyPercent } from './capitalPlacementAccuracy'
import { getDailyChallenge } from './getDailyChallenge'
import { getGuessStatus } from './getGuessStatus'
import { getDistanceKm } from './geoMath'
import { parseSubmitCapitalPlacementInput } from './inputValidation'
import { assertSubmissionAllowed } from './submitRateLimit'

function mapPlacementRecordToResult(
  record: BonusRoundResultRecord,
  actualPoint: { lat: number; lng: number } | null,
): CapitalPlacementResult {
  return {
    guessPoint: record.guessPoint,
    actualPoint: record.actualPoint ?? actualPoint,
    distanceKm: record.distanceKm,
    accuracyPercent: record.accuracyPercent,
  }
}

export async function submitCapitalPlacement(
  input: {
    dayKey: string
    clientUserId: string
    lat: number
    lng: number
    overrideIso2?: string | null
  },
): Promise<CapitalPlacementMutationResult> {
  const validatedInput = parseSubmitCapitalPlacementInput(input)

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

  const existing = await getPersistedBonusRoundResult(
    validatedInput.clientUserId,
    validatedInput.dayKey,
    'capital_place',
  )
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

  if (existing) {
    return {
      status: existing.status,
      result: mapPlacementRecordToResult(existing, actualPoint),
    }
  }

  const distanceKm = getDistanceKm(
    validatedInput.lat,
    validatedInput.lng,
    capitalRecord.capitalLat,
    capitalRecord.capitalLng,
  )
  const accuracyPercent = await getCapitalPlacementAccuracyPercent(
    challenge.targetCountryIso2,
    distanceKm,
  )

  const record: BonusRoundResultRecord = {
    dayKey: validatedInput.dayKey,
    clientUserId: validatedInput.clientUserId,
    roundType: 'capital_place',
    status: 'answered',
    answerText: null,
    guessPoint: {
      lat: validatedInput.lat,
      lng: validatedInput.lng,
    },
    actualPoint,
    distanceKm,
    accuracyPercent,
    isCorrect: null,
  }

  try {
    await persistBonusRoundResult(record)
    return {
      status: record.status,
      result: mapPlacementRecordToResult(record, actualPoint),
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error)

    if (message.includes('23505') || message.includes('bonus_round_results_unique')) {
      const resolvedRecord = await getPersistedBonusRoundResult(
        validatedInput.clientUserId,
        validatedInput.dayKey,
        'capital_place',
      )

      if (resolvedRecord) {
        return {
          status: resolvedRecord.status,
          result: mapPlacementRecordToResult(resolvedRecord, actualPoint),
        }
      }
    }

    throw error
  }
}
