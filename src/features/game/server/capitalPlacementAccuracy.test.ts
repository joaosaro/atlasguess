import { vi } from 'vitest'
import { getCapitalPlacementAccuracyPercent } from './capitalPlacementAccuracy'

const mocks = vi.hoisted(() => ({
  getCountryFeatureByIso2: vi.fn(),
}))

vi.mock('./countryFeatureStore', () => ({
  getCountryFeatureByIso2: (...args: unknown[]) =>
    mocks.getCountryFeatureByIso2(...args),
}))

describe('getCapitalPlacementAccuracyPercent', () => {
  beforeEach(() => {
    mocks.getCountryFeatureByIso2.mockReset()
  })

  it('returns 100 for an exact hit', async () => {
    mocks.getCountryFeatureByIso2.mockResolvedValue({
      iso2: 'PT',
      name: 'Portugal',
      geometry: {
        type: 'Polygon',
        coordinates: [[[-9.6, 36.8], [-6.1, 36.8], [-6.1, 42.2], [-9.6, 42.2], [-9.6, 36.8]]],
      },
    })

    await expect(getCapitalPlacementAccuracyPercent('PT', 0)).resolves.toBe(100)
  })

  it('scores the same miss higher for a larger country', async () => {
    mocks.getCountryFeatureByIso2.mockImplementation(async (iso2: string) => {
      if (iso2 === 'LU') {
        return {
          iso2,
          name: 'Luxembourg',
          geometry: {
            type: 'Polygon',
            coordinates: [[[5.7, 49.4], [6.5, 49.4], [6.5, 50.2], [5.7, 50.2], [5.7, 49.4]]],
          },
        }
      }

      return {
        iso2,
        name: 'Brazil',
        geometry: {
          type: 'Polygon',
          coordinates: [[[-74, -34], [-34, -34], [-34, 6], [-74, 6], [-74, -34]]],
        },
      }
    })

    const luxembourgAccuracy = await getCapitalPlacementAccuracyPercent('LU', 150)
    const brazilAccuracy = await getCapitalPlacementAccuracyPercent('BR', 150)

    expect(luxembourgAccuracy).not.toBeNull()
    expect(brazilAccuracy).not.toBeNull()
    expect((brazilAccuracy ?? 0) > (luxembourgAccuracy ?? 0)).toBe(true)
  })

  it('returns null when country geometry is unavailable', async () => {
    mocks.getCountryFeatureByIso2.mockResolvedValue(null)

    await expect(getCapitalPlacementAccuracyPercent('XX', 42)).resolves.toBeNull()
  })
})
