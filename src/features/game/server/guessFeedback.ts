import type { CountryGeometry, MapPoint } from '../types'
import {
  getNearestCountryBoundaryPoint,
  isPointInsideCountry,
} from './countryGeometry'
import { getCountryFeatureByIso2 } from './countryFeatureStore'
import { getCompassDirection, getDistanceKm } from './geoMath'
import { getDailyChallenge } from './getDailyChallenge'
import type { CountryFeature } from './countryFeatureStore'

export interface GuessFeedbackResult {
  inside: boolean
  distanceKm: number
  direction: string
  targetPoint: {
    lat: number
    lng: number
  }
  targetGeometry: {
    type: CountryGeometry['type']
    coordinates: CountryGeometry['coordinates']
  }
}

export interface EvaluateGuessInput {
  dayKey: string
  lat: number
  lng: number
  overrideIso2?: string | null
}

export function buildGuessFeedback(
  point: MapPoint,
  countryFeature: CountryFeature,
): GuessFeedbackResult {
  const inside = isPointInsideCountry(point.lat, point.lng, countryFeature)
  const targetPoint = inside
    ? {
        lat: point.lat,
        lng: point.lng,
      }
    : getNearestCountryBoundaryPoint(point.lat, point.lng, countryFeature)

  const distanceKm = getDistanceKm(
    point.lat,
    point.lng,
    targetPoint.lat,
    targetPoint.lng,
  )
  const direction = inside
    ? 'On target'
    : getCompassDirection(point.lat, point.lng, targetPoint.lat, targetPoint.lng)

  return {
    inside,
    distanceKm: Number(distanceKm.toFixed(1)),
    direction,
    targetPoint,
    targetGeometry: countryFeature.geometry,
  }
}

export async function evaluateGuess(
  input: EvaluateGuessInput,
): Promise<GuessFeedbackResult> {
  const { dayKey, lat, lng, overrideIso2 } = input
  const challenge = await getDailyChallenge(dayKey, overrideIso2)
  const countryFeature = await getCountryFeatureByIso2(challenge.targetCountryIso2)

  if (!countryFeature) {
    throw new Error(
      `No polygon found for ISO2 ${challenge.targetCountryIso2}.`,
    )
  }

  return buildGuessFeedback({ lat, lng }, countryFeature)
}
