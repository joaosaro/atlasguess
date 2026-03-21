import { createHash } from 'node:crypto'
import { getCountryCatalog } from './countryCatalog'

export interface DailyChallenge {
  dayKey: string
  targetCountryIso2: string
  targetCountryName: string
}

const DAY_KEY_PATTERN = /^\d{4}-\d{2}-\d{2}$/
const IS_PRODUCTION = process.env.NODE_ENV === 'production'
const CURATED_DAY_OVERRIDES: Record<string, string> = {
  '2026-03-21': 'IR',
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

async function getCuratedCountry(dayKey: string) {
  const iso2 = CURATED_DAY_OVERRIDES[dayKey]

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
  const curatedCountry = await getCuratedCountry(dayKey)

  const resolvedCountry =
    pickedCountry ?? curatedCountry ?? (await getDeterministicCountry(dayKey))

  return {
    dayKey,
    targetCountryIso2: resolvedCountry.iso2,
    targetCountryName: resolvedCountry.name,
  }
}
