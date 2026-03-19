import { readFile } from 'node:fs/promises'
import { join } from 'node:path'

type RingCoordinates = ReadonlyArray<readonly [number, number]>
type PolygonCoordinates = ReadonlyArray<RingCoordinates>
type MultiPolygonCoordinates = ReadonlyArray<PolygonCoordinates>

interface CountryFeature {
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

let countryFeatureCachePromise: Promise<Map<string, CountryFeature>> | null = null
const BORDER_EPSILON = 1e-9

function isIso2(value: string): boolean {
  return /^[A-Z]{2}$/.test(value)
}

async function loadCountryFeatures(): Promise<Map<string, CountryFeature>> {
  const filePath = join(process.cwd(), 'data', 'ne_110m_admin_0_countries.geojson')
  const raw = await readFile(filePath, 'utf-8')
  const parsed = JSON.parse(raw) as FeatureCollection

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

function isPointInRing(
  lat: number,
  lng: number,
  ring: RingCoordinates,
): boolean {
  let inside = false

  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [lngI, latI] = ring[i]
    const [lngJ, latJ] = ring[j]
    const latCrossed = latI > lat !== latJ > lat

    if (!latCrossed) {
      continue
    }

    const denominator = latJ - latI
    const safeDenominator = denominator === 0 ? Number.EPSILON : denominator
    const intersectLng = ((lngJ - lngI) * (lat - latI)) / safeDenominator + lngI

    if (lng < intersectLng) {
      inside = !inside
    }
  }

  return inside
}

function isPointOnSegment(
  lat: number,
  lng: number,
  segmentStart: readonly [number, number],
  segmentEnd: readonly [number, number],
): boolean {
  const [startLng, startLat] = segmentStart
  const [endLng, endLat] = segmentEnd
  const crossProduct =
    (lng - startLng) * (endLat - startLat) -
    (lat - startLat) * (endLng - startLng)

  if (Math.abs(crossProduct) > BORDER_EPSILON) {
    return false
  }

  const dotProduct =
    (lng - startLng) * (endLng - startLng) +
    (lat - startLat) * (endLat - startLat)

  if (dotProduct < -BORDER_EPSILON) {
    return false
  }

  const squaredLength =
    (endLng - startLng) * (endLng - startLng) +
    (endLat - startLat) * (endLat - startLat)

  if (dotProduct - squaredLength > BORDER_EPSILON) {
    return false
  }

  return true
}

function isPointOnRingBoundary(
  lat: number,
  lng: number,
  ring: RingCoordinates,
): boolean {
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    if (isPointOnSegment(lat, lng, ring[j], ring[i])) {
      return true
    }
  }

  return false
}

function isPointInPolygon(
  lat: number,
  lng: number,
  polygon: PolygonCoordinates,
): boolean {
  const outerRing = polygon[0]

  if (isPointOnRingBoundary(lat, lng, outerRing)) {
    return true
  }

  if (!isPointInRing(lat, lng, outerRing)) {
    return false
  }

  for (let i = 1; i < polygon.length; i++) {
    const hole = polygon[i]

    if (isPointOnRingBoundary(lat, lng, hole)) {
      return true
    }

    if (isPointInRing(lat, lng, hole)) {
      return false
    }
  }

  return true
}

function collectBoundsFromPolygon(
  polygon: PolygonCoordinates,
  bounds: { minLat: number; maxLat: number; minLng: number; maxLng: number },
) {
  for (const ring of polygon) {
    for (const [lng, lat] of ring) {
      bounds.minLat = Math.min(bounds.minLat, lat)
      bounds.maxLat = Math.max(bounds.maxLat, lat)
      bounds.minLng = Math.min(bounds.minLng, lng)
      bounds.maxLng = Math.max(bounds.maxLng, lng)
    }
  }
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

export function isPointInsideCountry(
  lat: number,
  lng: number,
  countryFeature: CountryFeature,
): boolean {
  if (countryFeature.geometry.type === 'Polygon') {
    return isPointInPolygon(lat, lng, countryFeature.geometry.coordinates)
  }

  return countryFeature.geometry.coordinates.some((polygon) =>
    isPointInPolygon(lat, lng, polygon),
  )
}

export function getCountryReferencePoint(countryFeature: CountryFeature) {
  const bounds = {
    minLat: Number.POSITIVE_INFINITY,
    maxLat: Number.NEGATIVE_INFINITY,
    minLng: Number.POSITIVE_INFINITY,
    maxLng: Number.NEGATIVE_INFINITY,
  }

  if (countryFeature.geometry.type === 'Polygon') {
    collectBoundsFromPolygon(countryFeature.geometry.coordinates, bounds)
  } else {
    for (const polygon of countryFeature.geometry.coordinates) {
      collectBoundsFromPolygon(polygon, bounds)
    }
  }

  return {
    lat: (bounds.minLat + bounds.maxLat) / 2,
    lng: (bounds.minLng + bounds.maxLng) / 2,
  }
}
