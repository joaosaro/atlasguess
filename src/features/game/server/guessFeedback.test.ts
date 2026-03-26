import { buildGuessFeedback } from './guessFeedback'
import type { CountryFeature } from './countryFeatureStore'

const squareCountry: CountryFeature = {
  iso2: 'TS',
  name: 'Testland',
  continent: 'Europe',
  geometry: {
    type: 'Polygon',
    coordinates: [
      [
        [0, 0],
        [10, 0],
        [10, 10],
        [0, 10],
        [0, 0],
      ],
    ],
  },
}

describe('buildGuessFeedback', () => {
  it('treats inside guesses as on target with zero distance', () => {
    const feedback = buildGuessFeedback({ lat: 5, lng: 5 }, squareCountry)

    expect(feedback.inside).toBe(true)
    expect(feedback.distanceKm).toBe(0)
    expect(feedback.direction).toBe('On target')
    expect(feedback.targetPoint).toEqual({ lat: 5, lng: 5 })
  })

  it('measures outside guesses against the nearest boundary point', () => {
    const feedback = buildGuessFeedback({ lat: 5, lng: -5 }, squareCountry)

    expect(feedback.inside).toBe(false)
    expect(feedback.direction).toBe('E')
    expect(feedback.targetPoint.lat).toBeCloseTo(5, 1)
    expect(feedback.targetPoint.lng).toBeCloseTo(0, 1)
    expect(feedback.distanceKm).toBeGreaterThan(0)
  })
})
