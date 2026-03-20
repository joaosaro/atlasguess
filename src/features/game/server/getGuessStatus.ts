import type { GuessFeedback, MapPoint } from '../types'
import { supabaseAdminRequest } from '../../../server/supabase/admin'
import { evaluateGuess } from './guessFeedback'

interface GuessRow {
  guess_lat: number
  guess_lng: number
}

export interface GuessStatus {
  hasGuessed: boolean
  confirmedPoint: MapPoint | null
  feedback: GuessFeedback | null
}

const IS_PRODUCTION = process.env.NODE_ENV === 'production'

export async function getGuessStatus(
  clientUserId: string,
  dayKey: string,
  overrideIso2?: string | null,
): Promise<GuessStatus> {
  if (!IS_PRODUCTION) {
    return {
      hasGuessed: false,
      confirmedPoint: null,
      feedback: null,
    }
  }

  const rows = await supabaseAdminRequest<GuessRow[]>({
    path: 'guesses',
    method: 'GET',
    query: {
      select: 'guess_lat,guess_lng',
      client_user_id: `eq.${clientUserId}`,
      day_key: `eq.${dayKey}`,
      limit: '1',
    },
  })

  if (rows.length === 0) {
    return {
      hasGuessed: false,
      confirmedPoint: null,
      feedback: null,
    }
  }

  const guess = rows[0]

  const confirmedPoint = {
    lat: guess.guess_lat,
    lng: guess.guess_lng,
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
