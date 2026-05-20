import { NextRequest, NextResponse } from 'next/server'
import { withAuth } from '@/lib/api-auth'
import { getSupabaseAdmin, getSupabaseForUser } from '@/lib/supabase-server'

function getMatchId(req: NextRequest): string {
  const url = new URL(req.url)
  return url.pathname.split('/')[3]
}

export async function GET(req: NextRequest) {
  const matchId = getMatchId(req)

  const supabase = getSupabaseAdmin()

  const { data, error } = await supabase.rpc('get_match_viewer_count', {
    p_match_id: matchId,
  })

  if (error) {
    return NextResponse.json({ viewer_count: 0 })
  }

  return NextResponse.json({ viewer_count: data ?? 0 })
}

export const POST = withAuth(async (req: NextRequest, user, accessToken) => {
  const matchId = getMatchId(req)

  const supabase = getSupabaseForUser(accessToken)

  const { error } = await supabase
    .from('match_presence')
    .upsert(
      { match_id: matchId, user_id: user.id, last_seen_at: new Date().toISOString() },
      { onConflict: 'match_id,user_id' },
    )

  if (error) {
    return NextResponse.json({ error: 'Failed to update presence' }, { status: 500 })
  }

  return NextResponse.json({ present: true })
})
