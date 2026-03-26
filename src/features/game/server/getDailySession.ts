import type { DailySessionPayload } from '../types'
import { getPersistedBonusRoundResults } from './bonusRoundPersistence'
import { getCapitalRecordByCountryIso2 } from './capitalCatalog'
import { getCapitalGuessOptions } from './capitalOptionsCatalog'
import { getFlagOptions } from './flagOptionsCatalog'
import { getDailyChallenge } from './getDailyChallenge'
import { getGuessStatus } from './getGuessStatus'

export async function getDailySession(
  clientUserId: string,
  dayKey: string,
  overrideIso2?: string | null,
): Promise<DailySessionPayload> {
  const challenge = await getDailyChallenge(dayKey, overrideIso2)
  const mainRound = await getGuessStatus(clientUserId, dayKey, overrideIso2)
  const capitalRecord = getCapitalRecordByCountryIso2(
    challenge.targetCountryIso2,
  )
  let bonusResults: Awaited<ReturnType<typeof getPersistedBonusRoundResults>> =
    {}

  try {
    bonusResults = await getPersistedBonusRoundResults(clientUserId, dayKey)
  } catch (error) {
    console.warn('[AtlasGuess] Failed to load bonus round results.', error)
  }

  const capitalGuessResult = bonusResults.capital_guess ?? null
  const capitalPlaceResult = bonusResults.capital_place ?? null
  const flagResult = bonusResults.flag ?? null
  const canOfferCapitalBonus = capitalRecord !== null
  const shouldLoadFlagOptions = mainRound.hasGuessed && canOfferCapitalBonus
  const capitalGuessOptions = canOfferCapitalBonus
    ? await getCapitalGuessOptions(challenge.targetCountryIso2, dayKey)
    : null
  const flagOptions = shouldLoadFlagOptions
    ? await getFlagOptions(challenge.targetCountryIso2, dayKey)
    : null
  const capitalGuessStatus =
    !mainRound.hasGuessed || !canOfferCapitalBonus || !capitalGuessOptions
      ? 'locked'
      : capitalGuessResult
        ? capitalGuessResult.status
        : 'available'
  const capitalPlaceStatus =
    !mainRound.hasGuessed || !canOfferCapitalBonus
      ? 'locked'
      : capitalPlaceResult
        ? capitalPlaceResult.status
        : capitalGuessResult
          ? 'available'
          : 'locked'
  const flagStatus =
    !mainRound.hasGuessed || !flagOptions
      ? 'locked'
      : flagResult
        ? flagResult.status
        : capitalPlaceResult
          ? 'available'
          : 'locked'

  return {
    dayKey,
    challenge: {
      targetCountryIso2: challenge.targetCountryIso2,
      targetCountryName: challenge.targetCountryName,
    },
    mainRound: {
      hasGuessed: mainRound.hasGuessed,
      confirmedPoint: mainRound.confirmedPoint,
      feedback: mainRound.feedback,
    },
    bonusRounds: {
      capitalGuess: {
        status: capitalGuessStatus,
        options:
          mainRound.hasGuessed && capitalGuessStatus === 'available'
            ? capitalGuessOptions
            : null,
        result: capitalGuessResult
          ? {
              answer: capitalGuessResult.answerText,
              isCorrect: capitalGuessResult.isCorrect,
              correctAnswer: capitalRecord?.capitalName ?? null,
            }
          : null,
      },
      capitalPlace: {
        status: capitalPlaceStatus,
        result: capitalPlaceResult
          ? {
              guessPoint: capitalPlaceResult.guessPoint,
              actualPoint:
                capitalPlaceResult.actualPoint ??
                (capitalRecord
                  ? {
                      lat: capitalRecord.capitalLat,
                      lng: capitalRecord.capitalLng,
                    }
                  : null),
              distanceKm: capitalPlaceResult.distanceKm,
              accuracyPercent: capitalPlaceResult.accuracyPercent,
            }
          : null,
      },
      flag: {
        status: flagStatus,
        options: mainRound.hasGuessed ? flagOptions : null,
        result: flagResult
          ? {
              answerIso2: flagResult.answerText,
              correctAnswerIso2: challenge.targetCountryIso2,
              isCorrect: flagResult.isCorrect,
            }
          : null,
      },
    },
  }
}
