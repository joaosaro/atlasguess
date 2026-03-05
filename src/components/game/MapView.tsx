import { useEffect, useRef } from 'react'
import type { MutableRefObject } from 'react'
import 'leaflet/dist/leaflet.css'
import type { MapPoint } from '../../types/game'

interface MapViewProps {
  disabled?: boolean
  selectedPoint: MapPoint | null
  onGuess: (point: MapPoint) => void
}

function ensureMarker(
  leaflet: typeof import('leaflet'),
  map: import('leaflet').Map,
  markerRef: MutableRefObject<import('leaflet').CircleMarker | null>,
  point: MapPoint,
) {
  if (!markerRef.current) {
    markerRef.current = leaflet
      .circleMarker([point.lat, point.lng], {
        radius: 8,
        color: '#0a84ff',
        fillColor: '#0a84ff',
        fillOpacity: 0.84,
        weight: 2,
      })
      .addTo(map)
    return
  }

  markerRef.current.setLatLng([point.lat, point.lng])
}

export function MapView({ disabled, selectedPoint, onGuess }: MapViewProps) {
  const mapElementRef = useRef<HTMLDivElement | null>(null)
  const mapRef = useRef<import('leaflet').Map | null>(null)
  const markerRef = useRef<import('leaflet').CircleMarker | null>(null)
  const disabledRef = useRef(Boolean(disabled))
  const onGuessRef = useRef(onGuess)
  const leafletRef = useRef<typeof import('leaflet') | null>(null)

  useEffect(() => {
    disabledRef.current = Boolean(disabled)
  }, [disabled])

  useEffect(() => {
    onGuessRef.current = onGuess
  }, [onGuess])

  useEffect(() => {
    let isDisposed = false

    async function createMap() {
      if (!mapElementRef.current || mapRef.current) {
        return
      }

      const leaflet = await import('leaflet')

      if (isDisposed || !mapElementRef.current) {
        return
      }

      leafletRef.current = leaflet

      const map = leaflet.map(mapElementRef.current, {
        center: [20, 0],
        zoom: 2,
        minZoom: 2,
        maxZoom: 6,
        worldCopyJump: true,
      })

      leaflet
        .tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
          attribution: '&copy; OpenStreetMap contributors',
        })
        .addTo(map)

      map.on('click', (event: import('leaflet').LeafletMouseEvent) => {
        if (disabledRef.current) {
          return
        }

        const point = {
          lat: Number(event.latlng.lat.toFixed(6)),
          lng: Number(event.latlng.lng.toFixed(6)),
        }

        ensureMarker(leaflet, map, markerRef, point)
        onGuessRef.current(point)
      })

      mapRef.current = map

      if (selectedPoint) {
        ensureMarker(leaflet, map, markerRef, selectedPoint)
      }
    }

    createMap()

    return () => {
      isDisposed = true
      markerRef.current = null
      mapRef.current?.remove()
      mapRef.current = null
    }
  }, [])

  useEffect(() => {
    if (!selectedPoint || !mapRef.current || !leafletRef.current) {
      return
    }

    ensureMarker(leafletRef.current, mapRef.current, markerRef, selectedPoint)
  }, [selectedPoint])

  return (
    <section className="interaction-area map-live" aria-label="2D map area">
      <div className="map-overlay-left">
        <span className="placeholder-chip">2D map</span>
      </div>
      <p className="map-overlay-right">
        {disabled ? 'Locked' : selectedPoint ? 'Pin ready' : 'Click to place pin'}
      </p>
      <div ref={mapElementRef} className="map-canvas" />
    </section>
  )
}
