'use client'

import type { BillingChoice } from './pricingTypes'

interface PricingBillingToggleProps {
  billing: BillingChoice
  onChange: (next: BillingChoice) => void
  monthlyLabel: string
  annualLabel: string
  savingsLabel: string
}

/**
 * Global billing toggle (monthly / annual) shown above the pricing cards.
 *
 * Annual is the default visual anchor — the discount is the lede.
 * Tournament Pass card opts out (one-time SKU); the toggle still renders but
 * has no effect on that card.
 */
export default function PricingBillingToggle({
  billing,
  onChange,
  monthlyLabel,
  annualLabel,
  savingsLabel,
}: PricingBillingToggleProps) {
  return (
    <div
      data-testid="pricing-billing-toggle"
      role="radiogroup"
      aria-label={annualLabel}
      className="inline-flex items-center gap-1 rounded-full border border-white/[0.08] bg-white/[0.02] p-1"
    >
      <button
        type="button"
        role="radio"
        aria-checked={billing === 'monthly'}
        onClick={() => onChange('monthly')}
        data-testid="billing-toggle-monthly"
        className={`px-5 py-2 rounded-full font-label text-xs font-bold uppercase tracking-widest transition-colors ${
          billing === 'monthly'
            ? 'bg-white/[0.1] text-on-surface'
            : 'text-on-surface-variant hover:text-on-surface'
        }`}
      >
        {monthlyLabel}
      </button>
      <button
        type="button"
        role="radio"
        aria-checked={billing === 'annual'}
        onClick={() => onChange('annual')}
        data-testid="billing-toggle-annual"
        className={`px-5 py-2 rounded-full font-label text-xs font-bold uppercase tracking-widest transition-colors flex items-center gap-2 ${
          billing === 'annual'
            ? 'bg-primary/15 text-primary'
            : 'text-on-surface-variant hover:text-on-surface'
        }`}
      >
        {annualLabel}
        <span className="rounded-full bg-primary/20 text-primary px-2 py-0.5 text-[10px] tracking-wide">
          {savingsLabel}
        </span>
      </button>
    </div>
  )
}
