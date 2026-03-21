import type { GuessFeedback, MapPoint } from '../types'
import { supabaseAdminRequest } from '../../../server/supabase/admin'

interface GuessRow {
  guess_lat: number
  guess_lng: number
}

interface PersistGuessInput {
  dayKey: string
  clientUserId: string
  ipCountry: string | null
  confirmedPoint: MapPoint
  feedback: GuessFeedback
}

export const IS_GUESS_PERSISTENCE_ENABLED =
  process.env.NODE_ENV === 'production'

const ephemeralGuessStore = new Map<string, MapPoint>()

function getEphemeralGuessKey(clientUserId: string, dayKey: string): string {
  return `${dayKey}:${clientUserId}`
}

export async function getPersistedGuess(
  clientUserId: string,
  dayKey: string,
): Promise<MapPoint | null> {
  if (!IS_GUESS_PERSISTENCE_ENABLED) {
    return ephemeralGuessStore.get(getEphemeralGuessKey(clientUserId, dayKey)) ?? null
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
    return null
  }

  return {
    lat: rows[0].guess_lat,
    lng: rows[0].guess_lng,
  }
}

export async function persistGuess(input: PersistGuessInput): Promise<void> {
  if (!IS_GUESS_PERSISTENCE_ENABLED) {
    ephemeralGuessStore.set(
      getEphemeralGuessKey(input.clientUserId, input.dayKey),
      input.confirmedPoint,
    )
    return
  }

  await supabaseAdminRequest({
    path: 'guesses',
    method: 'POST',
    body: {
      day_key: input.dayKey,
      client_user_id: input.clientUserId,
      ip_country: input.ipCountry,
      guess_lat: input.confirmedPoint.lat,
      guess_lng: input.confirmedPoint.lng,
      inside: input.feedback.inside,
      distance_km: input.feedback.distanceKm,
      direction: input.feedback.direction,
    },
    prefer: 'return=minimal',
  })
}
