import { describe, it, expect, vi, beforeEach } from 'vitest'
import { NextRequest } from 'next/server'

const mockGetUser = vi.fn()
const mockFrom = vi.fn()

vi.mock('@/lib/supabase-server', () => ({
  getSupabaseAdmin: () => ({ from: mockFrom }),
  getSupabaseForUser: () => ({
    auth: { getUser: mockGetUser },
    from: mockFrom,
  }),
}))

import { GET, POST } from '../webhooks/route'

function makePostReq(body: unknown, token?: string): NextRequest {
  const headers = new Headers({ 'content-type': 'application/json' })
  if (token) headers.set('authorization', `Bearer ${token}`)
  return new NextRequest(new URL('http://localhost/api/scout/webhooks'), {
    method: 'POST',
    headers,
    body: JSON.stringify(body),
  })
}

function makeGetReq(token?: string): NextRequest {
  const headers = new Headers()
  if (token) headers.set('authorization', `Bearer ${token}`)
  return new NextRequest(new URL('http://localhost/api/scout/webhooks'), { headers })
}

function buildChain(impl: Record<string, unknown>) {
  const chain: Record<string, unknown> = {}
  for (const key of [
    'select',
    'eq',
    'gt',
    'gte',
    'in',
    'order',
    'limit',
    'maybeSingle',
    'single',
    'insert',
  ]) {
    chain[key] = vi.fn().mockReturnValue(chain)
  }
  Object.assign(chain, impl)
  return chain
}

function mockEnt(userId = 'u1') {
  mockGetUser.mockResolvedValueOnce({ data: { user: { id: userId } }, error: null })
  const entChain = buildChain({
    maybeSingle: vi.fn().mockResolvedValue({
      data: { id: 'e1', entitlement_type: 'scout_pass', valid_until: '2099-01-01' },
      error: null,
    }),
  })
  mockFrom.mockReturnValueOnce(entChain)
}

describe('Scout webhooks routes', () => {
  beforeEach(() => vi.clearAllMocks())

  it('GET returns 401 with no auth', async () => {
    const res = await GET(makeGetReq())
    expect(res.status).toBe(401)
  })

  it('POST rejects non-https URLs', async () => {
    mockEnt()
    const res = await POST(makePostReq({ url: 'http://example.com/hook' }, 'tok'))
    expect(res.status).toBe(400)
  })

  it('POST creates webhook and returns hmac_secret once', async () => {
    mockEnt()
    const countChain = buildChain({
      eq: vi.fn().mockImplementation(function (this: Record<string, unknown>) {
        return this
      }),
    })
    // need the final eq to resolve with count
    countChain.eq = vi
      .fn()
      .mockReturnValueOnce(countChain)
      .mockResolvedValueOnce({ count: 0, error: null })
    const insertChain = buildChain({
      single: vi.fn().mockResolvedValue({
        data: {
          id: 'wh1',
          url: 'https://example.com/h',
          label: null,
          is_active: true,
          hmac_secret: 'deadbeef',
          created_at: '2026-05-19',
        },
        error: null,
      }),
    })
    mockFrom.mockReturnValueOnce(countChain).mockReturnValueOnce(insertChain)
    const res = await POST(
      makePostReq({ url: 'https://example.com/h' }, 'tok'),
    )
    expect(res.status).toBe(200)
    const json = await res.json()
    expect(json.data.hmac_secret).toBe('deadbeef')
    expect(json.meta.hmac_secret_shown_once).toBe(true)
  })
})
