import { createHash } from 'node:crypto'
import { getCapitalCatalog, getCapitalRecordByCountryIso2 } from './capitalCatalog'
import { getGlobalMajorCityPool, getMajorCitiesByCountryIso2 } from './majorCityCatalog'

const OPTION_COUNT = 5
const SAME_COUNTRY_CITY_COUNT = 2
const EXTERNAL_DISTRACTOR_COUNT =
  OPTION_COUNT - 1 - SAME_COUNTRY_CITY_COUNT

function getDeterministicHash(seed: string): string {
  return createHash('sha256').update(seed).digest('hex')
}

function deterministicOrder(values: string[], seed: string): string[] {
  return [...values].sort((left, right) =>
    getDeterministicHash(`${seed}:${left}`).localeCompare(
      getDeterministicHash(`${seed}:${right}`),
    ),
  )
}

export function getCapitalGuessOptions(
  countryIso2: string,
  dayKey: string,
): string[] | null {
  const capitalRecord = getCapitalRecordByCountryIso2(countryIso2)
  const sameCountryCities = getMajorCitiesByCountryIso2(countryIso2)

  if (!capitalRecord || !sameCountryCities) {
    return null
  }

  const excludedOptions = new Set([
    capitalRecord.capitalName,
    ...sameCountryCities,
  ])
  const globalCityPool = [
    ...getCapitalCatalog().map((record) => record.capitalName),
    ...getGlobalMajorCityPool(),
  ].filter((cityName, index, values) => values.indexOf(cityName) === index)
  const distractors = deterministicOrder(
    globalCityPool.filter((cityName) => !excludedOptions.has(cityName)),
    `${dayKey}:${countryIso2}:external-distractors`,
  ).slice(0, EXTERNAL_DISTRACTOR_COUNT)

  if (
    sameCountryCities.length !== SAME_COUNTRY_CITY_COUNT ||
    distractors.length !== EXTERNAL_DISTRACTOR_COUNT
  ) {
    return null
  }

  return deterministicOrder(
    [capitalRecord.capitalName, ...sameCountryCities, ...distractors],
    `${dayKey}:${countryIso2}:display-order`,
  )
}
