export function getIpCountryFromHeaders(headers: Headers): string | null {
  const country = headers.get('x-vercel-ip-country')
  return country?.trim() || null
}
