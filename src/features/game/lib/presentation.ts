import type {
  GeoPoint,
} from '../types'

export function formatGeoPointLabel(point: GeoPoint | null): string {
  if (!point) {
    return 'No pin placed yet'
  }

  return `${point.lat.toFixed(2)}°, ${point.lng.toFixed(2)}°`
}
