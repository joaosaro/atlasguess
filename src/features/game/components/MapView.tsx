import 'leaflet/dist/leaflet.css'
import { useTranslation } from 'react-i18next'
import { useLeafletMap } from '../hooks/useLeafletMap'
import type { CountryGeometry, MapPoint } from '../types'

interface MapViewProps {
  disabled?: boolean
  selectedPoint: MapPoint | null
  revealPoint: MapPoint | null
  focusGeometry: CountryGeometry | null
  showBorders: boolean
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
  focusGeometry,
  showBorders,
  revealGeometry,
  distanceKm,
  isCorrectGuess,
  targetCountry,
  onGuess,
}: MapViewProps) {
  const { t } = useTranslation()
  const { mapElementRef, isMapReady } = useLeafletMap({
    disabled,
    selectedPoint,
    revealPoint,
    focusGeometry,
    showBorders,
    revealGeometry,
    distanceKm,
    isCorrectGuess,
    targetCountry,
    onGuess,
  })

  return (
    <div className="map-canvas-shell">
      <div ref={mapElementRef} className="map-canvas" aria-busy={!isMapReady} />
      {!isMapReady ? (
        <div className="renderer-loading" aria-live="polite">
          {t('Loading map...')}
        </div>
      ) : null}
    </div>
  )
}
