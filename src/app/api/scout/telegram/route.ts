import { NextRequest, NextResponse } from 'next/server'
import { requireScoutPass } from '@/lib/scout-pass/auth'
import { apiError } from '@/lib/api-v1/response'

export const dynamic = 'force-dynamic'

/** DELETE — unlink the user's Telegram account (clear chat_id, unpause). */
export async function DELETE(req: NextRequest) {
  const ctx = await requireScoutPass(req)
  if (!ctx) return apiError('unauthorized', 401)

  const { error } = await ctx.supabase
    .from('scout_alert_subscriptions')
    .update({ telegram_chat_id: null, telegram_paused: false })
    .eq('user_id', ctx.user.id)

  if (error) return apiError('Failed to unlink Telegram', 500)
  return new NextResponse(null, { status: 204 })
}
