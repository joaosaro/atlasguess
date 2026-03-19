import { createHash } from 'node:crypto'
import { getCountryCatalog } from './countryCatalog'

export interface DailyChallenge {
  dayKey: string
  targetCountryIso2: string
  targetCountryName: string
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

  const pickedCountry = await getDeterministicCountry(dayKey)

  return {
    dayKey,
    targetCountryIso2: pickedCountry.iso2,
    targetCountryName: pickedCountry.name,
  }
}
