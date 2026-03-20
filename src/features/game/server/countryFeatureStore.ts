import type { MultiPolygonCoordinates, PolygonCoordinates } from '../types'
import countryGeometryRaw from '../../../../data/ne_110m_admin_0_countries.geojson?raw'

export interface CountryFeature {
  iso2: string
  name: string
  geometry:
    | { type: 'Polygon'; coordinates: PolygonCoordinates }
    | { type: 'MultiPolygon'; coordinates: MultiPolygonCoordinates }
}

interface FeatureCollection {
  features: Array<{
    properties?: {
      ISO_A2?: string
      ADMIN?: string
      NAME?: string
    }
    geometry?: {
      type?: string
      coordinates?: unknown
    }
  }>
}

let countryFeatureCachePromise: Promise<Map<string, CountryFeature>> | null =
  null

function isIso2(value: string): boolean {
  return /^[A-Z]{2}$/.test(value)
}

async function loadCountryFeatures(): Promise<Map<string, CountryFeature>> {
  const parsed = JSON.parse(countryGeometryRaw) as FeatureCollection
  const features = new Map<string, CountryFeature>()

  for (const feature of parsed.features) {
    const iso2 = feature.properties?.ISO_A2?.trim().toUpperCase()

    if (!iso2 || !isIso2(iso2) || features.has(iso2)) {
      continue
    }

    const geometryType = feature.geometry?.type
    const coordinates = feature.geometry?.coordinates
    const countryName =
      feature.properties?.ADMIN?.trim() || feature.properties?.NAME?.trim()

    if (!countryName) {
      continue
    }

    if (geometryType === 'Polygon') {
      features.set(iso2, {
        iso2,
        name: countryName,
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

export async function getCountryCatalogFromGeometry() {
  const features = await getCountryFeatureCache()

  return Array.from(features.values())
    .map((feature) => ({
      iso2: feature.iso2,
      name: feature.name,
    }))
    .sort((a, b) => a.iso2.localeCompare(b.iso2))
}

export async function getCountryFeatureByIso2(iso2: string) {
  const features = await getCountryFeatureCache()
  return features.get(iso2)
}
