import type { ComponentType } from 'react'
import { useEffect, useRef, useState } from 'react'
import type { MapPoint } from '../types'

interface GlobeSize {
  width: number
  height: number
}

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

export function useGlobeViewport(
  selectedPoint: MapPoint | null,
  revealPoint: MapPoint | null,
  distanceKm: number | null,
) {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const globeRef = useRef<{
    pointOfView: (
      viewpoint: { lat?: number; lng?: number; altitude: number },
      durationMs?: number,
    ) => void
  } | null>(null)
  const [GlobeComponent, setGlobeComponent] =
    useState<ComponentType<Record<string, unknown>> | null>(null)
  const [size, setSize] = useState<GlobeSize>({ width: 0, height: 0 })

  useEffect(() => {
    let isDisposed = false

    void import('react-globe.gl').then((module) => {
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

  useEffect(() => {
    if (!globeRef.current || size.width === 0 || size.height === 0) {
      return
    }

    globeRef.current.pointOfView(
      { altitude: getAdaptiveAltitude(size.width, size.height) },
      220,
    )
  }, [size.height, size.width])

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

  return {
    containerRef,
    globeRef,
    GlobeComponent,
    size,
  }
}
