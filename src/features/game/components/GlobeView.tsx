import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { useGlobeViewport } from '../hooks/useGlobeViewport'
import type { CountryGeometry, MapPoint } from '../types'

interface GlobeViewProps {
  disabled?: boolean
  selectedPoint: MapPoint | null
  revealPoint: MapPoint | null
  revealGeometry: CountryGeometry | null
  distanceKm: number | null
  isCorrectGuess: boolean
  targetCountry: string
  onGuess: (point: MapPoint) => void
}

interface GlobeClickPoint {
  lat: number
  lng: number
}

const EARTH_IMAGE_URL =
  '//unpkg.com/three-globe/example/img/earth-blue-marble.jpg'
const BUMP_IMAGE_URL = '//unpkg.com/three-globe/example/img/earth-topology.png'

export function GlobeView({
  disabled,
  selectedPoint,
  revealPoint,
  revealGeometry,
  distanceKm,
  isCorrectGuess,
  targetCountry,
  onGuess,
}: GlobeViewProps) {
  const { t } = useTranslation()
  const { containerRef, globeRef, GlobeComponent, size } = useGlobeViewport(
    selectedPoint,
    revealPoint,
    revealGeometry,
    distanceKm,
  )

  const pointsData = useMemo(
    () =>
      [
        selectedPoint ? { ...selectedPoint, kind: 'guess' as const } : null,
        revealPoint ? { ...revealPoint, kind: 'target' as const } : null,
      ].filter(Boolean),
    [revealPoint, selectedPoint],
  )

  const arcsData = useMemo(() => {
    if (!selectedPoint || !revealPoint) {
      return []
    }

    return [
      {
        startLat: selectedPoint.lat,
        startLng: selectedPoint.lng,
        endLat: revealPoint.lat,
        endLng: revealPoint.lng,
      },
    ]
  }, [revealPoint, selectedPoint])

  const polygonsData = useMemo(() => {
    if (!revealGeometry) {
      return []
    }

    return [{ geometry: revealGeometry }]
  }, [revealGeometry])

  const htmlElementsData = useMemo(() => {
    if (!isCorrectGuess || !revealPoint) {
      return []
    }

    return [
      {
        lat: revealPoint.lat,
        lng: revealPoint.lng,
        altitude: 0.03,
        label: t('Correct! {{country}} found', { country: targetCountry }),
        hemisphere: revealPoint.lat < 0 ? 'south' : 'north',
      },
    ]
  }, [isCorrectGuess, revealPoint, t, targetCountry])

  function buildSuccessElement(point: {
    label: string
    hemisphere: 'south' | 'north'
  }) {
    const element = document.createElement('div')
    element.className = `success-marker-chip success-marker-chip-${point.hemisphere}`
    element.textContent = point.label
    return element
  }

  function handleGlobeClick(point: GlobeClickPoint) {
    if (disabled) {
      return
    }

    onGuess({
      lat: Number(point.lat.toFixed(6)),
      lng: Number(point.lng.toFixed(6)),
    })
  }

  return (
    <div ref={containerRef} className="globe-canvas">
      {GlobeComponent && size.width > 0 && size.height > 0 ? (
        <GlobeComponent
          ref={globeRef}
          width={size.width}
          height={size.height}
          backgroundColor="rgba(0,0,0,0)"
          globeImageUrl={EARTH_IMAGE_URL}
          bumpImageUrl={BUMP_IMAGE_URL}
          showAtmosphere
          atmosphereColor="#8fbfff"
          atmosphereAltitude={0.18}
          pointsData={pointsData}
          pointLat="lat"
          pointLng="lng"
          pointAltitude={0.01}
          pointRadius={0.7}
          pointColor={(point: { kind: 'guess' | 'target' }) =>
            point.kind === 'target' ? '#c6955e' : '#0f6e78'
          }
          arcsData={arcsData}
          arcStartLat="startLat"
          arcStartLng="startLng"
          arcEndLat="endLat"
          arcEndLng="endLng"
          arcColor={() => ['#0f6e78', '#c6955e']}
          arcDashLength={0.55}
          arcDashGap={0.25}
          arcDashAnimateTime={900}
          arcStroke={0.8}
          polygonsData={polygonsData}
          polygonGeoJsonGeometry="geometry"
          polygonCapColor={() => 'rgba(198, 149, 94, 0.6)'}
          polygonSideColor={() => 'rgba(198, 149, 94, 0.15)'}
          polygonStrokeColor={() => '#c6955e'}
          polygonAltitude={0.012}
          htmlElementsData={htmlElementsData}
          htmlLat="lat"
          htmlLng="lng"
          htmlAltitude="altitude"
          htmlElement={buildSuccessElement}
          onGlobeClick={handleGlobeClick}
        />
      ) : (
        <div className="globe-loading">{t('Loading globe...')}</div>
      )}
    </div>
  )
}
