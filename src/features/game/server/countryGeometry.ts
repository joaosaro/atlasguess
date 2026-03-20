import booleanPointInPolygon from '@turf/boolean-point-in-polygon'
import { point as turfPoint } from '@turf/helpers'
import countryGeometryRaw from '../../../../data/ne_110m_admin_0_countries.geojson?raw'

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

let countryFeatureCachePromise: Promise<Map<string, CountryFeature>> | null =
  null
const BORDER_EPSILON = 1e-9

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

function getRingArea(ring: RingCoordinates): number {
  let area = 0

  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [lngI, latI] = ring[i]
    const [lngJ, latJ] = ring[j]
    area += lngJ * latI - lngI * latJ
  }

  return area / 2
}

function getPolygonArea(polygon: PolygonCoordinates): number {
  const outerArea = Math.abs(getRingArea(polygon[0] ?? []))
  const holesArea = polygon
    .slice(1)
    .reduce((total, ring) => total + Math.abs(getRingArea(ring)), 0)

  return Math.max(0, outerArea - holesArea)
}

function getLargestPolygon(countryFeature: CountryFeature): PolygonCoordinates {
  if (countryFeature.geometry.type === 'Polygon') {
    return countryFeature.geometry.coordinates
  }

  let largestPolygon = countryFeature.geometry.coordinates[0]
  let largestArea = getPolygonArea(largestPolygon)

  for (let i = 1; i < countryFeature.geometry.coordinates.length; i++) {
    const polygon = countryFeature.geometry.coordinates[i]
    const area = getPolygonArea(polygon)

    if (area > largestArea) {
      largestPolygon = polygon
      largestArea = area
    }
  }

  return largestPolygon
}

function getPolygonBounds(polygon: PolygonCoordinates) {
  const bounds = {
    minLat: Number.POSITIVE_INFINITY,
    maxLat: Number.NEGATIVE_INFINITY,
    minLng: Number.POSITIVE_INFINITY,
    maxLng: Number.NEGATIVE_INFINITY,
  }

  collectBoundsFromPolygon(polygon, bounds)
  return bounds
}

function getRingCentroid(ring: RingCoordinates) {
  let areaFactor = 0
  let lngSum = 0
  let latSum = 0

  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [lngI, latI] = ring[i]
    const [lngJ, latJ] = ring[j]
    const cross = lngJ * latI - lngI * latJ
    areaFactor += cross
    lngSum += (lngJ + lngI) * cross
    latSum += (latJ + latI) * cross
  }

  if (Math.abs(areaFactor) <= BORDER_EPSILON) {
    return null
  }

  return {
    lng: lngSum / (3 * areaFactor),
    lat: latSum / (3 * areaFactor),
  }
}

function getRingAveragePoint(ring: RingCoordinates) {
  if (ring.length === 0) {
    return null
  }

  const total = ring.reduce(
    (accumulator, [lng, lat]) => ({
      lng: accumulator.lng + lng,
      lat: accumulator.lat + lat,
    }),
    { lng: 0, lat: 0 },
  )

  return {
    lng: total.lng / ring.length,
    lat: total.lat / ring.length,
  }
}

function findInteriorPointInPolygon(polygon: PolygonCoordinates) {
  const bounds = getPolygonBounds(polygon)
  const outerRing = polygon[0] ?? []
  const candidatePoints = [
    {
      lng: (bounds.minLng + bounds.maxLng) / 2,
      lat: (bounds.minLat + bounds.maxLat) / 2,
    },
    getRingCentroid(outerRing),
    getRingAveragePoint(outerRing),
  ].filter((point): point is { lng: number; lat: number } => point !== null)

  for (const point of candidatePoints) {
    if (isPointInPolygon(point.lat, point.lng, polygon)) {
      return point
    }
  }

  const columns = 12
  const rows = 12
  const lngStep = (bounds.maxLng - bounds.minLng) / (columns + 1)
  const latStep = (bounds.maxLat - bounds.minLat) / (rows + 1)
  let bestPoint: { lng: number; lat: number } | null = null
  let bestScore = Number.POSITIVE_INFINITY
  const centerLng = (bounds.minLng + bounds.maxLng) / 2
  const centerLat = (bounds.minLat + bounds.maxLat) / 2

  for (let row = 1; row <= rows; row++) {
    for (let column = 1; column <= columns; column++) {
      const point = {
        lng: bounds.minLng + lngStep * column,
        lat: bounds.minLat + latStep * row,
      }

      if (!isPointInPolygon(point.lat, point.lng, polygon)) {
        continue
      }

      const score =
        Math.abs(point.lng - centerLng) + Math.abs(point.lat - centerLat)

      if (score < bestScore) {
        bestPoint = point
        bestScore = score
      }
    }
  }

  if (bestPoint) {
    return bestPoint
  }

  return outerRing[0]
    ? { lng: outerRing[0][0], lat: outerRing[0][1] }
    : { lng: 0, lat: 0 }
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
  return booleanPointInPolygon(
    turfPoint([lng, lat]),
    {
      type: 'Feature',
      properties: {},
      geometry: countryFeature.geometry as never,
    },
    {
      ignoreBoundary: false,
    },
  )
}

