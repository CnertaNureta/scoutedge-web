/**
 * tests/e2e/pricing-ladder.spec.ts
 *
 * Validates the date-gated 3-card pricing ladder.
 *
 * Pre-cutover (`?ladder=tournament`): Tournament Pass + Scout Solo + Scout Team
 * Post-cutover (`?ladder=season`):    Season Pass + Scout Solo + Scout Team
 *
 * Above the cards in both modes: monthly/annual billing toggle.
 * Inside the Scout Team card in both modes: 3 / 10 seat picker.
 */
import { test, expect, type Page } from '@playwright/test'
import { setupMocks, collectConsoleErrors } from './_helpers/mock-routes'

const FAKE_USER_ID = '00000000-0000-0000-0000-0000000000aa'
const FAKE_ACCESS_TOKEN = 'fake-access-token'

test.describe('/pricing — Season ladder (post-cutover)', () => {
  test('renders Season + Scout Solo + Scout Team cards with billing toggle', async ({ page }) => {
    await setupMocks(page)
    const errors = collectConsoleErrors(page)

    await page.goto('/en/pricing?ladder=season')
    await page.waitForLoadState('networkidle')

    const real = errors.filter(e => !e.includes('ResizeObserver'))
    expect(real, 'console errors on /pricing?ladder=season').toEqual([])

    await expect(page.getByTestId('pricing-card-season')).toBeVisible()
    await expect(page.getByTestId('pricing-card-scout-solo')).toBeVisible()
    await expect(page.getByTestId('pricing-card-scout-team')).toBeVisible()
    await expect(page.getByTestId('pricing-card-tournament')).toHaveCount(0)

    await expect(page.getByTestId('billing-toggle-monthly')).toBeVisible()
    await expect(page.getByTestId('billing-toggle-annual')).toBeVisible()
    await expect(page.getByTestId('pricing-seat-picker-3')).toBeVisible()
    await expect(page.getByTestId('pricing-seat-picker-10')).toBeVisible()
  })

  test('billing toggle switches Season Pass price between monthly and annual', async ({ page }) => {
    await setupMocks(page)
    await page.goto('/en/pricing?ladder=season')
    await page.waitForLoadState('networkidle')

    const card = page.getByTestId('pricing-card-season')

    // Annual is default
    await expect(card.getByText('$149')).toBeVisible()

    await page.getByTestId('billing-toggle-monthly').click()
    await expect(card.getByText('$17.99')).toBeVisible()

    await page.getByTestId('billing-toggle-annual').click()
    await expect(card.getByText('$149')).toBeVisible()
  })

  test('seat picker swaps Scout Team SKU (3 → Studio, 10 → Syndicate)', async ({ page }) => {
    await setupMocks(page)
    await page.goto('/en/pricing?ladder=season')
    await page.waitForLoadState('networkidle')

    const teamCard = page.getByTestId('pricing-card-scout-team')

    // Default: 3 seats (Studio) → annual $849
    await expect(teamCard.getByText('Scout Pass Studio', { exact: false })).toBeVisible()
    await expect(teamCard.getByText('$849')).toBeVisible()

    await page.getByTestId('pricing-seat-picker-10').click()
    await expect(teamCard.getByText('Scout Pass Syndicate', { exact: false })).toBeVisible()
    await expect(teamCard.getByText('$2390')).toBeVisible()

    await page.getByTestId('pricing-seat-picker-3').click()
    await expect(teamCard.getByText('Scout Pass Studio', { exact: false })).toBeVisible()
  })
})

test('authenticated match-pass chip routes to /matches', async ({ page }) => {
  await setupMocks(page)
  await seedFakeSession(page)
  await mockSupabaseUser(page)

  let checkoutCalled = false
  await page.route('**/api/checkout', async (route) => {
    checkoutCalled = true
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({ url: 'https://stub.example/checkout', sessionId: 'cs_test_stub' }),
    })
  })

  await page.goto('/en/pricing?ladder=season')
  await page.waitForLoadState('networkidle')

  await Promise.all([
    page.waitForURL(/\/matches/),
    page.getByTestId('pricing-chip-match-pass').click(),
  ])

  expect(checkoutCalled).toBe(false)
})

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
  await page.route('**/auth/v1/user**', async (route) => {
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

test.describe('/pricing — Tournament ladder (pre-cutover)', () => {
  test('renders Tournament + Scout Solo + Scout Team; billing toggle still present', async ({ page }) => {
    await setupMocks(page)
    await page.goto('/en/pricing?ladder=tournament')
    await page.waitForLoadState('networkidle')

    await expect(page.getByTestId('pricing-card-tournament')).toBeVisible()
    await expect(page.getByTestId('pricing-card-scout-solo')).toBeVisible()
    await expect(page.getByTestId('pricing-card-scout-team')).toBeVisible()
    await expect(page.getByTestId('pricing-card-season')).toHaveCount(0)

    // Per spec, the global billing toggle ALWAYS renders — it affects Scout
    // subscription cards but not the Tournament one-time card.
    await expect(page.getByTestId('billing-toggle-monthly')).toBeVisible()
    await expect(page.getByTestId('billing-toggle-annual')).toBeVisible()
  })
})
