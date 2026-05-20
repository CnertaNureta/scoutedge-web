import { NextRequest, NextResponse } from 'next/server'
import { getStripe, getWebhookSecret } from '@/lib/stripe'
import { getSupabaseAdmin } from '@/lib/supabase-server'
import { generateApiKey } from '@/lib/api-keys'
import { API_CANCELLATION_GRACE_DAYS, API_EVENT_EXPIRY_ISO } from '@/lib/api-subscription-types'
import { PASS_SKUS, getDurationMs, type PassSkuId } from '@/lib/entitlements/pricing'
import type { ApiTier } from '@/lib/api-v1/middleware'
import type Stripe from 'stripe'

// Disable body parsing — Stripe needs the raw body for signature verification
export const dynamic = 'force-dynamic'

// Tag for log alerting on post-payment fulfillment failures.
// supabase-js returns { data, error } and never throws — code that ignores
// `error` silently swallows things like PGRST205, FK violations, RLS rejects.
// Wrap every critical post-payment DB call with `assertOk` so we fail loudly
// (throws → outer catch → 500 → Stripe retries → log alert fires).
const CRITICAL_TAG = '[STRIPE_WEBHOOK_CRITICAL]'

function assertOk<T>(
  result: { data: T; error: { code?: string; message: string } | null },
  ctx: { op: string; sessionId?: string; userId?: string; [k: string]: unknown },
): T {
  if (result.error) {
    console.error(
      `${CRITICAL_TAG} ${ctx.op} failed: ${result.error.message} ` +
      `(code=${result.error.code ?? 'unknown'}) context=${JSON.stringify(ctx)}`,
    )
    throw new Error(`${ctx.op}: ${result.error.message}`)
  }
  return result.data
}

export async function POST(req: NextRequest) {
  const body = await req.text()
  const signature = req.headers.get('stripe-signature')

  if (!signature) {
    return NextResponse.json({ error: 'Missing signature' }, { status: 400 })
  }

  let event: Stripe.Event
  try {
    event = getStripe().webhooks.constructEvent(
      body,
      signature,
      getWebhookSecret()
    )
  } catch (err) {
    console.error('Webhook signature verification failed:', err)
    return NextResponse.json({ error: 'Invalid signature' }, { status: 400 })
  }

  const admin = getSupabaseAdmin()

  try {
    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object as Stripe.Checkout.Session
        const userId = session.metadata?.supabase_user_id

        if (!userId) break

        if (session.metadata?.type === 'api_subscription') {
          await fulfillApiSubscription(admin, session, userId)
          break
        }

        if (session.metadata?.type === 'pass_purchase') {
          await fulfillPassPurchase(admin, session, userId)
          break
        }

        if (session.metadata?.type === 'pass_subscription') {
          await fulfillPassSubscription(admin, session, userId)
          break
        }

        if (session.metadata?.type === 'booster_purchase') {
          const storeItemId = session.metadata.store_item_id
          const paymentIntentId = session.payment_intent as string
          if (storeItemId && paymentIntentId) {
            const existingOrder = assertOk(
              await admin
                .from('store_orders')
                .select('id')
                .eq('stripe_payment_intent_id', paymentIntentId)
                .maybeSingle(),
              { op: 'booster_purchase.idempotency_check', sessionId: session.id, userId, storeItemId },
            )

            if (!existingOrder) {
              await fulfillBoosterPurchase(admin, userId, storeItemId, paymentIntentId)
            }
          }
          break
        }

        break
      }

      case 'invoice.payment_succeeded': {
        const invoice = event.data.object as Stripe.Invoice
        const subId = getSubscriptionIdFromInvoice(invoice)
        if (!subId) break
        await extendEntitlementsForSubscription(admin, subId)
        break
      }

      case 'customer.subscription.updated': {
        const sub = event.data.object as Stripe.Subscription

        const linkedApiKeys = await getApiKeysForSubscription(admin, sub.id)
        if (linkedApiKeys.length > 0) {
          await handleApiSubscriptionUpdate(admin, sub, linkedApiKeys)
        }

        const linkedEntitlements = await getEntitlementsForSubscription(admin, sub.id)
        if (linkedEntitlements.length > 0) {
          await handlePassSubscriptionUpdate(admin, sub, linkedEntitlements)
        }
        break
      }

      case 'customer.subscription.deleted': {
        const sub = event.data.object as Stripe.Subscription

        const linkedApiKeys = await getApiKeysForSubscription(admin, sub.id)
        if (linkedApiKeys.length > 0) {
          await handleApiSubscriptionCancelled(admin, linkedApiKeys)
        }

        const linkedEntitlements = await getEntitlementsForSubscription(admin, sub.id)
        if (linkedEntitlements.length > 0) {
          await handlePassSubscriptionCancelled(admin, linkedEntitlements)
        }
        break
      }

      case 'invoice.payment_failed': {
        const invoice = event.data.object as Stripe.Invoice
        const subId = getSubscriptionIdFromInvoice(invoice)
        if (subId) {
          const linkedApiKeys = await getApiKeysForSubscription(admin, subId)
          for (const key of linkedApiKeys) {
            if (key.is_active) {
              await admin
                .from('api_keys')
                .update({
                  rate_limit_per_minute: 10,
                  rate_limit_per_month: 100,
                })
                .eq('id', key.id)
            }
          }
        }
        break
      }
    }
  } catch (err) {
    console.error(`Webhook handler error for ${event.type}:`, err)
    return NextResponse.json({ error: 'Handler failed' }, { status: 500 })
  }

  return NextResponse.json({ received: true })
}

