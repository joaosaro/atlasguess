import { supabaseAdminRequest } from './admin'

describe('supabaseAdminRequest', () => {
  const originalEnv = process.env
  const originalFetch = global.fetch

  beforeEach(() => {
    process.env = {
      ...originalEnv,
      SUPABASE_URL: 'https://example.supabase.co',
      SUPABASE_SECRET_KEY: 'secret-key',
    }
  })

  afterEach(() => {
    process.env = originalEnv
    global.fetch = originalFetch
  })

  it('treats empty success bodies as no-content responses', async () => {
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      status: 201,
      text: vi.fn().mockResolvedValue(''),
    })

    await expect(
      supabaseAdminRequest({
        path: 'guesses',
        method: 'POST',
        body: { foo: 'bar' },
        prefer: 'return=minimal',
      }),
    ).resolves.toBeUndefined()
  })

  it('parses JSON when the success response has a body', async () => {
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      text: vi.fn().mockResolvedValue('[{"id":1}]'),
    })

    await expect(
      supabaseAdminRequest<Array<{ id: number }>>({
        path: 'guesses',
        method: 'GET',
      }),
    ).resolves.toEqual([{ id: 1 }])
  })
})
