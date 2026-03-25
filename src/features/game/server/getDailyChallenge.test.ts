import { vi } from 'vitest'
import { getDailyChallenge } from './getDailyChallenge'

const mockGetCountryCatalog = vi.fn()

vi.mock('./countryCatalog', () => ({
  getCountryCatalog: (...args: unknown[]) => mockGetCountryCatalog(...args),
}))

describe('getDailyChallenge', () => {
  const originalSecret = process.env.DAILY_CHALLENGE_SECRET

  beforeEach(() => {
    mockGetCountryCatalog.mockReset()
    delete process.env.DAILY_CHALLENGE_SECRET
    mockGetCountryCatalog.mockResolvedValue([
      { iso2: 'PT', name: 'Portugal' },
      { iso2: 'JP', name: 'Japan' },
      { iso2: 'BR', name: 'Brazil' },
      { iso2: 'IR', name: 'Iran' },
    ])
  })

  afterAll(() => {
    if (originalSecret) {
      process.env.DAILY_CHALLENGE_SECRET = originalSecret
      return
    }

    delete process.env.DAILY_CHALLENGE_SECRET
  })

  it('returns a stable result for the same day key and secret', async () => {
    process.env.DAILY_CHALLENGE_SECRET = 'server-secret'

    const first = await getDailyChallenge('2026-03-25')
    const second = await getDailyChallenge('2026-03-25')

    expect(first).toEqual(second)
  })

  it('changes the deterministic pick when the server secret changes', async () => {
    process.env.DAILY_CHALLENGE_SECRET = 'server-secret-a'
    const first = await getDailyChallenge('2026-03-25')

    process.env.DAILY_CHALLENGE_SECRET = 'server-secret-b'
    const second = await getDailyChallenge('2026-03-25')

    expect(first.targetCountryIso2).not.toBe(second.targetCountryIso2)
  })

  it('falls back to the legacy v1 seed when no secret is configured', async () => {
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
