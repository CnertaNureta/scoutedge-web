import { describe, it, expect, vi, beforeEach } from 'vitest'
import { NextRequest } from 'next/server'

const mockGetUser = vi.fn()
const mockFrom = vi.fn()
const mockRedisSet = vi.fn()
const mockGetRedis = vi.fn()

vi.mock('@/lib/supabase-server', () => ({
  getSupabaseAdmin: () => ({ from: mockFrom }),
  getSupabaseForUser: () => ({
    auth: { getUser: mockGetUser },
    from: mockFrom,
  }),
}))

vi.mock('@/lib/scout-pass/redis', () => ({
  getRedis: () => mockGetRedis(),
}))

import { POST as LINK_POST } from '../telegram/link/route'
import { DELETE as UNLINK_DELETE } from '../telegram/route'

function buildChain(impl: Record<string, unknown>) {
  const chain: Record<string, unknown> = {}
  for (const key of ['select', 'eq', 'gt', 'in', 'update', 'maybeSingle', 'limit']) {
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

function makeReq(method: 'POST' | 'DELETE', path: string, token?: string) {
  const headers = new Headers()
  if (token) headers.set('authorization', `Bearer ${token}`)
  return new NextRequest(new URL(`http://localhost${path}`), { method, headers })
}

describe('Telegram link/unlink routes', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockRedisSet.mockResolvedValue('OK')
    mockGetRedis.mockReturnValue({ set: mockRedisSet })
  })

  it('link POST returns 401 with no auth', async () => {
    const res = await LINK_POST(makeReq('POST', '/api/scout/telegram/link'))
    expect(res.status).toBe(401)
  })

  it('link POST returns 503 when Redis is unavailable', async () => {
    mockEnt()
    mockGetRedis.mockReturnValue(null)
    const res = await LINK_POST(makeReq('POST', '/api/scout/telegram/link', 'tok'))
    expect(res.status).toBe(503)
  })

  it('link POST returns token + bot_username', async () => {
    mockEnt()
    const res = await LINK_POST(makeReq('POST', '/api/scout/telegram/link', 'tok'))
    expect(res.status).toBe(200)
    const json = await res.json()
    expect(json.data.token).toMatch(/^[A-Z2-9]{6}$/)
    expect(json.data.bot_username).toBeTruthy()
    expect(json.data.expires_in).toBe(600)
    expect(mockRedisSet).toHaveBeenCalledOnce()
  })

  it('unlink DELETE returns 204 on success', async () => {
    mockEnt()
    const updateChain = buildChain({
      eq: vi.fn().mockResolvedValue({ error: null }),
    })
    mockFrom.mockReturnValueOnce(updateChain)
    const res = await UNLINK_DELETE(makeReq('DELETE', '/api/scout/telegram', 'tok'))
    expect(res.status).toBe(204)
  })
})
