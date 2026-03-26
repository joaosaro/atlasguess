import flagCountryCatalogRaw from 'flag-icons/country.json?raw'

interface FlagCountryRecord {
  code: string
  name: string
}

const flagCountryNameMap = new Map<string, string>(
  (JSON.parse(flagCountryCatalogRaw) as FlagCountryRecord[]).map((record) => [
    record.code.toUpperCase(),
    record.name,
  ]),
)

export function getFlagCountryName(iso2: string | null | undefined): string | null {
  if (!iso2) {
    return null
  }

  return flagCountryNameMap.get(iso2.toUpperCase()) ?? null
}
