import { beforeEach, describe, expect, it, vi } from 'vitest'
import { getFlagOptions } from './flagOptionsCatalog'

const mocks = vi.hoisted(() => ({
  getCountryCatalog: vi.fn(),
  getCountryFeatureByIso2: vi.fn(),
  getLandBorderNeighborIso2s: vi.fn(),
  getCountryReferencePoint: vi.fn(),
}))

vi.mock('./countryCatalog', () => ({
  getCountryCatalog: (...args: unknown[]) => mocks.getCountryCatalog(...args),
}))

vi.mock('./countryFeatureStore', () => ({
  getCountryFeatureByIso2: (...args: unknown[]) =>
    mocks.getCountryFeatureByIso2(...args),
  getLandBorderNeighborIso2s: (...args: unknown[]) =>
    mocks.getLandBorderNeighborIso2s(...args),
}))

vi.mock('./countryGeometry', () => ({
  getCountryReferencePoint: (...args: unknown[]) =>
    mocks.getCountryReferencePoint(...args),
}))

describe('getFlagOptions', () => {
  beforeEach(() => {
    mocks.getCountryCatalog.mockReset()
    mocks.getCountryFeatureByIso2.mockReset()
    mocks.getLandBorderNeighborIso2s.mockReset()
    mocks.getCountryReferencePoint.mockReset()

    mocks.getCountryCatalog.mockResolvedValue([
      { iso2: 'PT', name: 'Portugal', continent: 'Europe' },
      { iso2: 'ES', name: 'Spain', continent: 'Europe' },
      { iso2: 'AD', name: 'Andorra', continent: 'Europe' },
      { iso2: 'FR', name: 'France', continent: 'Europe' },
      { iso2: 'IT', name: 'Italy', continent: 'Europe' },
      { iso2: 'BE', name: 'Belgium', continent: 'Europe' },
      { iso2: 'NL', name: 'Netherlands', continent: 'Europe' },
      { iso2: 'CH', name: 'Switzerland', continent: 'Europe' },
      { iso2: 'MA', name: 'Morocco', continent: 'Africa' },
    ])
    mocks.getLandBorderNeighborIso2s.mockResolvedValue(['ES'])
    mocks.getCountryFeatureByIso2.mockImplementation(async (iso2) => ({
      iso2,
      name: iso2,
      continent: iso2 === 'MA' ? 'Africa' : 'Europe',
      geometry: {
        type: 'Polygon',
        coordinates: [],
      },
    }))
    const referencePoints = new Map([
      ['PT', { lat: 0, lng: 0 }],
      ['ES', { lat: 20, lng: 0 }],
      ['AD', { lat: 1, lng: 0 }],
      ['FR', { lat: 2, lng: 0 }],
      ['IT', { lat: 3, lng: 0 }],
      ['BE', { lat: 4, lng: 0 }],
      ['NL', { lat: 5, lng: 0 }],
      ['CH', { lat: 6, lng: 0 }],
      ['MA', { lat: 7, lng: 0 }],
    ])
    mocks.getCountryReferencePoint.mockImplementation((feature) =>
      referencePoints.get(feature.iso2),
    )
  })

  it('keeps actual land-border neighbors in the option set ahead of non-neighbor distance heuristics', async () => {
    const options = await getFlagOptions('PT', '2026-03-25')

    expect(options).not.toBeNull()
    expect(options).toContain('PT')
    expect(options).toContain('ES')
    expect(options).toHaveLength(8)
  })
})
