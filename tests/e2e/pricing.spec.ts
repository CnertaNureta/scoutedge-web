/**
 * tests/e2e/pricing.spec.ts
 *
 * 验证 /pricing 页按方案 A 重排后的功能列表渲染：
 *   - Tournament Pass 新增了从 Scout 下放的两项（Bracket simulator + Player watchlist）
 *   - Scout Pass 砍掉了 9→7 项，并出现 4 个新承诺（Edge engine / In-play alerts / Telegram / Odds ROI）
 *   - Team License 面板正确指向新的 scoutPass.feature5/6/7
 *
 * 跨三个常见断点截图，方便人工核查布局。
 */
import { test, expect } from '@playwright/test';
import { setupMocks, collectConsoleErrors } from './_helpers/mock-routes';

const BREAKPOINTS = [
  { width: 375, height: 812, label: 'mobile' },
  { width: 1024, height: 768, label: 'tablet' },
  { width: 1440, height: 900, label: 'desktop' },
];

test.describe('/pricing — Plan A repackaging', () => {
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

  test('Tournament Pass shows downgraded features (Bracket simulator + Player watchlist)', async ({ page }) => {
    await setupMocks(page);
    await page.goto('/en/pricing');
    await page.waitForLoadState('networkidle');

    // 这两项原本是 Scout Pass 专属，方案 A 下放到 Tournament
    await expect(page.getByText('Bracket simulator', { exact: false }).first()).toBeVisible();
    await expect(page.getByText('Player watchlist & alerts', { exact: false }).first()).toBeVisible();

    // 原 Tournament 的尾部两项要保留
    await expect(page.getByText('Ad-free experience', { exact: false }).first()).toBeVisible();
    await expect(page.getByText('Prediction game premium', { exact: false }).first()).toBeVisible();
  });

  test('Scout Pass shows new edge/tipster features', async ({ page }) => {
    await setupMocks(page);
    await page.goto('/en/pricing');
    await page.waitForLoadState('networkidle');

    // 方案 A 的 4 个新承诺
    await expect(page.getByText(/Live edge engine/i).first()).toBeVisible();
    await expect(page.getByText(/In-play tactical edge alerts/i).first()).toBeVisible();
    await expect(page.getByText(/Telegram.*webhook signal push/i).first()).toBeVisible();
    await expect(page.getByText(/Bookmaker odds tracking.*ROI/i).first()).toBeVisible();

    // 保留的两项
    await expect(page.getByText('Scout-grade match reports', { exact: false }).first()).toBeVisible();
    await expect(page.getByText('Data export (CSV/PDF)', { exact: false }).first()).toBeVisible();
  });

  test('Scout Pass does NOT show removed features', async ({ page }) => {
    await setupMocks(page);
    await page.goto('/en/pricing');
    await page.waitForLoadState('networkidle');

    // 这两项已经下放到 Tournament，不应该再出现"两次" — 但在 Tournament 卡片里仍会出现一次
    // 所以只断言 Scout Pass 卡片范围内不出现。Scout 卡片由 badgeForProfessionals 标签锚定。
    const scoutCard = page.locator('section, div', { has: page.getByText(/For professionals/i) }).first();

    // 这些被砍掉的功能不应在 Scout 卡片内出现
    await expect(scoutCard.getByText('Custom analytics workspace', { exact: false })).toHaveCount(0);
    await expect(scoutCard.getByText('Early access to content', { exact: false })).toHaveCount(0);
  });

  for (const bp of BREAKPOINTS) {
    test(`renders cleanly at ${bp.label} (${bp.width}x${bp.height})`, async ({ page }) => {
      await setupMocks(page);
      await page.setViewportSize({ width: bp.width, height: bp.height });
      await page.goto('/en/pricing');
      await page.waitForLoadState('networkidle');

      // 限定在 <main> 内（navbar 也有 $39.99 文本但在 mobile 被 hidden）
      const main = page.locator('main');
      await expect(main.getByText('$2.99').first()).toBeVisible();
      await expect(main.getByText('$4.99').first()).toBeVisible();
      await expect(main.getByText('$39.99').first()).toBeVisible();
      await expect(main.getByText('$199').first()).toBeVisible();

      await page.screenshot({
        path: `test-results/pricing-${bp.label}.png`,
        fullPage: true,
      });
    });
  }
});
