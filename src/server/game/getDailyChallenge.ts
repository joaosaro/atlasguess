import { createHash } from 'node:crypto'
import { getCountryCatalog } from './countryCatalog'
import { supabaseAdminRequest } from '../supabase/admin'

export interface DailyChallenge {
  dayKey: string
  targetCountryIso2: string
  targetCountryName: string
}

interface DailyChallengeRow {
  day_key: string
  country_iso2: string
  country_name: string
}

const DAY_KEY_PATTERN = /^\d{4}-\d{2}-\d{2}$/

async function getDeterministicCountry(dayKey: string) {
  const countryCatalog = await getCountryCatalog()

  if (countryCatalog.length === 0) {
    throw new Error('Country catalog is empty.')
  }

  const seed = `atlasguess:v1:${dayKey}`
  const digest = createHash('sha256').update(seed).digest()
  const value = digest.readUInt32BE(0)
  const index = value % countryCatalog.length
  return countryCatalog[index]
}

export async function getDailyChallenge(
  dayKey: string,
): Promise<DailyChallenge> {
  if (!DAY_KEY_PATTERN.test(dayKey)) {
    throw new Error('Invalid dayKey format. Expected YYYY-MM-DD.')
  }

  const existingRows = await supabaseAdminRequest<DailyChallengeRow[]>({
    method: 'GET',
    path: 'daily_challenges',
    query: {
      select: 'day_key,country_iso2,country_name',
      day_key: `eq.${dayKey}`,
      limit: '1',
    },
  })

  const existingRow = existingRows.at(0)

  if (existingRow) {
    return {
      dayKey: existingRow.day_key,
      targetCountryIso2: existingRow.country_iso2,
      targetCountryName: existingRow.country_name,
    }
  }

  const pickedCountry = await getDeterministicCountry(dayKey)
  const insertedRows = await supabaseAdminRequest<DailyChallengeRow[]>({
    method: 'POST',
    path: 'daily_challenges',
    query: {
      on_conflict: 'day_key',
      select: 'day_key,country_iso2,country_name',
    },
    body: [
      {
        day_key: dayKey,
        country_iso2: pickedCountry.iso2,
        country_name: pickedCountry.name,
      },
    ],
    prefer: 'resolution=merge-duplicates,return=representation',
  })

  const insertedRow = insertedRows.at(0)

  if (!insertedRow) {
    throw new Error('Failed to create daily challenge row.')
  }

  return {
    dayKey: insertedRow.day_key,
    targetCountryIso2: insertedRow.country_iso2,
    targetCountryName: insertedRow.country_name,
  }
}
