import type { ComponentType } from 'react'
import { useEffect, useMemo, useRef, useState } from 'react'
import type { MapPoint } from '../../types/game'

interface GlobeViewProps {
  disabled?: boolean
  selectedPoint: MapPoint | null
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

      if (!entry) {
        return
      }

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
    () => (selectedPoint ? [selectedPoint] : []),
    [selectedPoint],
  )

  function handleGlobeClick(point: GlobeClickPoint) {
    if (disabled || !point) {
      return
    }

    onGuess({
      lat: Number(point.lat.toFixed(6)),
      lng: Number(point.lng.toFixed(6)),
    })
  }

  const canRenderGlobe = Boolean(
    GlobeComponent && size.width > 0 && size.height > 0,
  )

  return (
    <section className="interaction-area globe-live" aria-label="3D globe area">
      <div className="map-overlay-left">
        <span className="placeholder-chip">3D globe</span>
      </div>
      <p className="map-overlay-right">
        {disabled
          ? 'Locked'
          : selectedPoint
            ? 'Pin ready'
            : 'Click to place pin'}
      </p>
      <div ref={containerRef} className="globe-canvas">
        {canRenderGlobe && GlobeComponent ? (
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
            pointRadius={0.45}
            pointColor={() => '#0a84ff'}
            onGlobeClick={handleGlobeClick}
          />
        ) : (
          <div className="globe-loading">Loading globe...</div>
        )}
      </div>
    </section>
  )
}