// ============================================================================
// Pass purchase / subscription fulfillment
// ============================================================================

async function fulfillPassPurchase(
  admin: ReturnType<typeof getSupabaseAdmin>,
  session: Stripe.Checkout.Session,
  userId: string,
) {
  const passType = session.metadata?.pass_type
  const scope = session.metadata?.scope || null
  const skuId = (session.metadata?.sku_id as PassSkuId | undefined) ?? null
  const paymentIntentId = session.payment_intent as string

  if (!passType || !paymentIntentId) return

  const ctx = { op: 'fulfillPassPurchase', sessionId: session.id, userId, passType, scope }

  const existing = assertOk(
    await admin
      .from('user_entitlements')
      .select('id')
      .eq('stripe_checkout_session_id', session.id)
      .maybeSingle(),
    { ...ctx, op: 'fulfillPassPurchase.idempotency_check' },
  )
  if (existing) return

  const sku = skuId ? PASS_SKUS[skuId] : null
  const validUntil = sku
    ? new Date(Date.now() + getDurationMs(sku)).toISOString()
    : passDefaultValidUntil(passType)

  assertOk(
    await admin.from('user_entitlements').insert({
      user_id: userId,
      entitlement_type: passType,
      scope,
      stripe_checkout_session_id: session.id,
      stripe_payment_intent_id: paymentIntentId,
      amount_paid_cents: session.amount_total ?? 0,
      valid_from: new Date().toISOString(),
      valid_until: validUntil,
      billing_period: 'one_time',
      max_seats: sku?.seats ?? 1,
    }),
    { ...ctx, op: 'fulfillPassPurchase.insert_entitlement', amount: session.amount_total },
  )
}

