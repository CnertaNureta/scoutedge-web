/**
 * POST /api/seats/[id]/revoke
 *
 * Owner revokes a seat. Sets status='revoked'. Idempotent — re-revoking is a no-op.
 * The revoked row stays in the table so we have an audit trail; the seat slot is freed
 * because the invite policy counts only invited+active rows.
 */
import { NextRequest, NextResponse } from 'next/server'
import { getSupabaseAdmin, getSupabaseForUser } from '@/lib/supabase-server'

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

  const admin = getSupabaseAdmin()

  const { data: seat, error: lookupErr } = await admin
    .from('entitlement_seats')
    .select('id, status, entitlement_id, user_entitlements!inner(user_id)')
    .eq('id', id)
    .maybeSingle()

  if (lookupErr) {
    console.error('Revoke: lookup error', lookupErr)
    return NextResponse.json({ error: 'Lookup failed' }, { status: 500 })
  }
  if (!seat) {
    return NextResponse.json({ error: 'Seat not found' }, { status: 404 })
  }

  type SeatWithOwner = { user_entitlements: { user_id: string } | { user_id: string }[] | null }
  const ent = (seat as SeatWithOwner).user_entitlements
  const ownerId = Array.isArray(ent) ? ent[0]?.user_id : ent?.user_id
  if (ownerId !== user.id) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  if (seat.status === 'revoked') {
    return NextResponse.json({ ok: true, already_revoked: true })
  }

  const { error: updateErr } = await admin
    .from('entitlement_seats')
    .update({ status: 'revoked' })
    .eq('id', id)

  if (updateErr) {
    console.error('Revoke: update error', updateErr)
    return NextResponse.json({ error: 'Failed to revoke' }, { status: 500 })
  }

  return NextResponse.json({ ok: true })
}
