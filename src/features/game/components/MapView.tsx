import { useEffect, useRef } from 'react'
import type { MutableRefObject } from 'react'
import 'leaflet/dist/leaflet.css'
import type { CountryGeometry, MapPoint } from '../types'

interface MapViewProps {
  disabled?: boolean
  selectedPoint: MapPoint | null
  revealPoint: MapPoint | null
  revealGeometry: CountryGeometry | null
  distanceKm: number | null
  isCorrect: boolean | null
  onGuess: (point: MapPoint) => void
}

function ensureMarker(
  leaflet: any,
  map: any,
  markerRef: MutableRefObject<any>,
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

function clearMarker(map: any, markerRef: MutableRefObject<any>) {
  if (!markerRef.current) {
    return
  }

  map.removeLayer(markerRef.current)
  markerRef.current = null
}

function getRevealMaxZoom(distanceKm: number): number {
  if (distanceKm <= 120) return 6
  if (distanceKm <= 350) return 5
  if (distanceKm <= 1200) return 4
  return 3
}

export function MapView({
  disabled,
  selectedPoint,
  revealPoint,
  revealGeometry,
  distanceKm,
  isCorrect,
  onGuess,
}: MapViewProps) {
  const mapElementRef = useRef<HTMLDivElement | null>(null)
  const mapRef = useRef<any>(null)
  const markerRef = useRef<any>(null)
  const revealMarkerRef = useRef<any>(null)
  const revealLineRef = useRef<any>(null)
  const revealGeometryRef = useRef<any>(null)
  const disabledRef = useRef(Boolean(disabled))
  const onGuessRef = useRef(onGuess)
  const leafletRef = useRef<any>(null)

  useEffect(() => {
    disabledRef.current = Boolean(disabled)
  }, [disabled])

  useEffect(() => {
    onGuessRef.current = onGuess
  }, [onGuess])

  useEffect(() => {
    let isDisposed = false

    async function createMap() {
      const mapElement = mapElementRef.current

      if (!mapElement || mapRef.current) {
        return
      }

      const leaflet = await import('leaflet')

      if (isDisposed) {
        return
      }

      leafletRef.current = leaflet

      const map = leaflet.map(mapElement, {
        center: [20, 0],
        zoom: 2,
        minZoom: 2,
        maxZoom: 6,
        worldCopyJump: true,
      })

      leaflet
        .tileLayer(
          'https://{s}.basemaps.cartocdn.com/light_nolabels/{z}/{x}/{y}{r}.png',
          {
            attribution:
              '&copy; OpenStreetMap contributors &copy; CARTO',
            subdomains: 'abcd',
          },
        )
        .addTo(map)

      map.on('click', (event: any) => {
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
      revealMarkerRef.current = null
      revealLineRef.current = null
      revealGeometryRef.current = null
      mapRef.current?.remove()
      mapRef.current = null
    }
  }, [])

  useEffect(() => {
    if (!mapRef.current || !leafletRef.current) {
      return
    }

    if (!selectedPoint) {
      clearMarker(mapRef.current, markerRef)
      return
    }

    ensureMarker(leafletRef.current, mapRef.current, markerRef, selectedPoint)
  }, [selectedPoint])

  useEffect(() => {
    if (!mapRef.current || !leafletRef.current) {
      return
    }

    const leaflet = leafletRef.current
    const map = mapRef.current

    if (!revealGeometry) {
      if (revealGeometryRef.current) {
        map.removeLayer(revealGeometryRef.current)
        revealGeometryRef.current = null
      }
    } else {
      const feature = {
        type: 'Feature',
        properties: {},
        geometry: revealGeometry,
      }

      if (!revealGeometryRef.current) {
        revealGeometryRef.current = leaflet
          .geoJSON(feature, {
            style: {
              color: '#c6955e',
              weight: 1.5,
              fillColor: '#c6955e',
              fillOpacity: 0.24,
            },
          })
          .addTo(map)
      } else {
        revealGeometryRef.current.clearLayers()
        revealGeometryRef.current.addData(feature)
      }
    }

    const isSameRevealPoint =
      Boolean(revealPoint) &&
      Boolean(selectedPoint) &&
      revealPoint.lat === selectedPoint.lat &&
      revealPoint.lng === selectedPoint.lng

    if (!revealPoint || !selectedPoint || isSameRevealPoint) {
      clearMarker(map, revealMarkerRef)

      if (revealLineRef.current) {
        map.removeLayer(revealLineRef.current)
        revealLineRef.current = null
      }

      if (selectedPoint && isSameRevealPoint) {
        map.flyTo([selectedPoint.lat, selectedPoint.lng], 4, {
          animate: true,
          duration: 0.9,
        })
      }

      return
    }

    if (!revealMarkerRef.current) {
      revealMarkerRef.current = leaflet
        .circleMarker([revealPoint.lat, revealPoint.lng], {
          radius: 9,
          color: '#c6955e',
          fillColor: '#fff7ec',
          fillOpacity: 0.96,
          weight: 3,
        })
        .addTo(map)
    } else {
      revealMarkerRef.current.setLatLng([revealPoint.lat, revealPoint.lng])
    }

    const lineLatLngs = [
      [selectedPoint.lat, selectedPoint.lng],
      [revealPoint.lat, revealPoint.lng],
    ]

    if (!revealLineRef.current) {
      revealLineRef.current = leaflet
        .polyline(lineLatLngs, {
          color: '#0f6e78',
          weight: 2.5,
          opacity: 0.8,
          dashArray: '8 8',
        })
        .addTo(map)
    } else {
      revealLineRef.current.setLatLngs(lineLatLngs)
    }

    revealLineRef.current.bindTooltip(`${distanceKm?.toFixed(1) ?? '0.0'} km`, {
      permanent: true,
      direction: 'center',
      className: 'map-line-distance-tooltip',
      offset: [0, 0],
    })
    revealLineRef.current.openTooltip()

    const bounds = leaflet.latLngBounds(lineLatLngs)
    map.fitBounds(bounds, {
      animate: true,
      duration: 0.9,
      padding: [48, 48],
      maxZoom: getRevealMaxZoom(distanceKm ?? Number.POSITIVE_INFINITY),
    })
  }, [distanceKm, revealGeometry, revealPoint, selectedPoint])

  return (
    <section
      className={`interaction-area map-live ${disabled ? '' : 'is-aiming'}`}
      aria-label="2D map area"
    >
      <div className="map-overlay-left">
        <span className="placeholder-chip">Planisphere</span>
      </div>
      <p className="map-overlay-right">
        {disabled
          ? 'Round sealed'
          : selectedPoint
            ? 'Pin on chart'
            : 'Place pin on chart'}
      </p>
      <div ref={mapElementRef} className="map-canvas" />
    </section>
  )
}
