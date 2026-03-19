export type ViewMode = 'globe' | 'map'

export interface GuessFeedback {
  inside: boolean
  distanceKm: number
  direction: string
  targetPoint: MapPoint
}

export interface MapPoint {
  lat: number
  lng: number
}
