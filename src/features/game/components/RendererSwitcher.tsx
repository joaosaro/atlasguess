import type { CountryGeometry, MapPoint, ViewMode } from '../types'
import { GlobeView } from './GlobeView'
import { MapView } from './MapView'

interface RendererSwitcherProps {
  viewMode: ViewMode
  disabled: boolean
  selectedPoint: MapPoint | null
  revealPoint: MapPoint | null
  distanceKm: number | null
  revealGeometry: CountryGeometry | null
  onGuess: (point: MapPoint) => void
}

export function RendererSwitcher({
  viewMode,
  disabled,
  selectedPoint,
  revealPoint,
  distanceKm,
  revealGeometry,
  onGuess,
}: RendererSwitcherProps) {
  if (viewMode === 'globe') {
    return (
      <GlobeView
        disabled={disabled}
        selectedPoint={selectedPoint}
        revealPoint={revealPoint}
        distanceKm={distanceKm}
        revealGeometry={revealGeometry}
        onGuess={onGuess}
      />
    )
  }

  return (
    <MapView
      disabled={disabled}
      selectedPoint={selectedPoint}
      revealPoint={revealPoint}
      distanceKm={distanceKm}
      revealGeometry={revealGeometry}
      onGuess={onGuess}
    />
  )
}
