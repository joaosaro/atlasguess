import { describe, expect, it } from 'vitest'
import type { CountryFeature } from './countryFeatureStore'
import { buildLandBorderAdjacency } from './countryFeatureStore'

const countryA: CountryFeature = {
  iso2: 'AA',
  name: 'A',
  continent: 'Europe',
  geometry: {
    type: 'Polygon',
    coordinates: [
      [
        [0, 0],
        [1, 0],
        [1, 1],
        [0, 1],
        [0, 0],
      ],
    ],
  },
}

const countryB: CountryFeature = {
  iso2: 'BB',
  name: 'B',
  continent: 'Europe',
  geometry: {
    type: 'Polygon',
    coordinates: [
      [
        [1, 0],
        [2, 0],
        [2, 1],
        [1, 1],
        [1, 0],
      ],
    ],
  },
}

const countryC: CountryFeature = {
  iso2: 'CC',
  name: 'C',
  continent: 'Europe',
  geometry: {
    type: 'Polygon',
    coordinates: [
      [
        [1, 1],
        [2, 1],
        [2, 2],
        [1, 2],
        [1, 1],
      ],
    ],
  },
}

describe('buildLandBorderAdjacency', () => {
  it('treats shared boundary segments as land borders and ignores point-only touches', () => {
    const adjacency = buildLandBorderAdjacency([countryA, countryB, countryC])

    expect(adjacency.get('AA')).toEqual(['BB'])
    expect(adjacency.get('BB')).toEqual(['AA', 'CC'])
    expect(adjacency.get('CC')).toEqual(['BB'])
  })
})
