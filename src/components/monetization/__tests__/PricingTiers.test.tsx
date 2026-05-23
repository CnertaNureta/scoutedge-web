import { describe, expect, it, vi, beforeEach } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { NextIntlClientProvider } from 'next-intl'
import enMessages from '../../../../messages/en.json'
import PricingTiers from '../PricingTiers'
import { PRICING_V2_ACTIVATION } from '@/lib/pricing-config'

// ── Hoisted mocks ──────────────────────────────────────────────────────────
// These are referenced by the auto-mocked module factories below, so they
// have to be created with `vi.hoisted`.
const authMock = vi.hoisted(() => ({
  user: null as unknown,
  session: null as { access_token: string } | null,
}))
const entitlementsMock = vi.hoisted(() => ({
  tier: 'free' as 'free' | 'tournament_pass' | 'season_pass' | 'scout_pass',
}))

vi.mock('@/contexts/AuthContext', () => ({
  useAuth: () => authMock,
}))

vi.mock('@/hooks/useEntitlements', () => ({
  useEntitlements: () => entitlementsMock,
}))

function renderTiers() {
  return render(
    <NextIntlClientProvider locale="en" messages={enMessages}>
      <PricingTiers />
    </NextIntlClientProvider>,
  )
}

// Force the pre-cutover (tournament) ladder by stubbing Date.now() to a value
// before PRICING_V2_ACTIVATION. We do this in `beforeEach` so individual tests
// can override.
const BEFORE_CUTOVER = new Date(PRICING_V2_ACTIVATION.getTime() - 24 * 60 * 60 * 1000)
const AFTER_CUTOVER = new Date(PRICING_V2_ACTIVATION.getTime() + 24 * 60 * 60 * 1000)

describe('<PricingTiers />', () => {
  beforeEach(() => {
    authMock.user = null
    authMock.session = null
    entitlementsMock.tier = 'free'
    vi.useFakeTimers()
    vi.setSystemTime(BEFORE_CUTOVER)
  })

  describe('pre-cutover (tournament ladder)', () => {
    it('renders exactly three main pricing cards', () => {
      renderTiers()
      expect(screen.getByTestId('pricing-card-tournament')).toBeInTheDocument()
      expect(screen.getByTestId('pricing-card-scout-solo')).toBeInTheDocument()
      expect(screen.getByTestId('pricing-card-scout-team')).toBeInTheDocument()
      // Season card NOT present pre-cutover
      expect(screen.queryByTestId('pricing-card-season')).not.toBeInTheDocument()
    })

    it('renders the global billing toggle and the match-pass chip', () => {
      renderTiers()
      expect(screen.getByTestId('pricing-billing-toggle')).toBeInTheDocument()
      expect(screen.getByTestId('billing-toggle-monthly')).toBeInTheDocument()
      expect(screen.getByTestId('billing-toggle-annual')).toBeInTheDocument()
      expect(screen.getByTestId('pricing-chip-match-pass')).toBeInTheDocument()
    })

    it('defaults the billing toggle to Annual', () => {
      renderTiers()
      const annual = screen.getByTestId('billing-toggle-annual')
      expect(annual).toHaveAttribute('aria-checked', 'true')
    })

    it('renders the comparison anchor and enterprise CTA', () => {
      renderTiers()
      const compareSection = document.getElementById('compare')
      expect(compareSection).not.toBeNull()
      // Next-intl's <Link> prefixes the active locale, so href ends in
      // `/contact?topic=scout-enterprise` (typically `/en/contact?...`).
      const enterpriseHref = screen
        .getByTestId('pricing-enterprise-cta')
        .getAttribute('href') ?? ''
      expect(enterpriseHref).toContain('/contact?topic=scout-enterprise')
    })
  })

  describe('post-cutover (season ladder)', () => {
    beforeEach(() => {
      vi.setSystemTime(AFTER_CUTOVER)
    })

    it('swaps card 1 from Tournament to Season Pass', () => {
      renderTiers()
      expect(screen.getByTestId('pricing-card-season')).toBeInTheDocument()
      expect(screen.queryByTestId('pricing-card-tournament')).not.toBeInTheDocument()
      // Solo + Team still render
      expect(screen.getByTestId('pricing-card-scout-solo')).toBeInTheDocument()
      expect(screen.getByTestId('pricing-card-scout-team')).toBeInTheDocument()
    })
  })

  describe('Scout Team seat picker', () => {
    it('renders both seat options and defaults to 3 seats ($849/year)', () => {
      renderTiers()
      const teamCard = screen.getByTestId('pricing-card-scout-team')
      expect(within(teamCard).getByTestId('pricing-seat-picker')).toBeInTheDocument()
      expect(within(teamCard).getByTestId('pricing-seat-picker-3')).toHaveAttribute(
        'aria-checked',
        'true',
      )
      expect(within(teamCard).getByTestId('pricing-seat-picker-10')).toHaveAttribute(
        'aria-checked',
        'false',
      )
      // Annual default => scout_pass_studio_annual = $849
      expect(within(teamCard).getByText('$849')).toBeInTheDocument()
    })

    it('switches to scout_pass_syndicate_annual ($2390) when 10 seats clicked', async () => {
      vi.useRealTimers() // userEvent needs real timers
      vi.setSystemTime(BEFORE_CUTOVER)
      const user = userEvent.setup()
      renderTiers()

      const teamCard = screen.getByTestId('pricing-card-scout-team')
      await user.click(within(teamCard).getByTestId('pricing-seat-picker-10'))

      // After switching: syndicate annual = 239000 cents = $2390
      expect(within(teamCard).getByText('$2390')).toBeInTheDocument()
    })

    it('billing toggle flips the Scout Team SKU from annual to monthly', async () => {
      vi.useRealTimers()
      vi.setSystemTime(BEFORE_CUTOVER)
      const user = userEvent.setup()
      renderTiers()

      // Default 3 seats × annual = $849
      const teamCardA = screen.getByTestId('pricing-card-scout-team')
      expect(within(teamCardA).getByText('$849')).toBeInTheDocument()

      await user.click(screen.getByTestId('billing-toggle-monthly'))

      // 3 seats × monthly = $99
      const teamCardB = screen.getByTestId('pricing-card-scout-team')
      expect(within(teamCardB).getByText('$99')).toBeInTheDocument()
    })
  })

  describe('per-seat math', () => {
    it('renders $33/seat for 3 seats monthly ($99 / 3)', async () => {
      vi.useRealTimers()
      vi.setSystemTime(BEFORE_CUTOVER)
      const user = userEvent.setup()
      renderTiers()
      await user.click(screen.getByTestId('billing-toggle-monthly'))

      const teamCard = screen.getByTestId('pricing-card-scout-team')
      expect(within(teamCard).getByText(/\$33\/seat/)).toBeInTheDocument()
    })
  })
})
