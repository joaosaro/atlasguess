import { createHash } from 'node:crypto'
import dailyCountryScheduleSource from '../../../../data/daily-country-schedule.json?raw'
import { getCountryCatalog } from './countryCatalog'

export interface DailyChallenge {
  dayKey: string
  targetCountryIso2: string
  targetCountryName: string
}

const DAY_KEY_PATTERN = /^\d{4}-\d{2}-\d{2}$/
let dailyCountryScheduleCache: Record<string, string> | null = null

function getDailyCountrySchedule() {
  if (dailyCountryScheduleCache) {
    return dailyCountryScheduleCache
  }

  try {
    dailyCountryScheduleCache =
      typeof dailyCountryScheduleSource === 'string'
        ? (JSON.parse(dailyCountryScheduleSource) as Record<string, string>)
        : ((dailyCountryScheduleSource ?? {}) as Record<string, string>)
  } catch {
    dailyCountryScheduleCache = {}
  }

  return dailyCountryScheduleCache
}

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

async function getOverrideCountry(overrideIso2: string) {
  const countryCatalog = await getCountryCatalog()
  return countryCatalog.find((country) => country.iso2 === overrideIso2) ?? null
}

async function getScheduledCountry(dayKey: string) {
  const iso2 = getDailyCountrySchedule()[dayKey]

  if (!iso2) {
    return null
  }

  return getOverrideCountry(iso2)
}

export async function getDailyChallenge(
  dayKey: string,
  overrideIso2?: string | null,
): Promise<DailyChallenge> {
  if (!DAY_KEY_PATTERN.test(dayKey)) {
    throw new Error('Invalid dayKey format. Expected YYYY-MM-DD.')
  }

  const normalizedOverride = overrideIso2?.trim().toUpperCase() ?? null
  const pickedCountry =
    process.env.NODE_ENV !== 'production' && normalizedOverride
      ? await getOverrideCountry(normalizedOverride)
      : null
  const scheduledCountry = await getScheduledCountry(dayKey)

  const resolvedCountry =
    pickedCountry ?? scheduledCountry ?? (await getDeterministicCountry(dayKey))

  return {
    dayKey,
    targetCountryIso2: resolvedCountry.iso2,
    targetCountryName: resolvedCountry.name,
  }
}
