interface SupabaseRestRequest {
  path: string
  method: 'GET' | 'POST'
  query?: Record<string, string>
  body?: unknown
  prefer?: string
}

function getSupabaseConfig() {
  const url = process.env.SUPABASE_URL
  const key =
    process.env.SUPABASE_SECRET_KEY ?? process.env.SUPABASE_SERVICE_ROLE_KEY

  if (!url) {
    throw new Error('SUPABASE_URL is required')
  }

  if (!key) {
    throw new Error(
      'SUPABASE_SECRET_KEY (or SUPABASE_SERVICE_ROLE_KEY) is required',
    )
  }

  return { url, key }
}

export async function supabaseAdminRequest<T>({
  path,
  method,
  query,
  body,
  prefer,
}: SupabaseRestRequest): Promise<T> {
  const { url, key } = getSupabaseConfig()
  const requestUrl = new URL(`/rest/v1/${path}`, url)

  for (const [queryKey, queryValue] of Object.entries(query ?? {})) {
    requestUrl.searchParams.set(queryKey, queryValue)
  }

  const response = await fetch(requestUrl, {
    method,
    headers: {
      apikey: key,
      authorization: `Bearer ${key}`,
      ...(body ? { 'content-type': 'application/json' } : {}),
      ...(prefer ? { prefer } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  })

  if (!response.ok) {
    const details = await response.text()
    throw new Error(
      `Supabase request failed (${response.status} ${response.statusText}): ${details}`,
    )
  }

  if (response.status === 204) {
    return undefined as T
  }

  const payload = await response.text()

  if (payload.trim().length === 0) {
    return undefined as T
  }

  return JSON.parse(payload) as T
}
