export type ViewMode = 'globe' | 'map'
export type SurfaceMode = ViewMode
export type Tone = 'neutral' | 'success' | 'danger'

export type RingCoordinates = ReadonlyArray<readonly [number, number]>
export type PolygonCoordinates = ReadonlyArray<RingCoordinates>
export type MultiPolygonCoordinates = ReadonlyArray<PolygonCoordinates>

export interface CountryGeometry {
  type: 'Polygon' | 'MultiPolygon'
  coordinates: PolygonCoordinates | MultiPolygonCoordinates
}

export interface CountryOption {
  iso2: string
  name: string
}

export interface GeoPoint {
  lat: number
  lng: number
}

export interface GuessFeedback {
  inside: boolean
  distanceKm: number
  direction: string
  targetPoint: GeoPoint
  targetGeometry: CountryGeometry
}

export type MapPoint = GeoPoint

export interface StatusPillModel {
  label: string
  accent?: boolean
}

export interface ViewportActionModel {
  title: string
  body: string
}

export interface GuessSummaryModel {
  title: string
  body: string
  badge: string
  tone: Tone
  icon: string
  selectedPointLabel: string
  verdict: string
  distanceLabel: string
  directionLabel: string
  lockMessage: string
}
