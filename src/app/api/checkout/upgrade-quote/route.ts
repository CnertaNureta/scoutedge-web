import { NextRequest, NextResponse } from 'next/server'
import { getSupabaseAdmin, getSupabaseForUser } from '@/lib/supabase-server'
import { computeUpgradeCredit, type EntitlementWithAmount, type EntitlementType } from '@/lib/entitlements'
import { PASS_SKUS, isSkuActive, type PassSkuId } from '@/lib/entitlements/pricing'

const UPGRADE_TARGETS = new Set<string>(['tournament_pass', 'scout_pass'])

// Mirror /api/checkout/upgrade — legacy `target` is an EntitlementType, not a SKU id.
// `scout_pass` resolves to the annual Solo SKU as the closest v2 equivalent.
const UPGRADE_TARGET_TO_SKU: Record<'tournament_pass' | 'scout_pass', PassSkuId> = {
  tournament_pass: 'tournament_pass',
  scout_pass: 'scout_pass_solo_annual',
}

export async function GET(req: NextRequest) {
  try {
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

    const targetPass = req.nextUrl.searchParams.get('target')
    if (!targetPass || !UPGRADE_TARGETS.has(targetPass)) {
      return NextResponse.json({ error: 'Invalid target pass' }, { status: 400 })
    }

    const skuId = UPGRADE_TARGET_TO_SKU[targetPass as 'tournament_pass' | 'scout_pass']
    const sku = PASS_SKUS[skuId]
    if (!sku || !isSkuActive(sku)) {
      return NextResponse.json(
        { error: 'SKU no longer available for purchase' },
        { status: 410 },
      )
    }

    const admin = getSupabaseAdmin()

    const { data: entitlements } = await admin
      .from('user_entitlements')
      .select('id, entitlement_type, scope, valid_from, valid_until, amount_paid_cents')
      .eq('user_id', user.id)
      .gt('valid_until', new Date().toISOString())

    const quote = computeUpgradeCredit(
      (entitlements ?? []) as EntitlementWithAmount[],
      targetPass as EntitlementType,
    )

    return NextResponse.json(quote)
  } catch (err) {
    console.error('Upgrade quote error:', err)
    return NextResponse.json(
      { error: 'Failed to compute upgrade quote' },
      { status: 500 },
    )
  }
}
