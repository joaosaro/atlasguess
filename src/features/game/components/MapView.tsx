import 'leaflet/dist/leaflet.css'
import { useLeafletMap } from '../hooks/useLeafletMap'
import type { CountryGeometry, MapPoint } from '../types'

interface MapViewProps {
  disabled?: boolean
  selectedPoint: MapPoint | null
  revealPoint: MapPoint | null
  revealGeometry: CountryGeometry | null
  distanceKm: number | null
  onGuess: (point: MapPoint) => void
}

export function MapView({
  disabled,
  selectedPoint,
  revealPoint,
  revealGeometry,
  distanceKm,
  onGuess,
}: MapViewProps) {
  const { mapElementRef } = useLeafletMap({
    disabled,
    selectedPoint,
    revealPoint,
    revealGeometry,
    distanceKm,
    onGuess,
  })

  return (
    <div ref={mapElementRef} className="map-canvas" />
  )
}
