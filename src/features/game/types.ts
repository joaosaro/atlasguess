export type ViewMode = 'globe' | 'map'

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

export interface GuessFeedback {
  inside: boolean
  distanceKm: number
  direction: string
  targetPoint: MapPoint
  targetGeometry: CountryGeometry
}

export interface MapPoint {
  lat: number
  lng: number
}
