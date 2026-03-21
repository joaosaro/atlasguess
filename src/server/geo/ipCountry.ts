const ISO2_PATTERN = /^[A-Z]{2}$/

export function getIpCountryFromHeaders(headers: Headers): string | null {
  const normalized = headers.get('x-vercel-ip-country')?.trim().toUpperCase() ?? null

  if (!normalized || !ISO2_PATTERN.test(normalized)) {
    return null
  }

  return normalized
}
