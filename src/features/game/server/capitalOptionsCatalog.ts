import { createHash } from 'node:crypto'
import {
  getCapitalCatalog,
  getCapitalRecordByCountryIso2,
} from './capitalCatalog'
import { getCountryReferencePoint } from './countryGeometry'
import { getCountryFeatureByIso2 } from './countryFeatureStore'
import { getDistanceKm } from './geoMath'
import { getMajorCitiesByCountryIso2 } from './majorCityCatalog'

const OPTION_COUNT = 5
const SAME_COUNTRY_CITY_COUNT = 2
const EXTERNAL_DISTRACTOR_COUNT = OPTION_COUNT - 1 - SAME_COUNTRY_CITY_COUNT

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

async function getNearbyCountryCapitalDistractors(
  countryIso2: string,
): Promise<string[] | null> {
  const targetFeature = await getCountryFeatureByIso2(countryIso2)

  if (!targetFeature) {
    return null
  }

  const targetPoint = getCountryReferencePoint(targetFeature)
  const nearbyCapitals = await Promise.all(
    getCapitalCatalog()
      .filter((record) => record.countryIso2 !== countryIso2)
      .map(async (record) => {
        const feature = await getCountryFeatureByIso2(record.countryIso2)

        if (!feature) {
          return null
        }

        const point = getCountryReferencePoint(feature)

        return {
          capitalName: record.capitalName,
          countryIso2: record.countryIso2,
          distanceKm: getDistanceKm(
            targetPoint.lat,
            targetPoint.lng,
            point.lat,
            point.lng,
          ),
        }
      }),
  )

  return nearbyCapitals
    .filter(
      (
        candidate,
      ): candidate is {
        capitalName: string
        countryIso2: string
        distanceKm: number
      } => candidate !== null,
    )
    .sort(
      (left, right) =>
        left.distanceKm - right.distanceKm ||
        left.countryIso2.localeCompare(right.countryIso2),
    )
    .slice(0, EXTERNAL_DISTRACTOR_COUNT)
    .map((candidate) => candidate.capitalName)
}

export async function getCapitalGuessOptions(
  countryIso2: string,
  dayKey: string,
): Promise<string[] | null> {
  const capitalRecord = getCapitalRecordByCountryIso2(countryIso2)
  const sameCountryCities = getMajorCitiesByCountryIso2(countryIso2)

  if (!capitalRecord || !sameCountryCities) {
    return null
  }

  const excludedOptions = new Set([
    capitalRecord.capitalName,
    ...sameCountryCities,
  ])
  const nearbyCapitalDistractors = await getNearbyCountryCapitalDistractors(
    countryIso2,
  )

  const distractors = nearbyCapitalDistractors?.filter(
    (cityName) => !excludedOptions.has(cityName),
  )

  if (
    sameCountryCities.length !== SAME_COUNTRY_CITY_COUNT ||
    !distractors ||
    distractors.length !== EXTERNAL_DISTRACTOR_COUNT
  ) {
    return null
  }

  return deterministicOrder(
    [capitalRecord.capitalName, ...sameCountryCities, ...distractors],
    `${dayKey}:${countryIso2}:display-order`,
  )
}
