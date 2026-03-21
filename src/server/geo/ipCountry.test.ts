import { getIpCountryFromHeaders } from './ipCountry'

describe('getIpCountryFromHeaders', () => {
  it('normalizes a valid two-letter country code', () => {
    const headers = new Headers({
      'x-vercel-ip-country': ' pt ',
    })

    expect(getIpCountryFromHeaders(headers)).toBe('PT')
  })

  it('drops invalid geo header values instead of passing them to the database', () => {
    const headers = new Headers({
      'x-vercel-ip-country': 'unknown',
    })

    expect(getIpCountryFromHeaders(headers)).toBe(null)
  })
})
