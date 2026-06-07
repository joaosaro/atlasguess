import type { CapitalPlacementMutationResult } from '../types'
import { getCapitalRecordByCountryIso2 } from './capitalCatalog'
import { getCapitalPlacementAccuracyPercent } from './capitalPlacementAccuracy'
import { getDailyChallenge } from './getDailyChallenge'
import { getDistanceKm } from './geoMath'
import { parseSubmitCapitalPlacementInput } from './inputValidation'

export interface SubmitCapitalPlacementInput {
  dayKey: string
  lat: number
  lng: number
  overrideIso2?: string | null
}

export async function submitCapitalPlacement(
  input: SubmitCapitalPlacementInput,
): Promise<CapitalPlacementMutationResult> {
  const validatedInput = parseSubmitCapitalPlacementInput(input)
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

  const actualPoint = {
    lat: capitalRecord.capitalLat,
    lng: capitalRecord.capitalLng,
  }
  const distanceKm = getDistanceKm(
    validatedInput.lat,
    validatedInput.lng,
    actualPoint.lat,
    actualPoint.lng,
  )
  const accuracyPercent = await getCapitalPlacementAccuracyPercent(
    challenge.targetCountryIso2,
    distanceKm,
  )

  return {
    status: 'answered',
    result: {
      guessPoint: {
        lat: validatedInput.lat,
        lng: validatedInput.lng,
      },
      actualPoint,
      distanceKm,
      accuracyPercent,
    },
  }
}
