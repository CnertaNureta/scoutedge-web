/**
 * POST /api/seats/[id]/accept
 *
 * Accepts a seat invite. Delegates to the `accept_seat_invite(uuid)` SECURITY DEFINER
 * function (see 20260605000001_seat_invite_policies.sql) which atomically:
 *   - validates the invite is still 'invited'
 *   - confirms caller's email matches invited_email (or caller is already assigned)
 *   - flips status -> 'active', sets assigned_user_id and activated_at
 */
import { NextRequest, NextResponse } from 'next/server'
import { getSupabaseAdmin, getSupabaseForUser } from '@/lib/supabase-server'

interface AcceptResult {
  ok: boolean
  error?: string
  entitlement_id?: string
  already_active?: boolean
}

const ERROR_STATUS: Record<string, number> = {
  not_authenticated: 401,
  invite_not_found: 404,
  invite_not_pending: 410,
  entitlement_expired: 410,
  invite_belongs_to_other_user: 403,
  email_mismatch: 403,
  seat_limit_exceeded: 409,
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const authHeader = req.headers.get('authorization')
  if (!authHeader?.startsWith('Bearer ')) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const token = authHeader.slice(7)
  const supabaseUser = getSupabaseForUser(token)
  const { data: { user }, error: authError } = await supabaseUser.auth.getUser()
  if (authError || !user) {
    return NextResponse.json({ error: 'Invalid session' }, { status: 401 })
  }

  const { id } = await params
  if (!id || !/^[0-9a-f-]{36}$/i.test(id)) {
    return NextResponse.json({ error: 'Invalid invite id' }, { status: 400 })
  }

  const { data, error } = await supabaseUser.rpc('accept_seat_invite', { p_invite_id: id })

  if (error) {
    console.error('accept_seat_invite RPC error:', error)
    return NextResponse.json({ error: 'Failed to accept invite' }, { status: 500 })
  }

  const result = data as AcceptResult | null
  if (!result || !result.ok) {
    const code = result?.error ?? 'unknown_error'
    return NextResponse.json({ error: code }, { status: ERROR_STATUS[code] ?? 400 })
  }

  if (!result.already_active) {
    const admin = getSupabaseAdmin()
    await admin
      .from('user_profiles')
      .update({ updated_at: new Date().toISOString() })
      .eq('id', user.id)
  }

  return NextResponse.json({ ok: true, entitlement_id: result.entitlement_id })
}
