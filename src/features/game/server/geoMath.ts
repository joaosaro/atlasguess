function toRadians(degrees: number): number {
  return (degrees * Math.PI) / 180
}

function toDegrees(radians: number): number {
  return (radians * 180) / Math.PI
}

export function normalizeLongitudeDelta(deltaLng: number): number {
  if (deltaLng > 180) {
    return deltaLng - 360
  }

  if (deltaLng < -180) {
    return deltaLng + 360
  }

  return deltaLng
}

export function normalizeLongitude(lng: number): number {
  if (lng > 180) {
    return ((lng + 180) % 360) - 180
  }

  if (lng < -180) {
    return ((lng - 180) % 360) + 180
  }

  return lng
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value))
}

export function getDistanceKm(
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

export function getCompassDirection(
  fromLat: number,
  fromLng: number,
  toLat: number,
  toLng: number,
): string {
  const phi1 = toRadians(fromLat)
  const phi2 = toRadians(toLat)
  const lambdaDiff = toRadians(normalizeLongitudeDelta(toLng - fromLng))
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
