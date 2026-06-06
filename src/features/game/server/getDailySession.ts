import type { DailySessionPayload } from '../types'
import { getCapitalRecordByCountryIso2 } from './capitalCatalog'
import { getCapitalGuessOptions } from './capitalOptionsCatalog'
import { getFlagOptions } from './flagOptionsCatalog'
import { getDailyChallenge } from './getDailyChallenge'

export async function getDailySession(
  dayKey: string,
  overrideIso2?: string | null,
): Promise<DailySessionPayload> {
  const challenge = await getDailyChallenge(dayKey, overrideIso2)
  const capitalRecord = getCapitalRecordByCountryIso2(
    challenge.targetCountryIso2,
  )
  const capitalGuessOptions = capitalRecord
    ? await getCapitalGuessOptions(challenge.targetCountryIso2, dayKey)
    : []
  const flagOptions = await getFlagOptions(
    challenge.targetCountryIso2,
    dayKey,
  )

  return {
    dayKey,
    challenge: {
      targetCountryIso2: challenge.targetCountryIso2,
      targetCountryName: challenge.targetCountryName,
    },
    bonusRounds: {
      capitalGuess: {
        options: capitalGuessOptions ?? [],
      },
      flag: {
        options: flagOptions ?? [],
      },
    },
  }
}
