import 'leaflet/dist/leaflet.css'
import { useLeafletMap } from '../hooks/useLeafletMap'
import type { CountryGeometry, MapPoint } from '../types'

interface MapViewProps {
  disabled?: boolean
  selectedPoint: MapPoint | null
  revealPoint: MapPoint | null
  revealGeometry: CountryGeometry | null
  distanceKm: number | null
  isCorrectGuess: boolean
  targetCountry: string
  onGuess: (point: MapPoint) => void
}

export function MapView({
  disabled,
  selectedPoint,
  revealPoint,
  revealGeometry,
  distanceKm,
  isCorrectGuess,
  targetCountry,
  onGuess,
}: MapViewProps) {
  const { mapElementRef, isMapReady } = useLeafletMap({
    disabled,
    selectedPoint,
    revealPoint,
    revealGeometry,
    distanceKm,
    isCorrectGuess,
    targetCountry,
    onGuess,
  })

  return (
    <div className="map-canvas-shell">
      <div
        ref={mapElementRef}
        className="map-canvas"
        aria-busy={!isMapReady}
      />
      {!isMapReady ? (
        <div className="renderer-loading" aria-live="polite">
          Loading map...
        </div>
      ) : null}
    </div>
  )
}
