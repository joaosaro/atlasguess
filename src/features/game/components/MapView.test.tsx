import { act, render, screen, waitFor } from '@testing-library/react'
import { vi } from 'vitest'
import { MapView } from './MapView'

const leafletLoader = vi.hoisted(() => {
  let clickHandler: ((event: { latlng: { lat: number; lng: number } }) => void) | null =
    null
  let resolveModule: ((module: unknown) => void) | null = null
  let modulePromise: Promise<unknown> | null = null

  const marker = {
    setLatLng: vi.fn(),
    bindTooltip: vi.fn(),
    openTooltip: vi.fn(),
    unbindTooltip: vi.fn(),
  }

  const revealGeometryLayer = {
    clearLayers: vi.fn(),
    addData: vi.fn(),
  }

  const revealLine = {
    setLatLngs: vi.fn(),
    bindTooltip: vi.fn(),
    openTooltip: vi.fn(),
  }

  const map = {
    on: vi.fn((_event: 'click', handler: typeof clickHandler) => {
      clickHandler = handler
    }),
    removeLayer: vi.fn(),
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
      map: vi.fn(() => map),
      tileLayer: vi.fn(() => ({
        addTo: vi.fn(),
      })),
      circleMarker: vi.fn(() => ({
        addTo: vi.fn(() => marker),
      })),
      geoJSON: vi.fn(() => ({
        addTo: vi.fn(() => revealGeometryLayer),
      })),
      polyline: vi.fn(() => ({
        addTo: vi.fn(() => revealLine),
      })),
      latLngBounds: vi.fn(() => ({ northEast: [1, 1], southWest: [0, 0] })),
    }
  }

  return {
    reset() {
      clickHandler = null
      map.on.mockClear()
      map.removeLayer.mockClear()
      map.remove.mockClear()
      map.flyTo.mockClear()
      map.fitBounds.mockClear()
      marker.setLatLng.mockClear()
      marker.bindTooltip.mockClear()
      marker.openTooltip.mockClear()
      marker.unbindTooltip.mockClear()
      revealGeometryLayer.clearLayers.mockClear()
      revealGeometryLayer.addData.mockClear()
      revealLine.setLatLngs.mockClear()
      revealLine.bindTooltip.mockClear()
      revealLine.openTooltip.mockClear()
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
})
