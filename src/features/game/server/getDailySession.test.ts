import { beforeEach, describe, expect, it, vi } from 'vitest'
import { getDailySession } from './getDailySession'

const mocks = vi.hoisted(() => ({
  getDailyChallenge: vi.fn(),
  getCapitalRecordByCountryIso2: vi.fn(),
  getCapitalGuessOptions: vi.fn(),
  getFlagOptions: vi.fn(),
}))

vi.mock('./getDailyChallenge', () => ({
  getDailyChallenge: (...args: unknown[]) => mocks.getDailyChallenge(...args),
}))

vi.mock('./capitalCatalog', () => ({
  getCapitalRecordByCountryIso2: (...args: unknown[]) =>
    mocks.getCapitalRecordByCountryIso2(...args),
}))

vi.mock('./capitalOptionsCatalog', () => ({
  getCapitalGuessOptions: (...args: unknown[]) =>
    mocks.getCapitalGuessOptions(...args),
}))

vi.mock('./flagOptionsCatalog', () => ({
  getFlagOptions: (...args: unknown[]) => mocks.getFlagOptions(...args),
}))

describe('getDailySession', () => {
  beforeEach(() => {
    mocks.getDailyChallenge.mockReset()
    mocks.getCapitalRecordByCountryIso2.mockReset()
    mocks.getCapitalGuessOptions.mockReset()
    mocks.getFlagOptions.mockReset()

    mocks.getDailyChallenge.mockResolvedValue({
      dayKey: '2026-06-06',
      targetCountryIso2: 'PT',
      targetCountryName: 'Portugal',
    })
    mocks.getCapitalRecordByCountryIso2.mockReturnValue({
      countryIso2: 'PT',
      countryName: 'Portugal',
      capitalName: 'Lisbon',
      capitalLat: 38.7223,
      capitalLng: -9.1393,
    })
    mocks.getCapitalGuessOptions.mockResolvedValue([
      'Lisbon',
      'Madrid',
      'Paris',
    ])
    mocks.getFlagOptions.mockResolvedValue(['PT', 'ES', 'FR'])
  })

  it('returns only deterministic challenge and option data', async () => {
    const session = await getDailySession('2026-06-06')

    expect(session).toEqual({
      dayKey: '2026-06-06',
      challenge: {
        targetCountryIso2: 'PT',
        targetCountryName: 'Portugal',
      },
      bonusRounds: {
        capitalGuess: {
          options: ['Lisbon', 'Madrid', 'Paris'],
        },
        flag: {
          options: ['PT', 'ES', 'FR'],
        },
      },
    })
    expect(mocks.getDailyChallenge).toHaveBeenCalledWith(
      '2026-06-06',
      undefined,
    )
    expect(mocks.getCapitalGuessOptions).toHaveBeenCalledWith(
      'PT',
      '2026-06-06',
    )
    expect(mocks.getFlagOptions).toHaveBeenCalledWith('PT', '2026-06-06')
  })

  it('returns no capital options when the target has no capital record', async () => {
    mocks.getCapitalRecordByCountryIso2.mockReturnValue(null)
    mocks.getCapitalGuessOptions.mockResolvedValue(null)

    const session = await getDailySession('2026-06-06', 'PT')

    expect(session.bonusRounds.capitalGuess.options).toEqual([])
    expect(session.bonusRounds.flag.options).toEqual(['PT', 'ES', 'FR'])
  })
})
