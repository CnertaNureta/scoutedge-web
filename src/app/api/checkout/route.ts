import { NextRequest, NextResponse } from 'next/server'
import { getStripe, PASS_PRICE_MAP, type PassType } from '@/lib/stripe'
import { getSupabaseAdmin, getSupabaseForUser } from '@/lib/supabase-server'
import { PASS_SKUS, isSkuActive, type PassSku, type PassSkuId } from '@/lib/entitlements/pricing'

const VALID_LEGACY_PASS_TYPES = new Set<string>([
  'match_pass',
  'team_pass',
  'tournament_pass',
  'scout_pass',
])

interface CheckoutBody {
  sku?: string
  passType?: string
  scope?: string
}

interface ResolvedSku {
  sku: PassSku
  priceId: string
  scope: string | null
  metadataType: 'pass_purchase' | 'pass_subscription'
}

function resolveSku(body: CheckoutBody): { ok: true; resolved: ResolvedSku } | { ok: false; error: string; status: number } {
  // v2 path: explicit sku id
  if (body.sku) {
    const sku = PASS_SKUS[body.sku as PassSkuId]
    if (!sku) return { ok: false, error: 'Unknown sku', status: 400 }
    if (!isSkuActive(sku)) return { ok: false, error: 'SKU not available for purchase', status: 410 }

    const priceId = process.env[sku.priceIdEnv]
    if (!priceId) {
      return { ok: false, error: `Price not configured for ${sku.id}`, status: 500 }
    }

    const requiresScope = sku.entitlementType === 'match_pass' || sku.entitlementType === 'team_pass'
    if (requiresScope && !body.scope) {
      return { ok: false, error: 'Scope required for match/team passes', status: 400 }
    }

    return {
      ok: true,
      resolved: {
        sku,
        priceId,
        scope: body.scope ?? null,
        metadataType: sku.billingPeriod === 'one_time' ? 'pass_purchase' : 'pass_subscription',
      },
    }
  }

  // Legacy path: passType (kept for in-flight clients during v2 rollout)
  if (body.passType && VALID_LEGACY_PASS_TYPES.has(body.passType)) {
    const passType = body.passType as PassType
    const skuId: PassSkuId = passType === 'scout_pass' ? 'scout_pass_solo_annual' : (passType as PassSkuId)
    const sku = PASS_SKUS[skuId]
    if (!sku) return { ok: false, error: 'Unknown pass type', status: 400 }

    // For scout_pass legacy callers, route to annual SKU as the closest v2 equivalent.
    if (passType === 'scout_pass') {
      const priceId = process.env[sku.priceIdEnv]
      if (!priceId) return { ok: false, error: 'Price not configured', status: 500 }
      return {
        ok: true,
        resolved: { sku, priceId, scope: null, metadataType: 'pass_subscription' },
      }
    }

    const priceId = PASS_PRICE_MAP[passType]
    if (!priceId) return { ok: false, error: 'Price not configured for this pass', status: 500 }

    const requiresScope = passType === 'match_pass' || passType === 'team_pass'
    if (requiresScope && !body.scope) {
      return { ok: false, error: 'Scope required for match/team passes', status: 400 }
    }

    return {
      ok: true,
      resolved: {
        sku,
        priceId,
        scope: body.scope ?? null,
        metadataType: 'pass_purchase',
      },
    }
  }

  return { ok: false, error: 'Missing sku or passType', status: 400 }
}

export async function POST(req: NextRequest) {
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

    const body = (await req.json()) as CheckoutBody
    const resolution = resolveSku(body)
    if (!resolution.ok) {
      return NextResponse.json({ error: resolution.error }, { status: resolution.status })
    }
    const { sku, priceId, scope, metadataType } = resolution.resolved

    const stripe = getStripe()
    const admin = getSupabaseAdmin()

    const { data: profile } = await admin
      .from('user_profiles')
      .select('stripe_customer_id')
      .eq('id', user.id)
      .single()

    let customerId = profile?.stripe_customer_id

    if (!customerId) {
      const customer = await stripe.customers.create({
        email: user.email,
        metadata: { supabase_user_id: user.id },
      })
      customerId = customer.id

      await admin
        .from('user_profiles')
        .update({ stripe_customer_id: customerId })
        .eq('id', user.id)
    }

    // Duplicate-purchase guard
    const ownershipCheck = await checkExistingOwnership(admin, user.id, sku, scope)
    if (ownershipCheck.error) {
      return NextResponse.json({ error: ownershipCheck.error }, { status: 409 })
    }

    const origin = req.headers.get('origin') ?? ''
    const isSubscription = sku.billingPeriod !== 'one_time'

    const sessionMetadata = {
      supabase_user_id: user.id,
      type: metadataType,
      sku_id: sku.id,
      pass_type: sku.entitlementType,
      billing_period: sku.billingPeriod,
      max_seats: String(sku.seats),
      scope: scope ?? '',
    }

    const session = await stripe.checkout.sessions.create({
      customer: customerId,
      mode: isSubscription ? 'subscription' : 'payment',
      line_items: [{ price: priceId, quantity: 1 }],
      success_url: `${origin}/pricing?success=true&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/pricing?canceled=true`,
      metadata: sessionMetadata,
      ...(isSubscription
        ? { subscription_data: { metadata: sessionMetadata } }
        : {}),
    })

    return NextResponse.json({ url: session.url, sessionId: session.id })
  } catch (err) {
    console.error('Checkout error:', err)
    return NextResponse.json(
      { error: 'Failed to create checkout session' },
      { status: 500 },
    )
  }
}

async function checkExistingOwnership(
  admin: ReturnType<typeof getSupabaseAdmin>,
  userId: string,
  sku: PassSku,
  scope: string | null,
): Promise<{ error?: string }> {
  const nowIso = new Date().toISOString()

  // Scoped passes: only block on same scope
  if (sku.entitlementType === 'match_pass' || sku.entitlementType === 'team_pass') {
    if (!scope) return {}
    const { data } = await admin
      .from('user_entitlements')
      .select('id')
      .eq('user_id', userId)
      .eq('entitlement_type', sku.entitlementType)
      .eq('scope', scope)
      .gt('valid_until', nowIso)
      .maybeSingle()
    return data ? { error: 'You already own this pass' } : {}
  }

  // Subscription SKUs: block when an active (non-canceled) subscription of the same or higher tier exists.
  if (sku.billingPeriod !== 'one_time') {
    const { data } = await admin
      .from('user_entitlements')
      .select('id, entitlement_type, canceled_at, stripe_subscription_id, valid_until')
      .eq('user_id', userId)
      .not('stripe_subscription_id', 'is', null)
      .is('canceled_at', null)
      .gt('valid_until', nowIso)
    if (data && data.length > 0) {
      return { error: 'You already have an active subscription. Manage it from your billing portal.' }
    }
    return {}
  }

  // One-time non-scoped passes (Tournament Pass): block if currently active
  const { data } = await admin
    .from('user_entitlements')
    .select('id')
    .eq('user_id', userId)
    .eq('entitlement_type', sku.entitlementType)
    .gt('valid_until', nowIso)
    .maybeSingle()

  return data ? { error: 'You already own this pass' } : {}
}
