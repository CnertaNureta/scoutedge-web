/**
 * Pricing redesign screenshot capture script
 *
 * Captures full-page screenshots of the 3-card pricing layout in both
 * pre-cutover (tournament) and post-cutover (season) modes, in both
 * English and Simplified Chinese.
 *
 * Usage:
 *   BASE_URL=http://localhost:3001 node scripts/take-pricing-screenshots.mjs
 *
 * Outputs 4 PNGs to artifacts/pricing-redesign/:
 *   pricing-tournament-en.png
 *   pricing-season-en.png
 *   pricing-tournament-zh.png
 *   pricing-season-zh.png
 */

import { chromium } from 'playwright'
import { mkdir } from 'node:fs/promises'

const BASE = process.env.BASE_URL ?? 'http://localhost:3000'
const OUT = 'artifacts/pricing-redesign'

await mkdir(OUT, { recursive: true })

const shots = [
  { name: 'pricing-tournament-en', path: '/en/pricing?ladder=tournament' },
  { name: 'pricing-season-en',     path: '/en/pricing?ladder=season' },
  { name: 'pricing-tournament-zh', path: '/zh/pricing?ladder=tournament' },
  { name: 'pricing-season-zh',     path: '/zh/pricing?ladder=season' },
]

const browser = await chromium.launch()
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } })
const page = await ctx.newPage()

// Collect console errors per page
const consoleErrors = []
page.on('console', (msg) => {
  if (msg.type() === 'error') {
    consoleErrors.push({ name: 'unknown', text: msg.text() })
  }
})

const results = []

for (const s of shots) {
  const pageErrors = []
  const handler = (msg) => {
    if (msg.type() === 'error') {
      pageErrors.push(msg.text())
    }
  }
  page.on('console', handler)

  try {
    await page.goto(`${BASE}${s.path}`, { waitUntil: 'networkidle' })

    // Wait for the comparison table — this is the deepest lazy-rendered element
    await page.waitForSelector('[data-testid="pricing-compare-table"]', { timeout: 20000 })

    // Give hydration a moment to settle after the table appears
    await page.waitForLoadState('networkidle')

    await page.screenshot({ path: `${OUT}/${s.name}.png`, fullPage: true })
    console.log(`captured ${s.name}`)
    results.push({ name: s.name, status: 'ok', consoleErrors: pageErrors })
  } catch (err) {
    console.error(`FAILED ${s.name}: ${err.message}`)
    results.push({ name: s.name, status: 'error', error: err.message, consoleErrors: pageErrors })
  } finally {
    page.off('console', handler)
  }
}

await browser.close()

console.log('\n--- Screenshot results ---')
for (const r of results) {
  const status = r.status === 'ok' ? 'PASS' : 'FAIL'
  console.log(`[${status}] ${r.name}`)
  if (r.error) console.log(`       error: ${r.error}`)
  if (r.consoleErrors.length > 0) {
    console.log(`       console errors (${r.consoleErrors.length}):`)
    r.consoleErrors.forEach((e) => console.log(`         - ${e}`))
  }
}
