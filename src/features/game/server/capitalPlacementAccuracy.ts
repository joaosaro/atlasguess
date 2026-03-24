import type {
  MultiPolygonCoordinates,
  PolygonCoordinates,
  RingCoordinates,
} from '../types'
import { clamp, getDistanceKm } from './geoMath'
import { getCountryFeatureByIso2 } from './countryFeatureStore'

const MIN_EFFECTIVE_RADIUS_KM = 25

interface Bounds {
  minLat: number
  maxLat: number
  minLng: number
  maxLng: number
}

const effectiveRadiusCache = new Map<string, number | null>()

function collectBoundsFromRing(ring: RingCoordinates, bounds: Bounds) {
  for (const [lng, lat] of ring) {
    bounds.minLat = Math.min(bounds.minLat, lat)
    bounds.maxLat = Math.max(bounds.maxLat, lat)
    bounds.minLng = Math.min(bounds.minLng, lng)
    bounds.maxLng = Math.max(bounds.maxLng, lng)
  }
}

function collectBoundsFromPolygon(polygon: PolygonCoordinates, bounds: Bounds) {
  for (const ring of polygon) {
    collectBoundsFromRing(ring, bounds)
  }
}

function collectBoundsFromGeometry(
  geometry: { type: 'Polygon'; coordinates: PolygonCoordinates } | {
    type: 'MultiPolygon'
    coordinates: MultiPolygonCoordinates
  },
) {
  const bounds: Bounds = {
    minLat: Number.POSITIVE_INFINITY,
    maxLat: Number.NEGATIVE_INFINITY,
    minLng: Number.POSITIVE_INFINITY,
    maxLng: Number.NEGATIVE_INFINITY,
  }

  if (geometry.type === 'Polygon') {
    collectBoundsFromPolygon(geometry.coordinates, bounds)
  } else {
    for (const polygon of geometry.coordinates) {
      collectBoundsFromPolygon(polygon, bounds)
    }
  }

  return bounds
}

async function getCountryEffectiveRadiusKm(countryIso2: string) {
  if (effectiveRadiusCache.has(countryIso2)) {
    return effectiveRadiusCache.get(countryIso2) ?? null
  }

  const feature = await getCountryFeatureByIso2(countryIso2)

  if (!feature) {
    effectiveRadiusCache.set(countryIso2, null)
    return null
  }

  const bounds = collectBoundsFromGeometry(feature.geometry)
  const midLat = (bounds.minLat + bounds.maxLat) / 2
  const widthKm = getDistanceKm(midLat, bounds.minLng, midLat, bounds.maxLng)
  const heightKm = getDistanceKm(bounds.minLat, bounds.minLng, bounds.maxLat, bounds.minLng)
  const effectiveRadiusKm = Math.max(
    Math.sqrt((widthKm * heightKm) / Math.PI),
    MIN_EFFECTIVE_RADIUS_KM,
  )

  effectiveRadiusCache.set(countryIso2, effectiveRadiusKm)
  return effectiveRadiusKm
}

export async function getCapitalPlacementAccuracyPercent(
  countryIso2: string,
  distanceKm: number,
) {
  const effectiveRadiusKm = await getCountryEffectiveRadiusKm(countryIso2)

  if (effectiveRadiusKm === null) {
    return null
  }

  const normalizedDistance = clamp(distanceKm / effectiveRadiusKm, 0, 1)
  return Math.round((1 - normalizedDistance) * 100)
}

