import type { GuessFeedback, MapPoint } from '../types'
import { evaluateGuess } from './guessFeedback'
import { getPersistedGuess } from './guessPersistence'

export interface GuessStatus {
  hasGuessed: boolean
  confirmedPoint: MapPoint | null
  feedback: GuessFeedback | null
}

export async function getGuessStatus(
  clientUserId: string,
  dayKey: string,
  overrideIso2?: string | null,
): Promise<GuessStatus> {
  const confirmedPoint = await getPersistedGuess(clientUserId, dayKey)

  if (!confirmedPoint) {
    return {
      hasGuessed: false,
      confirmedPoint: null,
      feedback: null,
    }
  }

  const feedback = await evaluateGuess({
    dayKey,
    lat: confirmedPoint.lat,
    lng: confirmedPoint.lng,
    overrideIso2,
  })

  return {
    hasGuessed: true,
    confirmedPoint,
    feedback,
  }
}
