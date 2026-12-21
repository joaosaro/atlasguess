import { act, render, screen, waitFor } from '@testing-library/react'
import { vi } from 'vitest'
import { DEFAULT_MAP_PALETTE } from '../lib/mapTheme'
import type { CountryGeometry } from '../types'
import { MapView } from './MapView'

const leafletLoader = vi.hoisted(() => {
  let clickHandler:
    | ((event: { latlng: { lat: number; lng: number } }) => void)
    | null = null
  let resolveModule: ((module: unknown) => void) | null = null
  let modulePromise: Promise<unknown> | null = null
  const createMap = vi.fn(() => map)
  const geoJsonLayers: Array<{
    clearLayers: ReturnType<typeof vi.fn>
    addData: ReturnType<typeof vi.fn>
    addTo: ReturnType<typeof vi.fn>
    setStyle: ReturnType<typeof vi.fn>
  }> = []
  const createGeoJson = vi.fn(() => {
    const layer = {
      clearLayers: vi.fn(),
      addData: vi.fn(),
      addTo: vi.fn(),
      setStyle: vi.fn(),
    }
    layer.addTo.mockImplementation(() => layer)
    geoJsonLayers.push(layer)
    return layer
  })

  const marker = {
    setLatLng: vi.fn(),
    setStyle: vi.fn(),
    bindTooltip: vi.fn(),
    openTooltip: vi.fn(),
    unbindTooltip: vi.fn(),
  }

  const revealLine = {
    setLatLngs: vi.fn(),
    setStyle: vi.fn(),
    bindTooltip: vi.fn(),
    openTooltip: vi.fn(),
  }
  const latLngBounds = vi.fn((bounds) => bounds)

  const map = {
    on: vi.fn((_event: 'click', handler: typeof clickHandler) => {
      clickHandler = handler
    }),
    removeLayer: vi.fn(),
    addLayer: vi.fn(),
    remove: vi.fn(),
    flyTo: vi.fn(),
    fitBounds: vi.fn(),
  }

  function createDeferred() {
    return new Promise((resolve) => {
      resolveModule = resolve
    })
  }

  function createLeafletModule() {
    return {
      map: createMap,
      tileLayer: vi.fn(() => ({
        addTo: vi.fn(),
      })),
      circleMarker: vi.fn(() => ({
        addTo: vi.fn(() => marker),
      })),
      geoJSON: createGeoJson,
      polyline: vi.fn(() => ({
        addTo: vi.fn(() => revealLine),
      })),
      latLngBounds,
    }
  }

  return {
    reset() {
      clickHandler = null
      createMap.mockClear()
      createGeoJson.mockClear()
      geoJsonLayers.length = 0
      map.on.mockClear()
      map.removeLayer.mockClear()
      map.addLayer.mockClear()
      map.remove.mockClear()
      map.flyTo.mockClear()
      map.fitBounds.mockClear()
      marker.setLatLng.mockClear()
      marker.bindTooltip.mockClear()
      marker.openTooltip.mockClear()
      marker.unbindTooltip.mockClear()
      revealLine.setLatLngs.mockClear()
      revealLine.bindTooltip.mockClear()
      revealLine.openTooltip.mockClear()
      latLngBounds.mockClear()
      modulePromise = createDeferred()
    },
    resolve() {
      resolveModule?.(createLeafletModule())
    },
    get modulePromise() {
      return modulePromise ?? createDeferred()
    },
    get clickHandler() {
      return clickHandler
    },
    get createMap() {
      return createMap
    },
    get createGeoJson() {
      return createGeoJson
    },
    get map() {
      return map
    },
    get geoJsonLayers() {
      return geoJsonLayers
    },
  }
})

vi.mock('leaflet', async () => {
  return (await leafletLoader.modulePromise) as Record<string, unknown>
})

