import type { RefObject } from 'react'
import { useEffect, useRef, useState } from 'react'
import { clipFeatureCollectionAtAntimeridian } from '../lib/antimeridian'
import { loadLeafletModule } from '../lib/rendererModules'
import type { CountryGeometry, MapPoint, PolygonCoordinates } from '../types'

interface UseLeafletMapOptions {
  disabled?: boolean
  selectedPoint: MapPoint | null
  revealPoint: MapPoint | null
  focusGeometry: CountryGeometry | null
  showBorders: boolean
  revealGeometry: CountryGeometry | null
  distanceKm: number | null
  isCorrectGuess: boolean
  targetCountry: string
  onGuess: (point: MapPoint) => void
}

interface LeafletMouseEvent {
  latlng: {
    lat: number
    lng: number
  }
}

interface LeafletCircleMarker {
  setLatLng: (latLng: [number, number]) => void
  bindTooltip: (
    content: string,
    options: {
      permanent: boolean
      direction: 'top' | 'bottom'
      className: string
      offset: [number, number]
    },
  ) => void
  openTooltip: () => void
  unbindTooltip: () => void
}

interface LeafletPolyline {
  setLatLngs: (latLngs: Array<[number, number]>) => void
  bindTooltip: (
    content: string,
    options: {
      permanent: boolean
      direction: 'center'
      className: string
      offset: [number, number]
    },
  ) => void
  openTooltip: () => void
}

interface LeafletGeoJson {
  clearLayers: () => void
  addTo: (map: LeafletMap) => LeafletGeoJson
  addData: (feature: {
    type: 'Feature'
    properties: Record<string, never>
    geometry: CountryGeometry
  }) => void
}

interface LeafletMap {
  on: (event: 'click', handler: (event: LeafletMouseEvent) => void) => void
  addLayer: (layer: unknown) => void
  removeLayer: (layer: unknown) => void
  remove: () => void
  flyTo: (
    latLng: [number, number],
    zoom: number,
    options: { animate: boolean; duration: number },
  ) => void
  fitBounds: (
    bounds: unknown,
    options: {
      animate: boolean
      duration: number
      padding: [number, number]
      maxZoom: number
    },
  ) => void
}

interface LeafletModule {
  map: (
    element: HTMLDivElement,
    options: {
      center: [number, number]
      zoom: number
      minZoom: number
      maxZoom: number
      worldCopyJump: boolean
      maxBounds: [[number, number], [number, number]]
      maxBoundsViscosity: number
    },
  ) => LeafletMap
  circleMarker: (
    latLng: [number, number],
    options: {
      radius: number
      color: string
      fillColor: string
      fillOpacity: number
      weight: number
    },
  ) => {
    addTo: (map: LeafletMap) => LeafletCircleMarker
  }
  geoJSON: (
    feature: unknown,
    options: {
      interactive?: boolean
      style: {
        color: string
        weight: number
        fillColor: string
        fillOpacity: number
      }
    },
  ) => LeafletGeoJson
  polyline: (
    latLngs: [[number, number], [number, number]],
    options: {
      color: string
      weight: number
      opacity: number
      dashArray: string
    },
  ) => {
    addTo: (map: LeafletMap) => LeafletPolyline
  }
  latLngBounds: (latLngs: [[number, number], [number, number]]) => unknown
}

function getPolygons(
  geometry: CountryGeometry,
): ReadonlyArray<PolygonCoordinates> {
  if (geometry.type === 'Polygon') {
    return [geometry.coordinates as PolygonCoordinates]
  }

  return geometry.coordinates as ReadonlyArray<PolygonCoordinates>
}

function getGeometryBounds(
  geometry: CountryGeometry,
): [[number, number], [number, number]] | null {
  let minLat = Number.POSITIVE_INFINITY
  let maxLat = Number.NEGATIVE_INFINITY
  let minLng = Number.POSITIVE_INFINITY
  let maxLng = Number.NEGATIVE_INFINITY

  const polygons = getPolygons(geometry)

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
    return null
  }

  return [
    [minLat, minLng],
    [maxLat, maxLng],
  ]
}

function getRevealBounds(
  geometry: CountryGeometry | null,
  points: ReadonlyArray<MapPoint>,
): [[number, number], [number, number]] | null {
  let minLat = Number.POSITIVE_INFINITY
  let maxLat = Number.NEGATIVE_INFINITY
  let minLng = Number.POSITIVE_INFINITY
  let maxLng = Number.NEGATIVE_INFINITY

  for (const point of points) {
    minLat = Math.min(minLat, point.lat)
    maxLat = Math.max(maxLat, point.lat)
    minLng = Math.min(minLng, point.lng)
    maxLng = Math.max(maxLng, point.lng)
  }

  if (geometry) {
    const geometryBounds = getGeometryBounds(geometry)

    if (geometryBounds) {
      minLat = Math.min(minLat, geometryBounds[0][0])
      maxLat = Math.max(maxLat, geometryBounds[1][0])
      minLng = Math.min(minLng, geometryBounds[0][1])
      maxLng = Math.max(maxLng, geometryBounds[1][1])
    }
  }

  if (
    !Number.isFinite(minLat) ||
    !Number.isFinite(maxLat) ||
    !Number.isFinite(minLng) ||
    !Number.isFinite(maxLng)
  ) {
    return null
  }

  return [
    [minLat, minLng],
    [maxLat, maxLng],
  ]
}

