import { vi } from 'vitest'
import { getDailyChallenge } from './getDailyChallenge'

const { mockGetCountryCatalog } = vi.hoisted(() => ({
  mockGetCountryCatalog: vi.fn(),
}))

vi.mock('./countryCatalog', () => ({
  getCountryCatalog: mockGetCountryCatalog,
}))

describe('getDailyChallenge', () => {
  beforeEach(() => {
    mockGetCountryCatalog.mockResolvedValue([
      { iso2: 'PT', name: 'Portugal' },
      { iso2: 'BR', name: 'Brazil' },
      { iso2: 'JP', name: 'Japan' },
    ])
  })

  it('returns the same country for the same day key', async () => {
    const first = await getDailyChallenge('2026-03-20')
    const second = await getDailyChallenge('2026-03-20')

    expect(first).toEqual(second)
  })

  it('maps a known day key to the expected deterministic country', async () => {
    const challenge = await getDailyChallenge('2026-03-20')

    expect(challenge.targetCountryIso2).toBe('PT')
    expect(challenge.targetCountryName).toBe('Portugal')
  })

  it('uses the override country outside production', async () => {
    const challenge = await getDailyChallenge('2026-03-20', 'br')

    expect(challenge.targetCountryIso2).toBe('BR')
    expect(challenge.targetCountryName).toBe('Brazil')
  })

  it('supports curated day overrides without changing the global algorithm', async () => {
    mockGetCountryCatalog.mockResolvedValue([
      { iso2: 'IR', name: 'Iran' },
      { iso2: 'ZW', name: 'Zimbabwe' },
      { iso2: 'PT', name: 'Portugal' },
    ])

    const challenge = await getDailyChallenge('2026-03-21')

    expect(challenge.targetCountryIso2).toBe('IR')
    expect(challenge.targetCountryName).toBe('Iran')
  })
})
