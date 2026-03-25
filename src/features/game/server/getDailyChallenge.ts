import { createHash } from 'node:crypto'
import dailyCountryScheduleSource from '../../../../data/daily-country-schedule.json?raw'
import { getCountryCatalog } from './countryCatalog'

export interface DailyChallenge {
  dayKey: string
  targetCountryIso2: string
  targetCountryName: string
}

const DAY_KEY_PATTERN = /^\d{4}-\d{2}-\d{2}$/
const IS_PRODUCTION = process.env.NODE_ENV === 'production'
let hasWarnedMissingDailySecret = false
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

function getDailyChallengeSeedSecret() {
  const configuredSecret = process.env.DAILY_CHALLENGE_SECRET?.trim()

  if (configuredSecret) {
    return configuredSecret
  }

  if (IS_PRODUCTION && !hasWarnedMissingDailySecret) {
    hasWarnedMissingDailySecret = true
    console.warn(
      '[AtlasGuess] DAILY_CHALLENGE_SECRET is missing in production. Falling back to legacy public seed.',
    )
  }

  return null
}

async function getDeterministicCountry(dayKey: string) {
  const countryCatalog = await getCountryCatalog()

  if (countryCatalog.length === 0) {
    throw new Error('Country catalog is empty.')
  }

  const secret = getDailyChallengeSeedSecret()
  const seed = secret
    ? `atlasguess:v2:${secret}:${dayKey}`
    : `atlasguess:v1:${dayKey}`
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
    !IS_PRODUCTION && normalizedOverride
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
