import type { CapitalPlacementMutationResult } from '../types'
import type { SkipBonusRoundInput } from './inputValidation'
import { getCapitalRecordByCountryIso2 } from './capitalCatalog'
import { getDailyChallenge } from './getDailyChallenge'
import { parseDayInput } from './inputValidation'

export async function skipCapitalPlacement(
  input: SkipBonusRoundInput,
): Promise<CapitalPlacementMutationResult> {
  const validatedInput = parseDayInput(input)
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

  return {
    status: 'skipped',
    result: {
      guessPoint: null,
      actualPoint: {
        lat: capitalRecord.capitalLat,
        lng: capitalRecord.capitalLng,
      },
      distanceKm: null,
      accuracyPercent: null,
    },
  }
}
