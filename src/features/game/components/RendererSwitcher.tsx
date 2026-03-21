import { lazy, Suspense } from 'react'
import type { CountryGeometry, MapPoint, ViewMode } from '../types'
import { loadGlobeView, loadMapView } from './rendererLoaders'

const GlobeView = lazy(loadGlobeView)
const MapView = lazy(loadMapView)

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
      <Suspense fallback={<div className="renderer-loading">Loading globe...</div>}>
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
      </Suspense>
    )
  }

  return (
    <Suspense fallback={<div className="renderer-loading">Loading map...</div>}>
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
    </Suspense>
  )
}