export function getCountryReferencePoint(countryFeature: CountryFeature) {
  const largestPolygon = getLargestPolygon(countryFeature)
  const point = findInteriorPointInPolygon(largestPolygon)

  return {
    lat: point.lat,
    lng: point.lng,
  }
}

function normalizeLongitudeDelta(deltaLng: number): number {
  if (deltaLng > 180) {
    return deltaLng - 360
  }

  if (deltaLng < -180) {
    return deltaLng + 360
  }

  return deltaLng
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value))
}

function toRadians(degrees: number): number {
  return (degrees * Math.PI) / 180
}

function getDistanceKm(
  fromLat: number,
  fromLng: number,
  toLat: number,
  toLng: number,
) {
  const earthRadiusKm = 6371
  const dLat = toRadians(toLat - fromLat)
  const dLng = toRadians(normalizeLongitudeDelta(toLng - fromLng))
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRadians(fromLat)) *
      Math.cos(toRadians(toLat)) *
      Math.sin(dLng / 2) ** 2

  return 2 * earthRadiusKm * Math.asin(Math.sqrt(a))
}

function getNearestPointOnSegment(
  lat: number,
  lng: number,
  start: readonly [number, number],
  end: readonly [number, number],
) {
  const startLng = start[0]
  const deltaLng = normalizeLongitudeDelta(end[0] - start[0])
  const deltaLat = end[1] - start[1]
  const segmentLength = Math.max(
    Math.hypot(deltaLat, deltaLng),
    BORDER_EPSILON,
  )
  const sampleCount = Math.max(8, Math.min(48, Math.ceil(segmentLength * 2)))
  let bestPoint = {
    lat: start[1],
    lng: getNormalizedLongitude(startLng),
    distanceKm: getDistanceKm(lat, lng, start[1], startLng),
  }

  for (let sampleIndex = 0; sampleIndex <= sampleCount; sampleIndex++) {
    const t = clamp(sampleIndex / sampleCount, 0, 1)
    const candidateLat = start[1] + deltaLat * t
    const candidateLng = getNormalizedLongitude(startLng + deltaLng * t)
    const candidateDistanceKm = getDistanceKm(
      lat,
      lng,
      candidateLat,
      candidateLng,
    )

    if (candidateDistanceKm < bestPoint.distanceKm) {
      bestPoint = {
        lat: candidateLat,
        lng: candidateLng,
        distanceKm: candidateDistanceKm,
      }
    }
  }

  return bestPoint
}

function getNearestBoundaryPointInRing(
  lat: number,
  lng: number,
  ring: RingCoordinates,
) {
  let bestPoint: { lat: number; lng: number; distanceKm: number } | null =
    null

  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const candidate = getNearestPointOnSegment(lat, lng, ring[j], ring[i])

    if (!bestPoint || candidate.distanceKm < bestPoint.distanceKm) {
      bestPoint = candidate
    }
  }

  return bestPoint
}

function getNormalizedLongitude(lng: number): number {
  if (lng > 180) {
    return ((lng + 180) % 360) - 180
  }

  if (lng < -180) {
    return ((lng - 180) % 360) + 180
  }

  return lng
}

export function getNearestCountryBoundaryPoint(
  lat: number,
  lng: number,
  countryFeature: CountryFeature,
) {
  const polygons =
    countryFeature.geometry.type === 'Polygon'
      ? [countryFeature.geometry.coordinates]
      : countryFeature.geometry.coordinates

  let bestPoint: { lat: number; lng: number; distanceKm: number } | null =
    null

  for (const polygon of polygons) {
    for (const ring of polygon) {
      const candidate = getNearestBoundaryPointInRing(lat, lng, ring)

      if (!candidate) {
        continue
      }

      if (!bestPoint || candidate.distanceKm < bestPoint.distanceKm) {
        bestPoint = candidate
      }
    }
  }

  if (!bestPoint) {
    const fallbackPoint = getCountryReferencePoint(countryFeature)
    return fallbackPoint
  }

  return {
    lat: bestPoint.lat,
    lng: getNormalizedLongitude(bestPoint.lng),
  }
}
