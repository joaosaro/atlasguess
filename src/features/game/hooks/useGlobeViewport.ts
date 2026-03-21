import type { ComponentType } from 'react'
import { useEffect, useRef, useState } from 'react'
import { loadGlobeModule } from '../lib/rendererModules'
import type {
  CountryGeometry,
  MapPoint,
  PolygonCoordinates,
} from '../types'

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

function getPolygons(geometry: CountryGeometry): ReadonlyArray<PolygonCoordinates> {
  if (geometry.type === 'Polygon') {
    return [geometry.coordinates as PolygonCoordinates]
  }

  return geometry.coordinates as ReadonlyArray<PolygonCoordinates>
}

export function useGlobeViewport(
  selectedPoint: MapPoint | null,
  revealPoint: MapPoint | null,
  revealGeometry: CountryGeometry | null,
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

    void loadGlobeModule().then((module) => {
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

  useEffect(() => {
    if (!globeRef.current || !revealGeometry || revealPoint) {
      return
    }

    let minLat = Number.POSITIVE_INFINITY
    let maxLat = Number.NEGATIVE_INFINITY
    let minLng = Number.POSITIVE_INFINITY
    let maxLng = Number.NEGATIVE_INFINITY

    const polygons = getPolygons(revealGeometry)

    for (const polygon of polygons) {
      for (const ring of polygon) {
        for (const [lng, lat] of ring) {
          minLat = Math.min(minLat, lat)
          maxLat = Math.max(maxLat, lat)
          minLng = Math.min(minLng, lng)
          maxLng = Math.max(maxLng, lng)
        }
      }
    }

    if (
      !Number.isFinite(minLat) ||
      !Number.isFinite(maxLat) ||
      !Number.isFinite(minLng) ||
      !Number.isFinite(maxLng)
    ) {
      return
    }

    const latSpan = maxLat - minLat
    const lngSpan = maxLng - minLng
    const maxSpan = Math.max(latSpan, lngSpan)
    const altitude =
      maxSpan < 8 ? 0.48 : maxSpan < 18 ? 0.68 : maxSpan < 34 ? 0.86 : 1.02

    globeRef.current.pointOfView(
      {
        lat: (minLat + maxLat) / 2,
        lng: (minLng + maxLng) / 2,
        altitude,
      },
      1000,
    )
  }, [revealGeometry, revealPoint])

  return {
    containerRef,
    globeRef,
    GlobeComponent,
    size,
  }
}
