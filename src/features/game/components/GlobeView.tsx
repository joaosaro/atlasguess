import type { ComponentType } from 'react'
import { useEffect, useMemo, useRef, useState } from 'react'
import type { CountryGeometry, MapPoint } from '../types'

interface GlobeViewProps {
  disabled?: boolean
  selectedPoint: MapPoint | null
  revealPoint: MapPoint | null
  revealGeometry: CountryGeometry | null
  distanceKm: number | null
  isCorrect: boolean | null
  onGuess: (point: MapPoint) => void
}

interface GlobeClickPoint {
  lat: number
  lng: number
}

interface GlobeSize {
  width: number
  height: number
}

const EARTH_IMAGE_URL =
  '//unpkg.com/three-globe/example/img/earth-blue-marble.jpg'
const BUMP_IMAGE_URL = '//unpkg.com/three-globe/example/img/earth-topology.png'

function getAdaptiveAltitude(width: number, height: number): number {
  if (width <= 0 || height <= 0) {
    return 1.035
  }

  const aspect = width / height

  if (aspect >= 1.9) return 0.81
  if (aspect >= 1.6) return 0.81
  if (aspect >= 1.3) return 0.9
  if (aspect >= 1.05) return 0.9

  return 1.08
}

export function GlobeView({
  disabled,
  selectedPoint,
  revealPoint,
  revealGeometry,
  distanceKm,
  isCorrect,
  onGuess,
}: GlobeViewProps) {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const globeRef = useRef<any>(null)
  const [GlobeComponent, setGlobeComponent] =
    useState<ComponentType<any> | null>(null)
  const [size, setSize] = useState<GlobeSize>({ width: 0, height: 0 })

  useEffect(() => {
    let isDisposed = false

    import('react-globe.gl').then((module) => {
      if (isDisposed) {
        return
      }

      setGlobeComponent(() => module.default)
    })

    return () => {
      isDisposed = true
    }
  }, [])

  useEffect(() => {
    if (!globeRef.current || size.width === 0 || size.height === 0) {
      return
    }

    // Adapt altitude by aspect ratio so the globe keeps a strong visual fill
    // on resize and across desktop/mobile shapes.
    globeRef.current.pointOfView(
      { altitude: getAdaptiveAltitude(size.width, size.height) },
      220,
    )
  }, [size.width, size.height])

  useEffect(() => {
    if (!containerRef.current) {
      return
    }

    const observer = new ResizeObserver((entries) => {
      const entry = entries[0]

      const nextWidth = Math.floor(entry.contentRect.width)
      const nextHeight = Math.floor(entry.contentRect.height)

      setSize((current) => {
        if (current.width === nextWidth && current.height === nextHeight) {
          return current
        }

        return { width: nextWidth, height: nextHeight }
      })
    })

    observer.observe(containerRef.current)

    return () => {
      observer.disconnect()
    }
  }, [])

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

  function handleGlobeClick(point: GlobeClickPoint) {
    if (disabled) {
      return
    }

    onGuess({
      lat: Number(point.lat.toFixed(6)),
      lng: Number(point.lng.toFixed(6)),
    })
  }

  useEffect(() => {
    if (!globeRef.current || !selectedPoint || !revealPoint) {
      return
    }

    const midLat = (selectedPoint.lat + revealPoint.lat) / 2
    const midLng = (selectedPoint.lng + revealPoint.lng) / 2
    const altitude =
      distanceKm !== null && distanceKm < 500
        ? 0.65
        : distanceKm !== null && distanceKm < 2000
          ? 0.85
          : 1.05

    globeRef.current.pointOfView({ lat: midLat, lng: midLng, altitude }, 1100)
  }, [distanceKm, revealPoint, selectedPoint])

  const RenderGlobeComponent = GlobeComponent

  return (
    <section
      className={`interaction-area globe-live ${disabled ? '' : 'is-aiming'}`}
      aria-label="3D globe area"
    >
      <div className="map-overlay-left">
        <span className="placeholder-chip">Orbital globe</span>
      </div>
      <p className="map-overlay-right">
        {disabled
          ? 'Round sealed'
          : selectedPoint
            ? 'Pin on globe'
            : 'Place pin on globe'}
      </p>
      <div ref={containerRef} className="globe-canvas">
        {RenderGlobeComponent && size.width > 0 && size.height > 0 ? (
          <RenderGlobeComponent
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
            onGlobeClick={handleGlobeClick}
          />
        ) : (
          <div className="globe-loading">Loading globe...</div>
        )}
      </div>
    </section>
  )
}
