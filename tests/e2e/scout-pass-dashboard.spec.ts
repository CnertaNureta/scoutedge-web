/**
 * tests/e2e/scout-pass-dashboard.spec.ts
 *
 * Coverage for the gated Scout Pass dashboard at /[locale]/scout-pass.
 *
 *   1. Unauthenticated → redirect to /auth/login
 *   2. Authenticated WITHOUT scout_pass entitlement → upsell view
 *   3. Authenticated WITH scout_pass entitlement → full dashboard
 *   4. Tab switch routes between Signals / ROI / Alert Settings
 *
 * Auth is faked by seeding the Supabase JS storage key in localStorage
 * before the page boots, plus stubbing /auth/v1/user. /api/entitlements
 * and /api/scout/* are mocked at the network layer.
 */
import { test, expect, type Page, type Route } from '@playwright/test'
import { setupMocks } from './_helpers/mock-routes'

const FAKE_USER_ID = '00000000-0000-0000-0000-0000000000aa'
const FAKE_ACCESS_TOKEN = 'fake-access-token'
const FUTURE = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString()
const PAST_DISPATCH = new Date(Date.now() - 60 * 60 * 1000).toISOString()

const MOCK_SCOUT_SIGNALS = [
  {
    id: 'log-1',
    channel: 'telegram',
    captured_odds: 1.95,
    outcome_correct: true,
    settled_at: PAST_DISPATCH,
    created_at: PAST_DISPATCH,
    signal: {
      id: 'sig-1',
      match_id: '11111111-1111-1111-1111-111111111111',
      signal_type: 'pre_match_edge',
      market: 'h2h',
      outcome: 'home',
      model_prob: 0.62,
      bookmaker_prob: 0.53,
      edge_pct: 0.09,
      best_odds: 1.95,
      best_bookmaker: 'pinnacle',
      severity: 'high',
      dispatched_at: PAST_DISPATCH,
      created_at: PAST_DISPATCH,
    },
  },
  {
    id: 'log-2',
    channel: 'webhook',
    captured_odds: 2.6,
    outcome_correct: false,
    settled_at: PAST_DISPATCH,
    created_at: PAST_DISPATCH,
    signal: {
      id: 'sig-2',
      match_id: '22222222-2222-2222-2222-222222222222',
      signal_type: 'pre_match_edge',
      market: 'h2h',
      outcome: 'away',
      model_prob: 0.4,
      bookmaker_prob: 0.32,
      edge_pct: 0.08,
      best_odds: 2.6,
      best_bookmaker: 'bet365',
      severity: 'critical',
      dispatched_at: PAST_DISPATCH,
      created_at: PAST_DISPATCH,
    },
  },
]

const MOCK_ROI = {
  hit_rate: 0.6,
  avg_edge_pct: 0.085,
  hypothetical_roi: 0.12,
  total_signals: 12,
  settled_signals: 10,
}

async function seedFakeSession(page: Page) {
  await page.addInitScript(
    ({ token, userId }) => {
      const session = {
        access_token: token,
        refresh_token: 'fake-refresh-token',
        token_type: 'bearer',
        expires_in: 3600,
        expires_at: Math.floor(Date.now() / 1000) + 3600,
        user: {
          id: userId,
          email: 'scout-pass-tester@example.com',
          aud: 'authenticated',
          role: 'authenticated',
        },
      }
      // Supabase JS v2 storage key format: sb-<project-ref>-auth-token
      // test.supabase.co → ref is "test"
      try {
        window.localStorage.setItem(
          'sb-test-auth-token',
          JSON.stringify(session),
        )
      } catch {
        // ignore — fallback storage will skip auth
      }
    },
    { token: FAKE_ACCESS_TOKEN, userId: FAKE_USER_ID },
  )
}

async function mockSupabaseUser(page: Page) {
  await page.route('**/auth/v1/user**', async (route: Route) => {
    return route.fulfill({
      json: {
        id: FAKE_USER_ID,
        email: 'scout-pass-tester@example.com',
        aud: 'authenticated',
        role: 'authenticated',
      },
    })
  })
}

