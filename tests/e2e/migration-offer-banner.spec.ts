/**
 * tests/e2e/migration-offer-banner.spec.ts
 *
 * Coverage for the MigrationOfferBanner client widget mounted via
 * ClientRuntimeWidgets:
 *
 *   1. Hidden when /api/migration-offers/active returns { offer: null }
 *   2. Visible with promo code when API returns an active offer
 *   3. Copy button copies the code to the clipboard
 *   4. Dismiss persists across page reloads via localStorage
 *
 * The banner mounts behind useIdleMount(), so each test waits on the
 * banner testid (or absence of it) with a generous timeout.
 */
import { test, expect, type Page, type Route } from '@playwright/test'
import { setupMocks } from './_helpers/mock-routes'

const FAKE_USER_ID = '00000000-0000-0000-0000-0000000000bb'
const FAKE_ACCESS_TOKEN = 'fake-access-token-mig'
const FUTURE_14D = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString()
const PROMO_CODE = 'SEASONPASS30'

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
          email: 'migration-offer-tester@example.com',
          aud: 'authenticated',
          role: 'authenticated',
        },
      }
      try {
        window.localStorage.setItem(
          'sb-test-auth-token',
          JSON.stringify(session),
        )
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
        email: 'migration-offer-tester@example.com',
        aud: 'authenticated',
        role: 'authenticated',
      },
    })
  })
}

async function mockActiveOffer(
  page: Page,
  offer:
    | null
    | {
        code: string
        expiresAt: string
        percentOff: number
        couponId: string
      },
) {
  await page.route('**/api/migration-offers/active**', async (route: Route) => {
    return route.fulfill({ json: { offer } })
  })
}

test.describe('MigrationOfferBanner', () => {
  test('hidden when API returns offer: null', async ({ page }) => {
    await setupMocks(page)
    await seedFakeSession(page)
    await mockSupabaseUser(page)
    await mockActiveOffer(page, null)

    await page.goto('/en/pricing')
    // Give the idle-mount + fetch ~3s, then assert absence.
    await page.waitForTimeout(3500)
    await expect(page.getByTestId('migration-offer-banner')).toHaveCount(0)
  })

  test('visible with promo code when API returns an active offer', async ({
    page,
  }) => {
    await setupMocks(page)
    await seedFakeSession(page)
    await mockSupabaseUser(page)
    await mockActiveOffer(page, {
      code: PROMO_CODE,
      expiresAt: FUTURE_14D,
      percentOff: 30,
      couponId: 'coupon_season_30',
    })

    await page.goto('/en/pricing')

    const banner = page.getByTestId('migration-offer-banner')
    await expect(banner).toBeVisible({ timeout: 10_000 })

    const code = page.getByTestId('migration-offer-code')
    await expect(code).toHaveText(PROMO_CODE)
    await expect(page.getByTestId('migration-offer-cta')).toBeVisible()
  })

  test('copy button writes the code to clipboard', async ({
    page,
    context,
  }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write'])

    await setupMocks(page)
    await seedFakeSession(page)
    await mockSupabaseUser(page)
    await mockActiveOffer(page, {
      code: PROMO_CODE,
      expiresAt: FUTURE_14D,
      percentOff: 30,
      couponId: 'coupon_season_30',
    })

    await page.goto('/en/pricing')

    await expect(page.getByTestId('migration-offer-banner')).toBeVisible({
      timeout: 10_000,
    })

    await page.getByTestId('migration-offer-copy').click()

    const clip = await page.evaluate(() => navigator.clipboard.readText())
    expect(clip).toBe(PROMO_CODE)
  })

  test('dismiss persists across reloads via localStorage', async ({ page }) => {
    await setupMocks(page)
    await seedFakeSession(page)
    await mockSupabaseUser(page)
    await mockActiveOffer(page, {
      code: PROMO_CODE,
      expiresAt: FUTURE_14D,
      percentOff: 30,
      couponId: 'coupon_season_30',
    })

    await page.goto('/en/pricing')

    const banner = page.getByTestId('migration-offer-banner')
    await expect(banner).toBeVisible({ timeout: 10_000 })

    await page.getByTestId('migration-offer-dismiss').click()
    await expect(banner).toHaveCount(0)

    // Reload — banner must stay dismissed even though API still returns offer.
    await page.reload()
    await page.waitForTimeout(3500)
    await expect(page.getByTestId('migration-offer-banner')).toHaveCount(0)
  })
})
