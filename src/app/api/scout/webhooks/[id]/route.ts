import { NextRequest, NextResponse } from 'next/server'
import { requireScoutPass } from '@/lib/scout-pass/auth'
import { apiError } from '@/lib/api-v1/response'
import { parseUuid } from '@/lib/api-v1/response'

export const dynamic = 'force-dynamic'

/** DELETE — remove a webhook owned by the authenticated user. */
export async function DELETE(req: NextRequest) {
  const ctx = await requireScoutPass(req)
  if (!ctx) return apiError('unauthorized', 401)

  const id = parseUuid(req.nextUrl.pathname.split('/').pop())
  if (id === null) return apiError('Invalid webhook id', 400)

  // RLS enforces ownership too, but we are explicit here.
  const { data, error } = await ctx.supabase
    .from('scout_webhooks')
    .delete()
    .eq('id', id)
    .eq('user_id', ctx.user.id)
    .select('id')
    .maybeSingle()

  if (error) return apiError('Failed to delete webhook', 500)
  if (!data) return apiError('Webhook not found', 404)

  return new NextResponse(null, { status: 204 })
}
