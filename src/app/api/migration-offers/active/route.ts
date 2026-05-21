import { NextRequest, NextResponse } from 'next/server'
import { getStripe } from '@/lib/stripe'
import { getSupabaseAdmin, getSupabaseForUser } from '@/lib/supabase-server'

/**
 * GET /api/migration-offers/active
 *
 * Returns the caller's currently-active migration offer (un-redeemed and
 * not yet expired), if any. The DB only stores `stripe_promotion_code_id`;
 * this route resolves it to the human-readable promo code string and the
 * coupon's `percent_off` via Stripe.
 *
 * Auth: same Bearer-token pattern as /api/checkout.
 *
 * Response shape:
 *   { offer: { code, expiresAt, percentOff, couponId } | null }
 */

interface ActiveOfferPayload {
  code: string
  expiresAt: string
  percentOff: number
  couponId: string
}

export async function GET(req: NextRequest) {
  try {
    const authHeader = req.headers.get('authorization')
    if (!authHeader?.startsWith('Bearer ')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const token = authHeader.slice(7)
    const supabaseUser = getSupabaseForUser(token)
    const {
      data: { user },
      error: authError,
    } = await supabaseUser.auth.getUser()

    if (authError || !user) {
      return NextResponse.json({ error: 'Invalid session' }, { status: 401 })
    }

    const admin = getSupabaseAdmin()
    const nowIso = new Date().toISOString()

    const { data: offer, error: offerError } = await admin
      .from('migration_offers')
      .select('stripe_promotion_code_id, expires_at')
      .eq('user_id', user.id)
      .is('redeemed_at', null)
      .gt('expires_at', nowIso)
      .order('expires_at', { ascending: false })
      .limit(1)
      .maybeSingle()

    if (offerError) {
      console.error('migration_offers query failed', offerError)
      return NextResponse.json({ error: 'Lookup failed' }, { status: 500 })
    }

    if (!offer?.stripe_promotion_code_id) {
      return NextResponse.json({ offer: null })
    }

    const stripe = getStripe()
    const promo = await stripe.promotionCodes.retrieve(
      offer.stripe_promotion_code_id,
      { expand: ['promotion.coupon'] },
    )

    const rawCoupon = promo.promotion?.coupon
    const coupon =
      rawCoupon && typeof rawCoupon !== 'string' ? rawCoupon : null

    if (!promo.active || !coupon?.valid || typeof coupon.percent_off !== 'number') {
      return NextResponse.json({ offer: null })
    }

    const percentOff = coupon.percent_off
    const couponId = coupon?.id ?? ''

    const payload: ActiveOfferPayload = {
      code: promo.code,
      expiresAt: offer.expires_at,
      percentOff,
      couponId,
    }

    return NextResponse.json({ offer: payload })
  } catch (err) {
    console.error('migration-offers/active error', err)
    return NextResponse.json(
      { error: 'Failed to load offer' },
      { status: 500 },
    )
  }
}