async function mockEntitlements(
  page: Page,
  entitlements: Array<{ entitlement_type: string }>,
) {
  await page.route('**/api/entitlements**', async (route: Route) => {
    return route.fulfill({
      json: {
        entitlements: entitlements.map((e, i) => ({
          id: `ent-${i}`,
          entitlement_type: e.entitlement_type,
          scope: null,
          valid_from: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
          valid_until: FUTURE,
        })),
      },
    })
  })
}

async function mockScoutEndpoints(page: Page) {
  await page.route('**/api/scout/signals**', async (route: Route) => {
    return route.fulfill({
      json: {
        status: 'ok',
        data: MOCK_SCOUT_SIGNALS,
        meta: { total: MOCK_SCOUT_SIGNALS.length, page: 1, limit: 50 },
      },
    })
  })

  await page.route('**/api/scout/roi**', async (route: Route) => {
    return route.fulfill({
      json: { status: 'ok', data: MOCK_ROI },
    })
  })

  await page.route('**/api/scout/webhooks**', async (route: Route) => {
    return route.fulfill({
      json: { status: 'ok', data: [] },
    })
  })
}

test.describe('/scout-pass — Scout Pass dashboard', () => {
  test('unauthenticated → redirect to /auth/login?next=/scout-pass', async ({
    page,
  }) => {
    await setupMocks(page)

    await page.goto('/en/scout-pass')
    // Auth gate runs client-side once auth resolves to null.
    await page.waitForURL(/\/auth\/login/, { timeout: 10_000 })
    expect(page.url()).toMatch(/next=%2Fscout-pass|next=\/scout-pass/)
  })

  test('authenticated without scout_pass entitlement → upsell view', async ({
    page,
  }) => {
    await setupMocks(page)
    await seedFakeSession(page)
    await mockSupabaseUser(page)
    await mockEntitlements(page, [{ entitlement_type: 'match_pass' }])
    await mockScoutEndpoints(page)

    const res = await page.goto('/en/scout-pass')
    expect(res?.status() ?? 0).toBeLessThan(400)

    const upsell = page.getByTestId('scout-pass-upsell')
    await expect(upsell).toBeVisible({ timeout: 10_000 })

    const cta = page.getByTestId('scout-pass-upsell-cta')
    await expect(cta).toBeVisible()
    await expect(cta).toHaveAttribute('href', /\/pricing/)
  })

  test('authenticated with scout_pass entitlement → tabs + signals render', async ({
    page,
  }) => {
    await setupMocks(page)
    await seedFakeSession(page)
    await mockSupabaseUser(page)
    await mockEntitlements(page, [{ entitlement_type: 'scout_pass' }])
    await mockScoutEndpoints(page)

    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto('/en/scout-pass')

    await expect(page.getByTestId('scout-pass-tab-signals')).toBeVisible({
      timeout: 10_000,
    })
    await expect(page.getByTestId('scout-pass-tab-roi')).toBeVisible()
    await expect(page.getByTestId('scout-pass-tab-settings')).toBeVisible()

    // Default tab is "signals" — list should render the 2 mock rows.
    await expect(page.getByTestId('scout-pass-signals-list')).toBeVisible({
      timeout: 10_000,
    })

    await page.screenshot({
      path: 'test-results/scout-pass-dashboard-desktop.png',
      fullPage: true,
    })
  })

  test('clicking ROI tab swaps the panel to ROI content', async ({ page }) => {
    await setupMocks(page)
    await seedFakeSession(page)
    await mockSupabaseUser(page)
    await mockEntitlements(page, [{ entitlement_type: 'scout_pass' }])
    await mockScoutEndpoints(page)

    await page.goto('/en/scout-pass')

    await expect(page.getByTestId('scout-pass-tab-roi')).toBeVisible({
      timeout: 10_000,
    })
    await page.getByTestId('scout-pass-tab-roi').click()

    const roi = page.getByTestId('scout-pass-roi-content')
    await expect(roi).toBeVisible({ timeout: 10_000 })
    await expect(page.getByTestId('scout-pass-roi-hypothetical')).toBeVisible()
    await expect(page.getByTestId('scout-pass-roi-hit-rate')).toBeVisible()
  })
})
