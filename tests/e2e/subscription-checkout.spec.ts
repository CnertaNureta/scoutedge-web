/**
 * tests/e2e/subscription-checkout.spec.ts
 *
 * Verifies that clicking a v2 SKU on the pricing page posts the new `sku`
 * payload to /api/checkout (no fallback to legacy `passType`). The actual
 * Stripe call is intercepted — we only assert request shape.
 */
import { test, expect } from '@playwright/test'
import { setupMocks } from './_helpers/mock-routes'

const FAKE_USER_ID = '00000000-0000-0000-0000-0000000000aa'
const FAKE_ACCESS_TOKEN = 'fake-access-token'

test.describe('checkout — v2 SKU routing', () => {
  test('Season Pass Annual click posts sku=season_pass_annual to /api/checkout', async ({ page }) => {
    await setupMocks(page)
    await fakeAuth(page)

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

    // Annual is default — click Season Pass annual checkout button
    await page.getByTestId('checkout-season_pass_annual').click()

    expect(captured.body).not.toBeNull()
    expect(captured.body?.sku).toBe('season_pass_annual')
    expect(captured.body?.passType).toBeUndefined()
  })

  test('Scout Pass Studio Monthly click posts sku=scout_pass_studio_monthly', async ({ page }) => {
    await setupMocks(page)
    await fakeAuth(page)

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
    await page.getByTestId('seat-picker-studio').click()
    await page.getByTestId('checkout-scout_pass_studio_monthly').click()

    expect(captured.body?.sku).toBe('scout_pass_studio_monthly')
  })
})

async function fakeAuth(page: import('@playwright/test').Page) {
  // Seed Supabase auth storage so the AuthContext treats us as signed in.
  await page.addInitScript(({ userId, token }) => {
    const payload = {
      access_token: token,
      refresh_token: 'fake-refresh',
      expires_at: Math.floor(Date.now() / 1000) + 3600,
      expires_in: 3600,
      token_type: 'bearer',
      user: { id: userId, email: 'qa@example.com' },
    }
    window.localStorage.setItem('sb-fake-auth-token', JSON.stringify({ currentSession: payload }))
  }, { userId: FAKE_USER_ID, token: FAKE_ACCESS_TOKEN })
}
