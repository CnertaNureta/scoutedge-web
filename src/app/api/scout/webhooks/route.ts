import { NextRequest } from 'next/server'
import { randomBytes } from 'crypto'
import { NextResponse } from 'next/server'
import { requireScoutPass } from '@/lib/scout-pass/auth'
import { apiError, apiSuccess } from '@/lib/api-v1/response'

export const dynamic = 'force-dynamic'

const MAX_ACTIVE_WEBHOOKS = 3

/** GET — list webhooks owned by the authenticated user (no hmac_secret). */
export async function GET(req: NextRequest) {
  const ctx = await requireScoutPass(req)
  if (!ctx) return apiError('unauthorized', 401)

  const { data, error } = await ctx.supabase
    .from('scout_webhooks')
    .select('id, url, label, is_active, created_at')
    .eq('user_id', ctx.user.id)
    .order('created_at', { ascending: false })

  if (error) return apiError('Failed to fetch webhooks', 500)
  const rows = data ?? []
  return apiSuccess(rows, { total: rows.length, page: 1, limit: rows.length })
}

interface CreateBody {
  url?: unknown
  label?: unknown
}

/** POST — register a new webhook; returns hmac_secret ONCE. */
export async function POST(req: NextRequest) {
  const ctx = await requireScoutPass(req)
  if (!ctx) return apiError('unauthorized', 401)

  let body: CreateBody
  try {
    body = (await req.json()) as CreateBody
  } catch {
    return apiError('Invalid JSON', 400)
  }

  const url = typeof body.url === 'string' ? body.url.trim() : ''
  if (!url.startsWith('https://')) {
    return apiError('url must start with https://', 400)
  }
  if (url.length > 2048) return apiError('url too long', 400)

  const label =
    typeof body.label === 'string' && body.label.length <= 120
      ? body.label
      : null

  // Enforce max 3 ACTIVE webhooks (matches spec)
  const { count: activeCount, error: countErr } = await ctx.supabase
    .from('scout_webhooks')
    .select('id', { count: 'exact', head: true })
    .eq('user_id', ctx.user.id)
    .eq('is_active', true)

  if (countErr) return apiError('Failed to check webhook quota', 500)
  if ((activeCount ?? 0) >= MAX_ACTIVE_WEBHOOKS) {
    return apiError(`max ${MAX_ACTIVE_WEBHOOKS} active webhooks`, 400)
  }

  const hmacSecret = randomBytes(32).toString('hex')

  const { data, error } = await ctx.supabase
    .from('scout_webhooks')
    .insert({
      user_id: ctx.user.id,
      url,
      label,
      hmac_secret: hmacSecret,
      is_active: true,
    })
    .select('id, url, label, is_active, hmac_secret, created_at')
    .single()

  if (error || !data) return apiError('Failed to create webhook', 500)

  return NextResponse.json({
    status: 'ok',
    data,
    meta: { hmac_secret_shown_once: true },
  })
}
