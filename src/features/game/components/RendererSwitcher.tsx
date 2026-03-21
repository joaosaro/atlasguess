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
  isCorrectGuess: boolean
  targetCountry: string
  onGuess: (point: MapPoint) => void
}

export function RendererSwitcher({
  viewMode,
  disabled,
  selectedPoint,
  revealPoint,
  distanceKm,
  revealGeometry,
  isCorrectGuess,
  targetCountry,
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
        isCorrectGuess={isCorrectGuess}
        targetCountry={targetCountry}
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
      isCorrectGuess={isCorrectGuess}
      targetCountry={targetCountry}
      onGuess={onGuess}
    />
  )
}
