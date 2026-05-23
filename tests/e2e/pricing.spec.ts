/**
 * tests/e2e/pricing.spec.ts
 *
 * Validates the 3-card pricing layout (CRO refactor — replaces the legacy
 * 4-card retail grid + Pro panel that surfaced up to 9 SKUs).
 *
 * Pre-cutover ladder (default before 2026-07-26) renders:
 *   Card 1: Tournament Pass · $39.99 one-time
 *   Card 2: Scout Pass Solo · monthly/annual switchable (recommended)
 *   Card 3: Scout Pass for Teams · 3/10 seat picker (default Annual = $849)
 *
 * Above the cards: global monthly/annual billing toggle + Match Pass chip.
 * Below the cards: #compare anchor + enterprise CTA.
 */
import { test, expect } from '@playwright/test';
import { setupMocks, collectConsoleErrors } from './_helpers/mock-routes';

const BREAKPOINTS = [
  { width: 375, height: 812, label: 'mobile' },
  { width: 1024, height: 768, label: 'tablet' },
  { width: 1440, height: 900, label: 'desktop' },
];

test.describe('/pricing — 3-card layout', () => {
  test('page loads with no console errors', async ({ page }) => {
    await setupMocks(page);
    const errors = collectConsoleErrors(page);

    const response = await page.goto('/en/pricing');
    expect(response?.status(), '/en/pricing returned non-2xx').toBeLessThan(400);

    await page.waitForLoadState('networkidle');
    const real = errors.filter((e) => !e.includes('ResizeObserver'));
    expect(real, '/en/pricing 有 console error').toEqual([]);

    await expect(page.locator('main, [role="main"], h1').first()).toBeVisible();
  });

  test('renders exactly three main pricing cards (pre-cutover)', async ({ page }) => {
    await setupMocks(page);
    await page.goto('/en/pricing?ladder=tournament');
    await page.waitForLoadState('networkidle');

    await expect(page.getByTestId('pricing-card-tournament')).toBeVisible();
    await expect(page.getByTestId('pricing-card-scout-solo')).toBeVisible();
    await expect(page.getByTestId('pricing-card-scout-team')).toBeVisible();
    // Season card should NOT render pre-cutover
    await expect(page.getByTestId('pricing-card-season')).toHaveCount(0);
  });

  test('global billing toggle and match-pass chip are present above cards', async ({ page }) => {
    await setupMocks(page);
    await page.goto('/en/pricing?ladder=tournament');
    await page.waitForLoadState('networkidle');

    await expect(page.getByTestId('pricing-billing-toggle')).toBeVisible();
    await expect(page.getByTestId('billing-toggle-monthly')).toBeVisible();
    await expect(page.getByTestId('billing-toggle-annual')).toBeVisible();
    await expect(page.getByTestId('pricing-chip-match-pass')).toBeVisible();
  });

  test('comparison anchor and enterprise CTA render below the cards', async ({ page }) => {
    await setupMocks(page);
    await page.goto('/en/pricing?ladder=tournament');
    await page.waitForLoadState('networkidle');

    await expect(page.locator('#compare')).toBeVisible();
    const enterprise = page.getByTestId('pricing-enterprise-cta');
    await expect(enterprise).toBeVisible();
    // next-intl Link prefixes the active locale (e.g. /en/contact?...).
    await expect(enterprise).toHaveAttribute('href', /\/contact\?topic=scout-enterprise$/);
  });

  test('Scout Pass Solo card lists the live edge / signal / odds-ROI promises', async ({ page }) => {
    await setupMocks(page);
    await page.goto('/en/pricing?ladder=tournament');
    await page.waitForLoadState('networkidle');

    const scoutCard = page.getByTestId('pricing-card-scout-solo');
    await expect(scoutCard.getByText(/Live edge engine/i)).toBeVisible();
    await expect(scoutCard.getByText(/In-play tactical edge alerts/i)).toBeVisible();
    await expect(scoutCard.getByText(/Telegram.*webhook signal push/i)).toBeVisible();
    await expect(scoutCard.getByText(/Bookmaker odds tracking.*ROI/i)).toBeVisible();
    await expect(scoutCard.getByText('Scout-grade match reports', { exact: false })).toBeVisible();
    await expect(scoutCard.getByText('Data export (CSV/PDF)', { exact: false })).toBeVisible();
  });

  for (const bp of BREAKPOINTS) {
    test(`renders cleanly at ${bp.label} (${bp.width}x${bp.height})`, async ({ page }) => {
      await setupMocks(page);
      await page.setViewportSize({ width: bp.width, height: bp.height });
      await page.goto('/en/pricing?ladder=tournament');
      await page.waitForLoadState('networkidle');

      // Tournament Pass hero price + Scout Solo annual default ($349)
      // + Scout Team annual default ($849, 3 seats × Studio annual).
      const main = page.locator('main');
      await expect(main.getByText('$39.99').first()).toBeVisible();
      await expect(main.getByText('$349').first()).toBeVisible();
      await expect(main.getByText('$849').first()).toBeVisible();

      await page.screenshot({
        path: `test-results/pricing-${bp.label}.png`,
        fullPage: true,
      });
    });
  }
});
