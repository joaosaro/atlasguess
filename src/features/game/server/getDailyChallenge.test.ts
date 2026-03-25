import { vi } from 'vitest'
import { getDailyChallenge } from './getDailyChallenge'

const mockGetCountryCatalog = vi.fn()

vi.mock('./countryCatalog', () => ({
  getCountryCatalog: (...args: unknown[]) => mockGetCountryCatalog(...args),
}))

describe('getDailyChallenge', () => {
  beforeEach(() => {
    mockGetCountryCatalog.mockReset()
    mockGetCountryCatalog.mockResolvedValue([
      { iso2: 'PT', name: 'Portugal' },
      { iso2: 'JP', name: 'Japan' },
      { iso2: 'BR', name: 'Brazil' },
      { iso2: 'IR', name: 'Iran' },
    ])
  })

  it('returns a stable deterministic result for the same day key', async () => {
    const first = await getDailyChallenge('2026-03-25')
    const second = await getDailyChallenge('2026-03-25')

    expect(first).toEqual(second)
  })

  it('uses deterministic v1 logic when no schedule entry exists', async () => {
    const legacySeedCountries = [
      { iso2: 'CI', name: "Côte d'Ivoire" },
      { iso2: 'PT', name: 'Portugal' },
      { iso2: 'JP', name: 'Japan' },
    ]
    mockGetCountryCatalog.mockResolvedValueOnce(legacySeedCountries)

    const challenge = await getDailyChallenge('2026-03-25')

    expect(challenge.targetCountryIso2).toBe('PT')
  })

  it('uses the predefined schedule when a dayKey entry exists', async () => {
    const challenge = await getDailyChallenge('2026-03-21')

    expect(challenge.targetCountryIso2).toBe('IR')
  })
})
