import { getCountryCatalog } from './countryCatalog'
import {
  getCapitalCatalog,
  getCapitalRecordByCountryIso2,
} from './capitalCatalog'
import { getCapitalGuessOptions } from './capitalOptionsCatalog'

describe('getCapitalGuessOptions', () => {
  const unsupportedCapitalCountries = new Set(['AQ'])

  it('returns five unique options including the correct answer', () => {
    const options = getCapitalGuessOptions('PT', '2026-03-21')

    expect(options).not.toBeNull()
    expect(options).toHaveLength(5)
    expect(new Set(options)).toHaveProperty('size', 5)
    expect(options).toContain('Lisbon')
  })

  it('covers every playable country with an official capital', async () => {
    const countryCatalog = await getCountryCatalog()
    const missingCapitalRecords = countryCatalog.filter(
      (country) =>
        !unsupportedCapitalCountries.has(country.iso2) &&
        getCapitalRecordByCountryIso2(country.iso2) === null,
    )

    expect(missingCapitalRecords).toEqual([])
    expect(countryCatalog.some((country) => country.iso2 === 'FR')).toBe(true)
    expect(countryCatalog.some((country) => country.iso2 === 'NO')).toBe(true)
  })

  it('provides a complete option set for every supported playable capital country', async () => {
    const countryCatalog = await getCountryCatalog()

    for (const country of countryCatalog) {
      if (unsupportedCapitalCountries.has(country.iso2)) {
        continue
      }

      const capitalRecord = getCapitalRecordByCountryIso2(country.iso2)
      expect(capitalRecord).not.toBeNull()

      const options = getCapitalGuessOptions(country.iso2, '2026-03-21')

      expect(options).not.toBeNull()
      expect(options).toHaveLength(5)
      expect(new Set(options)).toHaveProperty('size', 5)
      expect(options).toContain(capitalRecord?.capitalName)
    }
  })

  it('provides a complete option set for every supported capital record', () => {
    for (const record of getCapitalCatalog()) {
      const options = getCapitalGuessOptions(record.countryIso2, '2026-03-21')

      expect(options).not.toBeNull()
      expect(options).toHaveLength(5)
      expect(new Set(options)).toHaveProperty('size', 5)
      expect(options).toContain(record.capitalName)
    }
  })
})
