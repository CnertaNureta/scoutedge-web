/**
 * tests/e2e/pricing-ladder.spec.ts
 *
 * Verifies the v2 (Season) pricing ladder rendering, billing toggle,
 * and seat picker behavior. Uses `?ladder=season` URL override so
 * the test works before the 2026-07-26 cutover date.
 */
import { test, expect } from '@playwright/test'
import { setupMocks, collectConsoleErrors } from './_helpers/mock-routes'

test.describe('/pricing — v2 Season ladder', () => {
  test('renders Season Pass + Scout Pass tiers with billing toggle visible', async ({ page }) => {
    await setupMocks(page)
    const errors = collectConsoleErrors(page)

    await page.goto('/en/pricing?ladder=season')
    await page.waitForLoadState('networkidle')

    const real = errors.filter(e => !e.includes('ResizeObserver'))
    expect(real, 'console errors on /pricing?ladder=season').toEqual([])

    await expect(page.getByText('Season Pass', { exact: false }).first()).toBeVisible()
    await expect(page.getByTestId('billing-toggle-monthly')).toBeVisible()
    await expect(page.getByTestId('billing-toggle-annual')).toBeVisible()
    await expect(page.getByTestId('seat-picker-solo')).toBeVisible()
    await expect(page.getByTestId('seat-picker-studio')).toBeVisible()
    await expect(page.getByTestId('seat-picker-syndicate')).toBeVisible()
  })

  test('billing toggle switches Season Pass price between monthly and annual', async ({ page }) => {
    await setupMocks(page)
    await page.goto('/en/pricing?ladder=season')
    await page.waitForLoadState('networkidle')

    // Annual is default in the component
    await expect(page.getByText('$149', { exact: false })).toBeVisible()

    await page.getByTestId('billing-toggle-monthly').click()
    await expect(page.getByText('$17.99', { exact: false })).toBeVisible()

    await page.getByTestId('billing-toggle-annual').click()
    await expect(page.getByText('$149', { exact: false })).toBeVisible()
  })

  test('seat picker switches Scout Pass tier label', async ({ page }) => {
    await setupMocks(page)
    await page.goto('/en/pricing?ladder=season')
    await page.waitForLoadState('networkidle')

    // Default: Solo
    await expect(page.getByText('Scout Pass Solo', { exact: false })).toBeVisible()

    await page.getByTestId('seat-picker-studio').click()
    await expect(page.getByText('Scout Pass Studio', { exact: false })).toBeVisible()

    await page.getByTestId('seat-picker-syndicate').click()
    await expect(page.getByText('Scout Pass Syndicate', { exact: false })).toBeVisible()
  })

  test('tournament-mode override still renders legacy ladder', async ({ page }) => {
    await setupMocks(page)
    await page.goto('/en/pricing?ladder=tournament')
    await page.waitForLoadState('networkidle')

    // Legacy ladder has Tournament Pass card visible; v2 toggles are NOT present
    await expect(page.getByText('Tournament Pass', { exact: false }).first()).toBeVisible()
    await expect(page.getByTestId('billing-toggle-annual')).toHaveCount(0)
  })
})
