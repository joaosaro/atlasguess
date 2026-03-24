import {
  getCapitalCatalog,
  getCapitalRecordByCountryIso2,
} from './capitalCatalog'
import { getCapitalGuessOptions } from './capitalOptionsCatalog'
import { getCountryCatalog } from './countryCatalog'
import { getMajorCitiesByCountryIso2 } from './majorCityCatalog'

describe('getCapitalGuessOptions', () => {
  const unsupportedCapitalCountries = new Set(['AQ'])

  it('returns the capital, two same-country cities, and two external distractors', async () => {
    const options = await getCapitalGuessOptions('PT', '2026-03-21')
    const sameCountryCities = getMajorCitiesByCountryIso2('PT')

    expect(options).not.toBeNull()
    expect(options).toHaveLength(5)
    expect(new Set(options)).toHaveProperty('size', 5)
    expect(options).toContain('Lisbon')
    expect(sameCountryCities).not.toBeNull()

    for (const cityName of sameCountryCities ?? []) {
      expect(options).toContain(cityName)
    }

    expect(
      options?.filter(
        (option) =>
          option !== 'Lisbon' && !(sameCountryCities ?? []).includes(option),
      ),
    ).toHaveLength(2)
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

      const options = await getCapitalGuessOptions(country.iso2, '2026-03-21')
      const sameCountryCities = getMajorCitiesByCountryIso2(country.iso2)

      expect(options).not.toBeNull()
      expect(options).toHaveLength(5)
      expect(new Set(options)).toHaveProperty('size', 5)
      expect(options).toContain(capitalRecord?.capitalName)
      expect(sameCountryCities).not.toBeNull()

      for (const cityName of sameCountryCities ?? []) {
        expect(options).toContain(cityName)
      }
    }
  })

  it('provides a complete option set for every supported capital record', async () => {
    for (const record of getCapitalCatalog()) {
      const options = await getCapitalGuessOptions(
        record.countryIso2,
        '2026-03-21',
      )

      expect(options).not.toBeNull()
      expect(options).toHaveLength(5)
      expect(new Set(options)).toHaveProperty('size', 5)
      expect(options).toContain(record.capitalName)
    }
  })

  it('uses nearby-country capitals as external distractors for the United States', async () => {
    const options = await getCapitalGuessOptions('US', '2026-03-21')

    expect(options).not.toBeNull()
    expect(options).toContain('Ottawa')
    expect(options).toContain('Mexico City')
  })
})
