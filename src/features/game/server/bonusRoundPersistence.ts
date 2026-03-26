import type { MapPoint } from '../types'
import { supabaseAdminRequest } from '../../../server/supabase/admin'
import { IS_GUESS_PERSISTENCE_ENABLED } from './guessPersistence'

export type BonusRoundType = 'capital_guess' | 'capital_place' | 'flag'
export type BonusRoundTerminalStatus = 'answered' | 'skipped'

export interface BonusRoundResultRecord {
  dayKey: string
  clientUserId: string
  roundType: BonusRoundType
  status: BonusRoundTerminalStatus
  answerText: string | null
  guessPoint: MapPoint | null
  actualPoint: MapPoint | null
  distanceKm: number | null
  accuracyPercent: number | null
  isCorrect: boolean | null
}

const ephemeralBonusRoundStore = new Map<string, BonusRoundResultRecord>()

function getEphemeralBonusRoundKey(
  clientUserId: string,
  dayKey: string,
  roundType: BonusRoundType,
): string {
  return `${dayKey}:${clientUserId}:${roundType}`
}

interface BonusRoundResultRow {
  day_key: string
  client_user_id: string
  round_type: BonusRoundType
  status: BonusRoundTerminalStatus
  answer_text: string | null
  guess_lat: number | null
  guess_lng: number | null
  actual_lat: number | null
  actual_lng: number | null
  distance_km: number | null
  accuracy_percent?: number | null
  is_correct: boolean | null
}

const BONUS_SELECT_WITH_ACCURACY =
  'day_key,client_user_id,round_type,status,answer_text,guess_lat,guess_lng,actual_lat,actual_lng,distance_km,accuracy_percent,is_correct'
const BONUS_SELECT_WITHOUT_ACCURACY =
  'day_key,client_user_id,round_type,status,answer_text,guess_lat,guess_lng,actual_lat,actual_lng,distance_km,is_correct'

let supportsAccuracyPercentColumn: boolean | null = null

function isMissingAccuracyPercentColumnError(error: unknown): boolean {
  const message = error instanceof Error ? error.message : String(error)
  return message.includes('42703') && message.includes('accuracy_percent')
}

function mapRowToRecord(row: BonusRoundResultRow): BonusRoundResultRecord {
  return {
    dayKey: row.day_key,
    clientUserId: row.client_user_id,
    roundType: row.round_type,
    status: row.status,
    answerText: row.answer_text,
    guessPoint:
      row.guess_lat === null || row.guess_lng === null
        ? null
        : { lat: row.guess_lat, lng: row.guess_lng },
    actualPoint:
      row.actual_lat === null || row.actual_lng === null
        ? null
        : { lat: row.actual_lat, lng: row.actual_lng },
    distanceKm: row.distance_km,
    accuracyPercent: row.accuracy_percent ?? null,
    isCorrect: row.is_correct,
  }
}

export async function getPersistedBonusRoundResults(
  clientUserId: string,
  dayKey: string,
): Promise<Partial<Record<BonusRoundType, BonusRoundResultRecord>>> {
  if (!IS_GUESS_PERSISTENCE_ENABLED) {
    const capitalGuess =
      ephemeralBonusRoundStore.get(
        getEphemeralBonusRoundKey(clientUserId, dayKey, 'capital_guess'),
      ) ?? null
    const capitalPlace =
      ephemeralBonusRoundStore.get(
        getEphemeralBonusRoundKey(clientUserId, dayKey, 'capital_place'),
      ) ?? null
    const flag =
      ephemeralBonusRoundStore.get(
        getEphemeralBonusRoundKey(clientUserId, dayKey, 'flag'),
      ) ?? null

    return {
      ...(capitalGuess ? { capital_guess: capitalGuess } : {}),
      ...(capitalPlace ? { capital_place: capitalPlace } : {}),
      ...(flag ? { flag } : {}),
    }
  }

  const baseQuery = {
    client_user_id: `eq.${clientUserId}`,
    day_key: `eq.${dayKey}`,
  }

  let rows: BonusRoundResultRow[]

  if (supportsAccuracyPercentColumn === false) {
    rows = await supabaseAdminRequest<BonusRoundResultRow[]>({
      path: 'bonus_round_results',
      method: 'GET',
      query: {
        ...baseQuery,
        select: BONUS_SELECT_WITHOUT_ACCURACY,
      },
    })
  } else {
    try {
      rows = await supabaseAdminRequest<BonusRoundResultRow[]>({
        path: 'bonus_round_results',
        method: 'GET',
        query: {
          ...baseQuery,
          select: BONUS_SELECT_WITH_ACCURACY,
        },
      })
      supportsAccuracyPercentColumn = true
    } catch (error) {
      if (!isMissingAccuracyPercentColumnError(error)) {
        throw error
      }

      supportsAccuracyPercentColumn = false
      rows = await supabaseAdminRequest<BonusRoundResultRow[]>({
        path: 'bonus_round_results',
        method: 'GET',
        query: {
          ...baseQuery,
          select: BONUS_SELECT_WITHOUT_ACCURACY,
        },
      })
    }
  }

  return rows.reduce<Partial<Record<BonusRoundType, BonusRoundResultRecord>>>(
    (accumulator, row) => {
      accumulator[row.round_type] = mapRowToRecord(row)
      return accumulator
    },
    {},
  )
}

export async function getPersistedBonusRoundResult(
  clientUserId: string,
  dayKey: string,
  roundType: BonusRoundType,
): Promise<BonusRoundResultRecord | null> {
  const results = await getPersistedBonusRoundResults(clientUserId, dayKey)
  return results[roundType] ?? null
}

export async function persistBonusRoundResult(
  input: BonusRoundResultRecord,
): Promise<BonusRoundResultRecord> {
  if (!IS_GUESS_PERSISTENCE_ENABLED) {
    ephemeralBonusRoundStore.set(
      getEphemeralBonusRoundKey(
        input.clientUserId,
        input.dayKey,
        input.roundType,
      ),
      input,
    )
    return input
  }

  const baseBody = {
    day_key: input.dayKey,
    client_user_id: input.clientUserId,
    round_type: input.roundType,
    status: input.status,
    answer_text: input.answerText,
    guess_lat: input.guessPoint?.lat ?? null,
    guess_lng: input.guessPoint?.lng ?? null,
    actual_lat: input.actualPoint?.lat ?? null,
    actual_lng: input.actualPoint?.lng ?? null,
    distance_km: input.distanceKm,
    is_correct: input.isCorrect,
  }

  if (supportsAccuracyPercentColumn === false) {
    await supabaseAdminRequest({
      path: 'bonus_round_results',
      method: 'POST',
      body: baseBody,
      prefer: 'return=minimal',
    })
  } else {
    try {
      await supabaseAdminRequest({
        path: 'bonus_round_results',
        method: 'POST',
        body: {
          ...baseBody,
          accuracy_percent: input.accuracyPercent,
        },
        prefer: 'return=minimal',
      })
      supportsAccuracyPercentColumn = true
    } catch (error) {
      if (!isMissingAccuracyPercentColumnError(error)) {
        throw error
      }

      supportsAccuracyPercentColumn = false
      await supabaseAdminRequest({
        path: 'bonus_round_results',
        method: 'POST',
        body: baseBody,
        prefer: 'return=minimal',
      })
    }
  }

  return input
}