describe('MapView', () => {
  beforeEach(() => {
    leafletLoader.reset()
  })

  it('keeps the loading guard until Leaflet is mounted and accepts the first live click', async () => {
    const onGuess = vi.fn()

    render(
      <MapView
        disabled={false}
        selectedPoint={null}
        revealPoint={null}
        focusGeometry={null}
        showBorders
        revealGeometry={null}
        distanceKm={null}
        isCorrectGuess={false}
        targetCountry="Portugal"
        onGuess={onGuess}
      />,
    )

    expect(screen.queryByText('Loading map...')).not.toBe(null)
    expect(leafletLoader.clickHandler).toBe(null)

    await act(async () => {
      leafletLoader.resolve()
      await Promise.resolve()
    })

    await waitFor(() => {
      expect(screen.queryByText('Loading map...')).toBe(null)
    })

    expect(leafletLoader.clickHandler).not.toBe(null)

    await act(async () => {
      leafletLoader.clickHandler?.({
        latlng: {
          lat: 38.7166742,
          lng: -9.1398887,
        },
      })
    })

    expect(onGuess).toHaveBeenCalledTimes(1)
    expect(onGuess).toHaveBeenCalledWith({
      lat: 38.716674,
      lng: -9.139889,
    })
  })

  it('keeps the vector map inside a single bounded world', async () => {
    render(
      <MapView
        disabled={false}
        selectedPoint={null}
        revealPoint={null}
        focusGeometry={null}
        showBorders
        revealGeometry={null}
        distanceKm={null}
        isCorrectGuess={false}
        targetCountry="Portugal"
        onGuess={vi.fn()}
      />,
    )

    await act(async () => {
      leafletLoader.resolve()
      await Promise.resolve()
    })

    await waitFor(() => {
      expect(leafletLoader.createMap).toHaveBeenCalledTimes(1)
    })

    expect(leafletLoader.createMap).toHaveBeenCalledWith(
      expect.any(HTMLDivElement),
      expect.objectContaining({
        worldCopyJump: false,
        maxBounds: [
          [-85.051129, -180],
          [85.051129, 180],
        ],
        maxBoundsViscosity: 1,
      }),
    )
  })

  it('renders country fills separately from shared national borders', async () => {
    render(
      <MapView
        disabled={false}
        selectedPoint={null}
        revealPoint={null}
        focusGeometry={null}
        showBorders
        revealGeometry={null}
        distanceKm={null}
        isCorrectGuess={false}
        targetCountry="Portugal"
        onGuess={vi.fn()}
      />,
    )

    await act(async () => {
      leafletLoader.resolve()
      await Promise.resolve()
    })

    await waitFor(() => {
      expect(leafletLoader.createGeoJson).toHaveBeenCalledTimes(2)
    })

    expect(leafletLoader.createGeoJson).toHaveBeenNthCalledWith(
      1,
      expect.anything(),
      expect.objectContaining({
        style: expect.objectContaining({
          weight: 0,
          fillOpacity: 1,
        }),
      }),
    )
    expect(leafletLoader.createGeoJson).toHaveBeenNthCalledWith(
      2,
      expect.anything(),
      expect.objectContaining({
        style: expect.objectContaining({
          weight: 0.7,
          fillOpacity: 0,
        }),
      }),
    )
  })

  it('highlights and fits focus geometry after the map becomes ready', async () => {
    const focusGeometry: CountryGeometry = {
      type: 'Polygon',
      coordinates: [
        [
          [-9.5, 36.9],
          [-6.2, 36.9],
          [-6.2, 42.2],
          [-9.5, 42.2],
          [-9.5, 36.9],
        ],
      ],
    }

    render(
      <MapView
        disabled={false}
        selectedPoint={null}
        revealPoint={null}
        focusGeometry={focusGeometry}
        showBorders
        revealGeometry={null}
        distanceKm={null}
        isCorrectGuess={false}
        targetCountry="Portugal"
        onGuess={vi.fn()}
      />,
    )

    await act(async () => {
      leafletLoader.resolve()
      await Promise.resolve()
    })

    await waitFor(() => {
      expect(leafletLoader.createGeoJson).toHaveBeenCalledTimes(3)
    })

    expect(leafletLoader.createGeoJson).toHaveBeenNthCalledWith(
      3,
      expect.objectContaining({
        geometry: focusGeometry,
      }),
      expect.objectContaining({
        interactive: false,
        style: {
          color: DEFAULT_MAP_PALETTE.target,
          weight: 1.5,
          fillColor: DEFAULT_MAP_PALETTE.target,
          fillOpacity: 0.24,
        },
      }),
    )
    expect(leafletLoader.map.fitBounds).toHaveBeenCalledWith(
      [
        [36.9, -9.5],
        [42.2, -6.2],
      ],
      {
        animate: true,
        duration: 0.9,
        padding: [40, 40],
        maxZoom: 5,
      },
    )
  })

  it('removes and restores the existing national border layer without remounting', async () => {
    const props = {
      disabled: false,
      selectedPoint: null,
      revealPoint: null,
      focusGeometry: null,
      revealGeometry: null,
      distanceKm: null,
      isCorrectGuess: false,
      targetCountry: 'Portugal',
      onGuess: vi.fn(),
    }
    const { rerender } = render(<MapView {...props} showBorders />)

    await act(async () => {
      leafletLoader.resolve()
      await Promise.resolve()
    })

    await waitFor(() => {
      expect(leafletLoader.map.addLayer).toHaveBeenCalledTimes(1)
    })

    const borderLayer = leafletLoader.geoJsonLayers[1]

    rerender(<MapView {...props} showBorders={false} />)

    expect(leafletLoader.map.removeLayer).toHaveBeenCalledWith(borderLayer)

    rerender(<MapView {...props} showBorders />)

    expect(leafletLoader.map.addLayer).toHaveBeenLastCalledWith(borderLayer)
    expect(leafletLoader.createMap).toHaveBeenCalledTimes(1)
  })
})