async function fulfillPassSubscription(
  admin: ReturnType<typeof getSupabaseAdmin>,
  session: Stripe.Checkout.Session,
  userId: string,
) {
  const passType = session.metadata?.pass_type
  const skuId = session.metadata?.sku_id as PassSkuId | undefined
  const billingPeriod = session.metadata?.billing_period
  const maxSeats = parseInt(session.metadata?.max_seats ?? '1', 10) || 1
  const subscriptionId = typeof session.subscription === 'string'
    ? session.subscription
    : session.subscription?.id

  if (!passType || !skuId || !subscriptionId) return

  const ctx = { op: 'fulfillPassSubscription', sessionId: session.id, userId, passType, subscriptionId }

  const existing = assertOk(
    await admin
      .from('user_entitlements')
      .select('id')
      .eq('stripe_checkout_session_id', session.id)
      .maybeSingle(),
    { ...ctx, op: 'fulfillPassSubscription.idempotency_check' },
  )
  if (existing) return

  const sku = PASS_SKUS[skuId]
  if (!sku) return

  // Pull subscription to get current_period_end
  let currentPeriodEnd: string | null = null
  let stripePriceId: string | null = null
  try {
    const sub = await getStripe().subscriptions.retrieve(subscriptionId)
    currentPeriodEnd = new Date((sub.items.data[0]?.current_period_end ?? sub.billing_cycle_anchor) * 1000).toISOString()
    stripePriceId = sub.items.data[0]?.price.id ?? null
  } catch (err) {
    console.error('Failed to retrieve subscription for fulfillment:', err)
    currentPeriodEnd = new Date(Date.now() + getDurationMs(sku)).toISOString()
  }

  const validUntil = currentPeriodEnd ?? new Date(Date.now() + getDurationMs(sku)).toISOString()

  assertOk(
    await admin.from('user_entitlements').insert({
      user_id: userId,
      entitlement_type: passType,
      scope: null,
      stripe_checkout_session_id: session.id,
      stripe_subscription_id: subscriptionId,
      stripe_price_id: stripePriceId,
      amount_paid_cents: session.amount_total ?? 0,
      valid_from: new Date().toISOString(),
      valid_until: validUntil,
      billing_period: billingPeriod ?? sku.billingPeriod,
      max_seats: maxSeats,
      auto_renew: true,
      current_period_end: currentPeriodEnd,
    }),
    { ...ctx, op: 'fulfillPassSubscription.insert_entitlement', amount: session.amount_total },
  )
}

async function fulfillApiSubscription(
  admin: ReturnType<typeof getSupabaseAdmin>,
  session: Stripe.Checkout.Session,
  userId: string,
) {
  const { data: existingKey } = await admin
    .from('api_keys')
    .select('id')
    .eq('stripe_checkout_session_id', session.id)
    .maybeSingle()

  if (existingKey) return

  const apiTier = session.metadata!.api_tier as ApiTier
  const keyName = session.metadata!.api_key_name ?? `${apiTier} Key`

  const subscriptionId = session.mode === 'subscription'
    ? (session.subscription as string)
    : undefined

  const expiresAt = session.mode === 'payment'
    ? API_EVENT_EXPIRY_ISO
    : undefined

  await generateApiKey(userId, apiTier, keyName, {
    stripeSubscriptionId: subscriptionId,
    stripeCheckoutSessionId: session.id,
    expiresAt,
  })
}

// ============================================================================
// Renewal + cancellation handlers (subscription-mode passes)
// ============================================================================

async function extendEntitlementsForSubscription(
  admin: ReturnType<typeof getSupabaseAdmin>,
  subscriptionId: string,
) {
  const entitlements = await getEntitlementsForSubscription(admin, subscriptionId)
  if (entitlements.length === 0) return

  let periodEndIso: string | null = null
  try {
    const sub = await getStripe().subscriptions.retrieve(subscriptionId)
    const periodEndSec = sub.items.data[0]?.current_period_end
    if (periodEndSec) periodEndIso = new Date(periodEndSec * 1000).toISOString()
  } catch (err) {
    console.error('Failed to retrieve subscription on renewal:', err)
    return
  }
  if (!periodEndIso) return

  for (const e of entitlements) {
    await admin
      .from('user_entitlements')
      .update({
        valid_until: periodEndIso,
        current_period_end: periodEndIso,
        canceled_at: null,
      })
      .eq('id', e.id)
  }
}

