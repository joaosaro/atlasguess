import { describe, expect, it } from 'vitest'
import { feature } from 'topojson-client'
import worldAtlas from 'world-atlas/countries-110m.json'
import { clipFeatureCollectionAtAntimeridian } from './antimeridian'

type Position = [number, number]

interface CountryFeature {
  id: string
  geometry:
    | {
        type: 'Polygon'
        coordinates: Position[][]
      }
    | {
        type: 'MultiPolygon'
        coordinates: Position[][][]
      }
}

describe('clipFeatureCollectionAtAntimeridian', () => {
  it('removes Russia ring segments that cross the full map width', () => {
    const countries = feature(
      worldAtlas as never,
      worldAtlas.objects.countries as never,
    ) as unknown as {
      type: 'FeatureCollection'
      features: CountryFeature[]
    }

    const clipped = clipFeatureCollectionAtAntimeridian(countries)
    const russia = clipped.features.find((country) => country.id === '643')

    expect(russia).toBeDefined()

    const polygons =
      russia?.geometry.type === 'Polygon'
        ? [russia.geometry.coordinates]
        : russia?.geometry.coordinates

    for (const polygon of polygons ?? []) {
      for (const ring of polygon) {
        for (let index = 1; index < ring.length; index += 1) {
          expect(Math.abs(ring[index][0] - ring[index - 1][0])).toBeLessThanOrEqual(
            180,
          )
        }
      }
    }
  })
})