function ensureMarker(
  leaflet: LeafletModule,
  map: LeafletMap,
  markerRef: RefObject<LeafletCircleMarker | null>,
  point: MapPoint,
  style: {
    radius: number
    color: string
    fillColor: string
    fillOpacity: number
    weight: number
  },
) {
  if (!markerRef.current) {
    markerRef.current = leaflet
      .circleMarker([point.lat, point.lng], style)
      .addTo(map)
    return
  }

  markerRef.current.setLatLng([point.lat, point.lng])
}

function clearMarker(
  map: LeafletMap,
  markerRef: RefObject<LeafletCircleMarker | null>,
) {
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

export function useLeafletMap({
  disabled,
  selectedPoint,
  revealPoint,
  focusGeometry,
  showBorders,
  revealGeometry,
  distanceKm,
  isCorrectGuess,
  targetCountry,
  onGuess,
}: UseLeafletMapOptions) {
  const mapElementRef = useRef<HTMLDivElement | null>(null)
  const mapRef = useRef<LeafletMap | null>(null)
  const markerRef = useRef<LeafletCircleMarker | null>(null)
  const revealMarkerRef = useRef<LeafletCircleMarker | null>(null)
  const revealLineRef = useRef<LeafletPolyline | null>(null)
  const nationalBordersRef = useRef<LeafletGeoJson | null>(null)
  const focusGeometryRef = useRef<LeafletGeoJson | null>(null)
  const revealGeometryRef = useRef<LeafletGeoJson | null>(null)
  const disabledRef = useRef(Boolean(disabled))
  const onGuessRef = useRef(onGuess)
  const leafletRef = useRef<LeafletModule | null>(null)
  const [isMapReady, setIsMapReady] = useState(false)
  const selectedPointRef = useRef<MapPoint | null>(selectedPoint)
  const revealPointRef = useRef<MapPoint | null>(revealPoint)
  const revealGeometryDataRef = useRef<CountryGeometry | null>(revealGeometry)
  const distanceKmRef = useRef<number | null>(distanceKm)

  useEffect(() => {
    selectedPointRef.current = selectedPoint
  }, [selectedPoint])

  useEffect(() => {
    revealPointRef.current = revealPoint
  }, [revealPoint])

  useEffect(() => {
    revealGeometryDataRef.current = revealGeometry
  }, [revealGeometry])

  useEffect(() => {
    distanceKmRef.current = distanceKm
  }, [distanceKm])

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

      const [leaflet, topojson, worldAtlas] = await Promise.all([
        loadLeafletModule(),
        import('topojson-client'),
        import('world-atlas/countries-110m.json'),
      ])

      if (isDisposed) {
        return
      }

      leafletRef.current = leaflet

      const map = leaflet.map(mapElement, {
        center: [20, 0],
        zoom: 2,
        minZoom: 2,
        maxZoom: 6,
        worldCopyJump: false,
        maxBounds: [
          [-85.051129, -180],
          [85.051129, 180],
        ],
        maxBoundsViscosity: 1,
      })

      const atlas = (
        'default' in worldAtlas ? worldAtlas.default : worldAtlas
      ) as {
        objects: {
          countries: unknown
        }
      }
      const countries = clipFeatureCollectionAtAntimeridian(
        topojson.feature(
          atlas as never,
          atlas.objects.countries as never,
        ) as never,
      )
      const nationalBorders = topojson.mesh(
        atlas as never,
        atlas.objects.countries as never,
        (countryA, countryB) => countryA !== countryB,
      )

      leaflet
        .geoJSON(countries, {
          interactive: false,
          style: {
            color: 'transparent',
            weight: 0,
            fillColor: '#ede9e2',
            fillOpacity: 1,
          },
        })
        .addTo(map)

      nationalBordersRef.current = leaflet.geoJSON(nationalBorders, {
        interactive: false,
        style: {
          color: '#b0a898',
          weight: 0.7,
          fillColor: 'transparent',
          fillOpacity: 0,
        },
      })

      map.on('click', (event: LeafletMouseEvent) => {
        if (disabledRef.current) {
          return
        }

        const point = {
          lat: Number(event.latlng.lat.toFixed(6)),
          lng: Number(event.latlng.lng.toFixed(6)),
        }

        ensureMarker(leaflet, map, markerRef, point, {
          radius: 8,
          color: '#0a84ff',
          fillColor: '#0a84ff',
          fillOpacity: 0.84,
          weight: 2,
        })
        onGuessRef.current(point)
      })

      mapRef.current = map
      setIsMapReady(true)

      if (selectedPointRef.current) {
        ensureMarker(leaflet, map, markerRef, selectedPointRef.current, {
          radius: 8,
          color: '#0a84ff',
          fillColor: '#0a84ff',
          fillOpacity: 0.84,
          weight: 2,
        })
      }
    }

    void createMap()

    return () => {
      isDisposed = true
      markerRef.current = null
      revealMarkerRef.current = null
      revealLineRef.current = null
      nationalBordersRef.current = null
      focusGeometryRef.current = null
      revealGeometryRef.current = null
      setIsMapReady(false)
      mapRef.current?.remove()
      mapRef.current = null
    }
  }, [])

  useEffect(() => {
    if (!isMapReady || !mapRef.current || !nationalBordersRef.current) {
      return
    }

    if (showBorders) {
      mapRef.current.addLayer(nationalBordersRef.current)
      return
    }

    mapRef.current.removeLayer(nationalBordersRef.current)
  }, [isMapReady, showBorders])

  useEffect(() => {
    if (!isMapReady || !mapRef.current || !leafletRef.current) {
      return
    }

    if (!selectedPoint) {
      clearMarker(mapRef.current, markerRef)
      return
    }

    ensureMarker(leafletRef.current, mapRef.current, markerRef, selectedPoint, {
      radius: 8,
      color: '#0a84ff',
      fillColor: '#0a84ff',
      fillOpacity: 0.84,
      weight: 2,
    })
  }, [isMapReady, selectedPoint])

  useEffect(() => {
    if (!isMapReady || !mapRef.current || !leafletRef.current) {
      return
    }

    const map = mapRef.current

    if (!focusGeometry) {
      if (focusGeometryRef.current) {
        map.removeLayer(focusGeometryRef.current)
        focusGeometryRef.current = null
      }
      return
    }

    const feature = {
      type: 'Feature' as const,
      properties: {},
      geometry: focusGeometry,
    }

    if (!focusGeometryRef.current) {
      focusGeometryRef.current = leafletRef.current
        .geoJSON(feature, {
          interactive: false,
          style: {
            color: '#c6955e',
            weight: 1.5,
            fillColor: '#c6955e',
            fillOpacity: 0.24,
          },
        })
        .addTo(map)
    } else {
      focusGeometryRef.current.clearLayers()
      focusGeometryRef.current.addData(feature)
    }

    const geometryBounds = getGeometryBounds(focusGeometry)

    if (geometryBounds) {
      map.fitBounds(geometryBounds, {
        animate: true,
        duration: 0.9,
        padding: [40, 40],
        maxZoom: 5,
      })
    }
  }, [focusGeometry, isMapReady])

  useEffect(() => {
    if (!isMapReady || !mapRef.current || !leafletRef.current) {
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
        type: 'Feature' as const,
        properties: {},
        geometry: revealGeometry,
      }

      if (!revealGeometryRef.current) {
        revealGeometryRef.current = leaflet
          .geoJSON(feature, {
            interactive: false,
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
      revealPoint !== null &&
      selectedPoint !== null &&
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
        return
      }

      if (revealGeometry) {
        const geometryBounds = getGeometryBounds(revealGeometry)

        if (geometryBounds) {
          map.fitBounds(geometryBounds, {
            animate: true,
            duration: 0.9,
            padding: [40, 40],
            maxZoom: 5,
          })
        }
      }

      return
    }

    ensureMarker(leaflet, map, revealMarkerRef, revealPoint, {
      radius: 9,
      color: '#c6955e',
      fillColor: '#fff7ec',
      fillOpacity: 0.96,
      weight: 3,
    })

    const lineLatLngs: [[number, number], [number, number]] = [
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

    const revealBounds = getRevealBounds(revealGeometry, [
      selectedPoint,
      revealPoint,
    ])

    if (revealBounds) {
      const bounds = leaflet.latLngBounds(revealBounds)
      map.fitBounds(bounds, {
        animate: true,
        duration: 0.9,
        padding: [48, 48],
        maxZoom: getRevealMaxZoom(distanceKm ?? Number.POSITIVE_INFINITY),
      })
    }
  }, [distanceKm, isMapReady, revealGeometry, revealPoint, selectedPoint])

  useEffect(() => {
    if (
      !isMapReady ||
      !mapRef.current ||
      !markerRef.current ||
      !selectedPoint
    ) {
      return
    }

    if (!isCorrectGuess || !revealPoint) {
      markerRef.current.unbindTooltip()
      return
    }

    const tooltipDirection = revealPoint.lat < 0 ? 'top' : 'bottom'
    const tooltipOffset: [number, number] =
      tooltipDirection === 'top' ? [0, -14] : [0, 14]
    const tooltipLabel = `Correct! ${targetCountry} found`

    markerRef.current.bindTooltip(tooltipLabel, {
      permanent: true,
      direction: tooltipDirection,
      className: 'map-success-tooltip',
      offset: tooltipOffset,
    })
    markerRef.current.openTooltip()
  }, [isCorrectGuess, isMapReady, revealPoint, selectedPoint, targetCountry])

  return {
    mapElementRef,
    isMapReady,
  }
}