async function handlePassSubscriptionUpdate(
  admin: ReturnType<typeof getSupabaseAdmin>,
  sub: Stripe.Subscription,
  entitlements: LinkedEntitlement[],
) {
  const isActive = ['active', 'trialing'].includes(sub.status)
  const isTerminal = ['unpaid', 'incomplete_expired', 'canceled'].includes(sub.status)
  const periodEnd = sub.items.data[0]?.current_period_end
  const periodEndIso = periodEnd ? new Date(periodEnd * 1000).toISOString() : null

  for (const e of entitlements) {
    if (isActive) {
      await admin
        .from('user_entitlements')
        .update({
          canceled_at: null,
          auto_renew: !sub.cancel_at_period_end,
          ...(periodEndIso ? { current_period_end: periodEndIso, valid_until: periodEndIso } : {}),
        })
        .eq('id', e.id)
    } else if (isTerminal) {
      await admin
        .from('user_entitlements')
        .update({
          canceled_at: new Date().toISOString(),
          auto_renew: false,
        })
        .eq('id', e.id)
    }
  }
}

async function handlePassSubscriptionCancelled(
  admin: ReturnType<typeof getSupabaseAdmin>,
  entitlements: LinkedEntitlement[],
) {
  // Apply the API_CANCELLATION_GRACE_DAYS pattern: don't shrink valid_until below grace floor.
  const graceExpiry = new Date(
    Date.now() + API_CANCELLATION_GRACE_DAYS * 24 * 60 * 60 * 1000,
  ).toISOString()

  for (const e of entitlements) {
    const newValidUntil = e.valid_until > graceExpiry ? e.valid_until : graceExpiry
    await admin
      .from('user_entitlements')
      .update({
        canceled_at: new Date().toISOString(),
        auto_renew: false,
        valid_until: newValidUntil,
      })
      .eq('id', e.id)
  }
}

// ============================================================================
// Helpers
// ============================================================================

function getSubscriptionIdFromInvoice(invoice: Stripe.Invoice): string | null {
  const subscription = invoice.parent?.subscription_details?.subscription
  if (!subscription) return null
  return typeof subscription === 'string' ? subscription : subscription.id
}

function passDefaultValidUntil(passType: string): string {
  // Fallback when sku_id is missing on legacy webhooks. Uses entitlement_type to pick a sane SKU.
  const fallbackById: Record<string, PassSkuId> = {
    match_pass: 'match_pass',
    team_pass: 'team_pass',
    tournament_pass: 'tournament_pass',
    scout_pass: 'scout_pass_solo_annual',
    season_pass: 'season_pass_monthly',
  }
  const sku = PASS_SKUS[fallbackById[passType]] ?? PASS_SKUS.match_pass
  return new Date(Date.now() + getDurationMs(sku)).toISOString()
}

async function fulfillBoosterPurchase(
  admin: ReturnType<typeof getSupabaseAdmin>,
  userId: string,
  storeItemId: string,
  paymentIntentId: string,
) {
  const ctx = { op: 'fulfillBoosterPurchase', userId, storeItemId, paymentIntentId }

  // store_items SELECT — missing item is a config issue, not a fulfillment failure;
  // log but don't throw (Stripe retry won't help). PGRST error is real and should throw.
  const lookup = await admin
    .from('store_items')
    .select('id, name, metadata')
    .eq('id', storeItemId)
    .maybeSingle()
  if (lookup.error) {
    assertOk(lookup, { ...ctx, op: 'fulfillBoosterPurchase.lookup_item' })
  }
  const item = lookup.data
  if (!item) {
    console.error(`${CRITICAL_TAG} fulfillBoosterPurchase: store_item not found context=${JSON.stringify(ctx)}`)
    return
  }

  const durationHours = (item.metadata as Record<string, unknown>)?.duration_hours as number | undefined
  const expiresAt = durationHours
    ? new Date(Date.now() + durationHours * 60 * 60 * 1000).toISOString()
    : null

  const orderResult = await admin
    .from('store_orders')
    .insert({
      user_id: userId,
      item_id: storeItemId,
      point_cost: 0,
      stripe_payment_intent_id: paymentIntentId,
      status: 'completed',
      fulfilled_at: new Date().toISOString(),
    })
    .select('id')
    .single()
  assertOk(orderResult, { ...ctx, op: 'fulfillBoosterPurchase.insert_order' })
  const order = orderResult.data
  if (!order) {
    console.error(`${CRITICAL_TAG} fulfillBoosterPurchase.insert_order returned null row context=${JSON.stringify(ctx)}`)
    throw new Error('fulfillBoosterPurchase.insert_order: unexpected null row')
  }

  assertOk(
    await admin.from('user_inventory').insert({
      user_id: userId,
      item_id: storeItemId,
      order_id: order.id,
      status: 'active',
      expires_at: expiresAt,
    }),
    { ...ctx, op: 'fulfillBoosterPurchase.insert_inventory', orderId: order.id },
  )
}

