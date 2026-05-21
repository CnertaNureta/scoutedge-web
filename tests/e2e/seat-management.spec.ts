/**
 * tests/e2e/seat-management.spec.ts
 *
 * Coverage for Scout Pass seat invite/accept flow.
 *
 *   1. Owner with Studio plan: opens /scout-pass/seats → sees "0 of 3 used".
 *   2. Owner invites a teammate → seat appears in the list (invited state).
 *   3. Owner blocked when max_seats reached → invite button disabled / errors.
 *   4. Owner revokes a pending invite → row leaves the active list.
 *   5. Accept-seat page: invalid invite param renders error state.
 *
 * Auth is faked the same way as scout-pass-dashboard.spec.ts: localStorage session +
 * /auth/v1/user stub. All /api/seats* and /api/entitlements traffic is mocked.
 */
import { test, expect, type Page, type Route } from '@playwright/test'
import { setupMocks } from './_helpers/mock-routes'

const FAKE_USER_ID = '00000000-0000-0000-0000-0000000000aa'
const FAKE_ACCESS_TOKEN = 'fake-access-token'
const FUTURE = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString()
const ENTITLEMENT_ID = 'studio-ent-1'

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
          email: 'owner@example.com',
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
        email: 'owner@example.com',
        aud: 'authenticated',
        role: 'authenticated',
      },
    })
  })
}

async function mockScoutPassStudioEntitlement(page: Page) {
  await page.route('**/api/entitlements**', async (route: Route) => {
    return route.fulfill({
      json: {
        entitlements: [
          {
            id: ENTITLEMENT_ID,
            entitlement_type: 'scout_pass',
            scope: null,
            valid_from: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
            valid_until: FUTURE,
            max_seats: 3,
          },
        ],
      },
    })
  })
}

interface SeatFixture {
  id: string
  invited_email: string | null
  assigned_user_id: string | null
  status: 'invited' | 'active' | 'revoked'
  created_at: string
  activated_at: string | null
}

function mockSeats(page: Page, state: { seats: SeatFixture[] }) {
  page.route('**/api/seats', async (route: Route) => {
    const used = state.seats.filter((s) => s.status !== 'revoked').length
    return route.fulfill({
      json: {
        owned: [
          {
            entitlement_id: ENTITLEMENT_ID,
            entitlement_type: 'scout_pass',
            max_seats: 3,
            used,
            remaining: 3 - used,
            seats: state.seats.map((s) => ({ entitlement_id: ENTITLEMENT_ID, ...s })),
          },
        ],
        assigned: [],
      },
    })
  })

  page.route('**/api/seats/invite', async (route: Route) => {
    const request = route.request()
    if (request.method() !== 'POST') return route.continue()
    const body = (request.postDataJSON() ?? {}) as { email?: string }
    const used = state.seats.filter((s) => s.status !== 'revoked').length
    if (used >= 3) {
      return route.fulfill({
        status: 409,
        json: { error: 'All seats are already assigned' },
      })
    }
    const seat: SeatFixture = {
      id: `seat-${state.seats.length + 1}`,
      invited_email: body.email ?? null,
      assigned_user_id: null,
      status: 'invited',
      created_at: new Date().toISOString(),
      activated_at: null,
    }
    state.seats.push(seat)
    return route.fulfill({
      json: { seat: { entitlement_id: ENTITLEMENT_ID, ...seat }, acceptUrl: `https://x.test/accept-seat?invite=${seat.id}` },
    })
  })

  page.route('**/api/seats/*/revoke', async (route: Route) => {
    const url = new URL(route.request().url())
    const match = url.pathname.match(/\/api\/seats\/([^/]+)\/revoke/)
    const id = match?.[1]
    const found = state.seats.find((s) => s.id === id)
    if (found) found.status = 'revoked'
    return route.fulfill({ json: { ok: true } })
  })
}

test.describe('Scout Pass seat management', () => {
  test.beforeEach(async ({ page }) => {
    await setupMocks(page)
    await seedFakeSession(page)
    await mockSupabaseUser(page)
    await mockScoutPassStudioEntitlement(page)
  })

  test('owner sees empty seat list and 0 of 3 used', async ({ page }) => {
    const state = { seats: [] as SeatFixture[] }
    mockSeats(page, state)

    await page.goto('/en/scout-pass/seats')
    await expect(page.getByTestId('seat-management-page')).toBeVisible()
    await expect(page.getByTestId(`seat-count-${ENTITLEMENT_ID}`)).toContainText('0 of 3')
  })

  test('owner can invite a teammate and see them in the list', async ({ page }) => {
    const state = { seats: [] as SeatFixture[] }
    mockSeats(page, state)

    await page.goto('/en/scout-pass/seats')
    await page
      .getByTestId(`seat-invite-form-${ENTITLEMENT_ID}`)
      .getByLabel(/teammate email/i)
      .fill('teammate@example.com')
    await page.getByTestId(`seat-invite-submit-${ENTITLEMENT_ID}`).click()

    await expect(page.getByText('teammate@example.com')).toBeVisible()
    await expect(page.getByTestId(`seat-count-${ENTITLEMENT_ID}`)).toContainText('1 of 3')
  })

  test('owner is blocked from inviting beyond max_seats', async ({ page }) => {
    const state = {
      seats: [
        { id: 'seat-1', invited_email: 'a@x.com', assigned_user_id: null, status: 'invited', created_at: 'x', activated_at: null },
        { id: 'seat-2', invited_email: 'b@x.com', assigned_user_id: null, status: 'invited', created_at: 'x', activated_at: null },
        { id: 'seat-3', invited_email: 'c@x.com', assigned_user_id: null, status: 'invited', created_at: 'x', activated_at: null },
      ] as SeatFixture[],
    }
    mockSeats(page, state)

    await page.goto('/en/scout-pass/seats')
    await expect(page.getByTestId(`seat-count-${ENTITLEMENT_ID}`)).toContainText('3 of 3')
    await expect(page.getByTestId(`seat-invite-submit-${ENTITLEMENT_ID}`)).toBeDisabled()
  })

  test('owner can revoke a pending invite', async ({ page }) => {
    const state = {
      seats: [
        { id: 'seat-x', invited_email: 'revoke-me@example.com', assigned_user_id: null, status: 'invited', created_at: 'x', activated_at: null },
      ] as SeatFixture[],
    }
    mockSeats(page, state)

    await page.goto('/en/scout-pass/seats')
    await expect(page.getByText('revoke-me@example.com')).toBeVisible()
    await page.getByTestId('seat-revoke-seat-x').click()
    await expect(page.getByText('revoke-me@example.com')).not.toBeVisible({ timeout: 5000 })
  })

  test('accept-seat page shows error for invalid invite id', async ({ page }) => {
    await page.route('**/api/seats/*/accept', async (route: Route) => {
      return route.fulfill({ status: 404, json: { ok: false, error: 'invite_not_found' } })
    })
    await page.goto('/en/accept-seat?invite=not-a-uuid')
    await expect(page.getByTestId('accept-seat-error')).toBeVisible()
  })
})
