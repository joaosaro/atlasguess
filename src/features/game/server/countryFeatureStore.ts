import countryGeometryRaw from '../../../../data/ne_110m_admin_0_countries.geojson?raw'
import type { MultiPolygonCoordinates, PolygonCoordinates } from '../types'

export interface CountryFeature {
  iso2: string
  name: string
  continent: string
  geometry:
    | { type: 'Polygon'; coordinates: PolygonCoordinates }
    | { type: 'MultiPolygon'; coordinates: MultiPolygonCoordinates }
}

interface FeatureCollection {
  features: Array<{
    properties?: {
      ISO_A2?: string
      WB_A2?: string
      ADM0_A3?: string
      ADMIN?: string
      NAME?: string
      CONTINENT?: string
    }
    geometry?: {
      type?: string
      coordinates?: unknown
    }
  }>
}

let countryFeatureCachePromise: Promise<Map<string, CountryFeature>> | null =
  null
let landBorderAdjacencyCachePromise: Promise<Map<string, string[]>> | null =
  null

function isIso2(value: string): boolean {
  return /^[A-Z]{2}$/.test(value)
}

function resolveCountryIso2(
  properties?: FeatureCollection['features'][number]['properties'],
) {
  const isoA2 = properties?.ISO_A2?.trim().toUpperCase()

  if (isoA2 && isIso2(isoA2)) {
    return isoA2
  }

  const wbA2 = properties?.WB_A2?.trim().toUpperCase()

  if (wbA2 && isIso2(wbA2)) {
    return wbA2
  }

  const adm0A3 = properties?.ADM0_A3?.trim().toUpperCase()

  if (adm0A3 === 'NOR') {
    return 'NO'
  }

  return null
}

async function loadCountryFeatures(): Promise<Map<string, CountryFeature>> {
  const parsed = JSON.parse(countryGeometryRaw) as FeatureCollection
  const features = new Map<string, CountryFeature>()

  for (const feature of parsed.features) {
    const iso2 = resolveCountryIso2(feature.properties)

    if (!iso2 || features.has(iso2)) {
      continue
    }

    const geometryType = feature.geometry?.type
    const coordinates = feature.geometry?.coordinates
    const countryName =
      feature.properties?.ADMIN?.trim() || feature.properties?.NAME?.trim()
    const continent = feature.properties?.CONTINENT?.trim()

    if (!countryName || !continent) {
      continue
    }

    if (geometryType === 'Polygon') {
      features.set(iso2, {
        iso2,
        name: countryName,
        continent,
        geometry: {
          type: 'Polygon',
          coordinates: coordinates as PolygonCoordinates,
        },
      })
      continue
    }

    if (geometryType === 'MultiPolygon') {
      features.set(iso2, {
        iso2,
        name: countryName,
        continent,
        geometry: {
          type: 'MultiPolygon',
          coordinates: coordinates as MultiPolygonCoordinates,
        },
      })
    }
  }

  return features
}

async function getCountryFeatureCache() {
  if (!countryFeatureCachePromise) {
    countryFeatureCachePromise = loadCountryFeatures()
  }

  return countryFeatureCachePromise
}

function getFeaturePolygons(feature: CountryFeature): PolygonCoordinates[] {
  return feature.geometry.type === 'Polygon'
    ? [feature.geometry.coordinates]
    : [...feature.geometry.coordinates]
}

function normalizeCoordinate(value: number): string {
  return (Object.is(value, -0) ? 0 : value).toFixed(6)
}

function getNormalizedSegmentKey(
  start: readonly [number, number],
  end: readonly [number, number],
): string | null {
  const startKey = `${normalizeCoordinate(start[0])},${normalizeCoordinate(start[1])}`
  const endKey = `${normalizeCoordinate(end[0])},${normalizeCoordinate(end[1])}`

  if (startKey === endKey) {
    return null
  }

  return startKey < endKey ? `${startKey}|${endKey}` : `${endKey}|${startKey}`
}

export function buildLandBorderAdjacency(
  features: Iterable<CountryFeature>,
): Map<string, string[]> {
  const segmentOwners = new Map<string, Set<string>>()
  const adjacency = new Map<string, Set<string>>()

  for (const feature of features) {
    const segmentKeys = new Set<string>()

    for (const polygon of getFeaturePolygons(feature)) {
      for (const ring of polygon) {
        for (let index = 1; index < ring.length; index++) {
          const segmentKey = getNormalizedSegmentKey(
            ring[index - 1],
            ring[index],
          )

          if (segmentKey) {
            segmentKeys.add(segmentKey)
          }
        }
      }
    }

    for (const segmentKey of segmentKeys) {
      const owners = segmentOwners.get(segmentKey) ?? new Set<string>()
      owners.add(feature.iso2)
      segmentOwners.set(segmentKey, owners)
    }

    adjacency.set(
      feature.iso2,
      adjacency.get(feature.iso2) ?? new Set<string>(),
    )
  }

  for (const owners of segmentOwners.values()) {
    const ownerList = [...owners]

    if (ownerList.length < 2) {
      continue
    }

    for (let leftIndex = 0; leftIndex < ownerList.length; leftIndex++) {
      for (
        let rightIndex = leftIndex + 1;
        rightIndex < ownerList.length;
        rightIndex++
      ) {
        const leftIso2 = ownerList[leftIndex]
        const rightIso2 = ownerList[rightIndex]
        adjacency.get(leftIso2)?.add(rightIso2)
        adjacency.get(rightIso2)?.add(leftIso2)
      }
    }
  }

  return new Map(
    [...adjacency.entries()].map(([iso2, neighbors]) => [
      iso2,
      [...neighbors].sort((left, right) => left.localeCompare(right)),
    ]),
  )
}

async function getLandBorderAdjacencyCache() {
  if (!landBorderAdjacencyCachePromise) {
    landBorderAdjacencyCachePromise = getCountryFeatureCache().then(
      (features) => buildLandBorderAdjacency(features.values()),
    )
  }

  return landBorderAdjacencyCachePromise
}

export async function getCountryCatalogFromGeometry() {
  const features = await getCountryFeatureCache()

  return Array.from(features.values())
    .map((feature) => ({
      iso2: feature.iso2,
      name: feature.name,
      continent: feature.continent,
    }))
    .sort((a, b) => a.iso2.localeCompare(b.iso2))
}

export async function getCountryFeatureByIso2(iso2: string) {
  const features = await getCountryFeatureCache()
  return features.get(iso2)
}

export async function getLandBorderNeighborIso2s(iso2: string) {
  const adjacency = await getLandBorderAdjacencyCache()
  return adjacency.get(iso2) ?? []
}