interface LinkedApiKey {
  id: string
  user_id: string
  tier: string
  is_active: boolean
}

interface LinkedEntitlement {
  id: string
  user_id: string
  entitlement_type: string
  valid_until: string
  canceled_at: string | null
}

async function getApiKeysForSubscription(
  admin: ReturnType<typeof getSupabaseAdmin>,
  subscriptionId: string,
): Promise<LinkedApiKey[]> {
  const { data } = await admin
    .from('api_keys')
    .select('id, user_id, tier, is_active')
    .eq('stripe_subscription_id', subscriptionId)

  return (data ?? []) as LinkedApiKey[]
}

async function getEntitlementsForSubscription(
  admin: ReturnType<typeof getSupabaseAdmin>,
  subscriptionId: string,
): Promise<LinkedEntitlement[]> {
  const { data } = await admin
    .from('user_entitlements')
    .select('id, user_id, entitlement_type, valid_until, canceled_at')
    .eq('stripe_subscription_id', subscriptionId)

  return (data ?? []) as LinkedEntitlement[]
}

const TIER_RATE_LIMITS: Record<string, { perMin: number; perMonth: number }> = {
  basic: { perMin: 60, perMonth: 10_000 },
  advanced: { perMin: 120, perMonth: 100_000 },
  event: { perMin: 200, perMonth: 999_999_999 },
  whitelabel: { perMin: 300, perMonth: 999_999_999 },
}

async function handleApiSubscriptionUpdate(
  admin: ReturnType<typeof getSupabaseAdmin>,
  sub: Stripe.Subscription,
  linkedKeys: LinkedApiKey[],
) {
  const isActive = ['active', 'trialing'].includes(sub.status)
  const isPastDue = sub.status === 'past_due'
  const isTerminal = ['unpaid', 'incomplete_expired', 'canceled'].includes(sub.status)

  for (const key of linkedKeys) {
    if (isActive) {
      const limits = TIER_RATE_LIMITS[key.tier] ?? TIER_RATE_LIMITS.basic
      await admin
        .from('api_keys')
        .update({
          is_active: true,
          revoked_at: null,
          rate_limit_per_minute: limits.perMin,
          rate_limit_per_month: limits.perMonth,
        })
        .eq('id', key.id)
    } else if (isPastDue) {
      await admin
        .from('api_keys')
        .update({
          rate_limit_per_minute: 10,
          rate_limit_per_month: 100,
        })
        .eq('id', key.id)
    } else if (isTerminal) {
      await admin
        .from('api_keys')
        .update({
          is_active: false,
          revoked_at: new Date().toISOString(),
        })
        .eq('id', key.id)
    }
  }
}

async function handleApiSubscriptionCancelled(
  admin: ReturnType<typeof getSupabaseAdmin>,
  linkedKeys: LinkedApiKey[],
) {
  const graceExpiry = new Date(
    Date.now() + API_CANCELLATION_GRACE_DAYS * 24 * 60 * 60 * 1000
  ).toISOString()

  for (const key of linkedKeys) {
    if (!key.is_active) continue

    await admin
      .from('api_keys')
      .update({ expires_at: graceExpiry })
      .eq('id', key.id)
  }
}
