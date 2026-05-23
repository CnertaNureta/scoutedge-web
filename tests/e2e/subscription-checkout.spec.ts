/**
 * tests/e2e/subscription-checkout.spec.ts
 *
 * Verifies that clicking a 3-card layout CTA posts the modern `sku` payload
 * to /api/checkout (no fallback to legacy `passType`). The actual Stripe call
 * is intercepted — we only assert request shape.
 */
import { test, expect, type Page, type Route } from '@playwright/test'
import { setupMocks } from './_helpers/mock-routes'

const FAKE_USER_ID = '00000000-0000-0000-0000-0000000000aa'
const FAKE_ACCESS_TOKEN = 'fake-access-token'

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
          email: 'buyer@example.com',
          aud: 'authenticated',
          role: 'authenticated',
        },
      }
      try {
        window.localStorage.setItem('sb-test-auth-token', JSON.stringify(session))
      } catch {
        // ignore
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
        email: 'buyer@example.com',
        aud: 'authenticated',
        role: 'authenticated',
      },
    })
  })
}

test.describe('checkout — v2 SKU routing', () => {
  test('Season Pass annual CTA posts sku=season_pass_annual to /api/checkout', async ({ page }) => {
    await seedFakeSession(page)
    await mockSupabaseUser(page)
    await setupMocks(page)

    const captured: { body: { sku?: string; passType?: string } | null } = { body: null }

    await page.route('**/api/checkout', async (route) => {
      captured.body = route.request().postDataJSON() as { sku?: string; passType?: string }
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ url: 'https://stub.example/checkout', sessionId: 'cs_test_stub' }),
      })
    })

    await page.goto('/en/pricing?ladder=season')
    await page.waitForLoadState('networkidle')

    // Annual is default — click Season Pass card CTA
    await page.getByTestId('pricing-cta-season').click()

    expect(captured.body).not.toBeNull()
    expect(captured.body?.sku).toBe('season_pass_annual')
    expect(captured.body?.passType).toBeUndefined()
  })

  test('Scout Team monthly + 3 seats posts sku=scout_pass_studio_monthly', async ({ page }) => {
    await seedFakeSession(page)
    await mockSupabaseUser(page)
    await setupMocks(page)

    const captured: { body: { sku?: string } | null } = { body: null }
    await page.route('**/api/checkout', async (route) => {
      captured.body = route.request().postDataJSON() as { sku?: string }
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ url: 'https://stub.example/checkout', sessionId: 'cs_test_stub' }),
      })
    })

    await page.goto('/en/pricing?ladder=season')
    await page.waitForLoadState('networkidle')

    await page.getByTestId('billing-toggle-monthly').click()
    // 3 seats is the default; click anyway to assert the picker works.
    await page.getByTestId('pricing-seat-picker-3').click()
    await page.getByTestId('pricing-cta-scout-team').click()

    expect(captured.body?.sku).toBe('scout_pass_studio_monthly')
  })
})
