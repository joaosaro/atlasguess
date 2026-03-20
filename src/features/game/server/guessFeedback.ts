import type { CountryGeometry } from '../types'
import {
  getCountryFeatureByIso2,
  getNearestCountryBoundaryPoint,
  isPointInsideCountry,
} from './countryGeometry'
import { getDailyChallenge } from './getDailyChallenge'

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

function toRadians(degrees: number): number {
  return (degrees * Math.PI) / 180
}

function toDegrees(radians: number): number {
  return (radians * 180) / Math.PI
}

function getDistanceKm(
  fromLat: number,
  fromLng: number,
  toLat: number,
  toLng: number,
) {
  const earthRadiusKm = 6371
  const dLat = toRadians(toLat - fromLat)
  const dLng = toRadians(toLng - fromLng)
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRadians(fromLat)) *
      Math.cos(toRadians(toLat)) *
      Math.sin(dLng / 2) ** 2

  return 2 * earthRadiusKm * Math.asin(Math.sqrt(a))
}

function getCompassDirection(
  fromLat: number,
  fromLng: number,
  toLat: number,
  toLng: number,
): string {
  const phi1 = toRadians(fromLat)
  const phi2 = toRadians(toLat)
  const lambdaDiff = toRadians(toLng - fromLng)
  const y = Math.sin(lambdaDiff) * Math.cos(phi2)
  const x =
    Math.cos(phi1) * Math.sin(phi2) -
    Math.sin(phi1) * Math.cos(phi2) * Math.cos(lambdaDiff)
  const initialBearing = (toDegrees(Math.atan2(y, x)) + 360) % 360

  if (initialBearing >= 337.5 || initialBearing < 22.5) return 'N'
  if (initialBearing < 67.5) return 'NE'
  if (initialBearing < 112.5) return 'E'
  if (initialBearing < 157.5) return 'SE'
  if (initialBearing < 202.5) return 'S'
  if (initialBearing < 247.5) return 'SW'
  if (initialBearing < 292.5) return 'W'
  return 'NW'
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

  const inside = isPointInsideCountry(lat, lng, countryFeature)
  const targetPoint = inside
    ? {
        lat,
        lng,
      }
    : getNearestCountryBoundaryPoint(lat, lng, countryFeature)

  const distanceKm = getDistanceKm(lat, lng, targetPoint.lat, targetPoint.lng)
  const direction = inside
    ? 'On target'
    : getCompassDirection(lat, lng, targetPoint.lat, targetPoint.lng)

  return {
    inside,
    distanceKm: Number(distanceKm.toFixed(1)),
    direction,
    targetPoint,
    targetGeometry: countryFeature.geometry,
  }
}
