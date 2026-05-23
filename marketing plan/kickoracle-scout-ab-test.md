# KickOracle — Scout Pass /scout A/B Test
## (Pro funnel — companion to the Tournament Pass test in `kickoracle-wc-pass-copy-ab-test.md`)

**Page:** `/scout` (Scout Pass landing — see `kickoracle-scout-landing-page.md`)
**Audience:** serious bettors, tipsters, fantasy podcast hosts, betting newsroom analysts
**Goal metric:** Scout Pass purchases ($39 individual) and Team License demo requests ($999)
**Test duration:** **Day 8 (May 28) → Day 38 (June 28) — 30+ days**, with extension into knockout phase if needed. Do NOT compress to the Tournament Pass 14-day window — Scout audience has a longer evaluation cycle.
**Allocation:** 33 / 33 / 33 random; cookie-sticky for 90 days
**Critical rule:** This test runs in parallel with the Tournament Pass test on `/pricing` but **on a different surface** (`/scout`). Do not co-mingle.

The three variants test fundamentally different *acquisition hooks* for the pro audience — the entry point that gets them past the homepage's fan-companion framing onto a page that proves the product is for them.

| Variant | Hook | Belief tested |
|---|---|---|
| **A — Edge Engine** | Functional capability | "Pros buy on capability — show them what the product does." |
| **B — ROI Ledger** | Proof / track record | "Pros buy on evidence — show them the receipts before the spec." |
| **C — Signal Push** | Workflow fit | "Pros buy on workflow — show them how it fits their day." |

---

## Variant A — "Edge Engine"

**Hero headline (h1):**
> Scout Pass.
> The live edge engine for World Cup 2026.

**Subhead:**
> Model probability vs bookmaker odds, live. Telegram and webhook signal push. Publicly tracked ROI ledger. Built for analysts who run their own numbers.

**Eyebrow tag (above headline):**
LIVE · 14 BOOKS · 60-SECOND LATENCY

**Above-fold proof block (replaces a hero image — show the actual product surface):**

| Live now · Top 5 edges across remaining WC 2026 fixtures | Model | Mkt | Gap |
|---|---:|---:|---:|
| Morocco win vs France · R32 · Jun 30 | 31% | 22% | +9.0pp |
| Japan over 2.5 vs Netherlands · Jun 26 | 58% | 49% | +9.0pp |
| Australia/USA draw · Jun 18 | 32% | 25% | +7.0pp |
| Egypt clean sheet · Jun 19 | 28% | 22% | +6.0pp |
| Norway win vs France · Jun 22 | 41% | 36% | +5.0pp |

*Live data. Refresh every 90 seconds during match windows.*

**CTA stack (primary first):**
- `Start Scout Pass — $39 →`
- `See live ROI ledger →` (secondary, low-emphasis)
- `Free Telegram preview →` (tertiary, very low-emphasis)

**Footer micro-copy:**
*We publish every signal. Win or lose. The ledger doesn't lie.*

---

## Variant B — "ROI Ledger"

**Hero headline (h1):**
> +12.4% ROI.
> 891 signals settled.
> Every one of them is public.

**Subhead:**
> KickOracle Scout Pass is the only AI football product that publishes every signal it has ever issued — wins, losses, voids, and corrections — in a real-time public ledger. Read it before you buy.

**Eyebrow tag:**
SAMPLE: 891 · BRIER 0.207 · CALIBRATION ERROR 0.024

**Above-fold proof block — the cumulative-profit chart (placeholder until live):**

```
     +30u  ┐
           │           ╱─╱─╲
           │       ╱─╱─    ╲─╲
     +15u  ┤   ╱─╱─            ╲─╱╲
           │ ╱─                    ╲─╲╱─╲╱──
       0u  ┼─                              ╲─╱─
           │
     -10u  ┤
           └──────────────────────────────────
            JAN          MAR          MAY  ← live as of today
```

*Cumulative profit, 1-unit flat stake, since launch. Live and read from /scout/roi.*

**CTA stack:**
- `See the full ledger →` (primary — this is the asset)
- `Start Scout Pass — $39 →` (secondary)
- `Free Telegram preview →` (tertiary)

**Footer micro-copy:**
*Three-pp gap or it's not a signal. Variance happens. The ledger shows the math.*

---

## Variant C — "Signal Push"

**Hero headline (h1):**
> Stop refreshing dashboards.
> Get the edge on Telegram.

**Subhead:**
> When the model crosses your gap threshold, Telegram pings. Webhook fires. Within 60 seconds. Pre-match, in-play, and on every lineup announcement. Built for the workflow you already have.

**Eyebrow tag:**
TELEGRAM + WEBHOOK + JSON · 60-SECOND SLA

**Above-fold proof block — sample Telegram notification mockup (image or styled div):**

```
┌─ KICKORACLE SCOUT · 12:14 UTC ───────────────┐
│                                              │
│  🎯  STRONG SIGNAL · WC26 R32                 │
│      France vs Morocco · Jun 30              │
│                                              │
│  Selection:  Morocco win                     │
│  Model:      31%                             │
│  Market:     22%  (Pinnacle 4.20)            │
│  Gap:        +9.0pp                          │
│  Implied EV: +30.2%                          │
│                                              │
│  Issued: 2026-06-29 08:14 UTC                │
│  Expires: 2026-06-30 19:45 UTC               │
│                                              │
│  [ Open fixture brief → kickoracle.com/...]  │
└──────────────────────────────────────────────┘
```

**CTA stack:**
- `Start Scout Pass — $39 →` (primary)
- `Join the free Telegram preview →` (secondary — and this one converts surprisingly well; emphasize)
- `See live ROI ledger →` (tertiary)

**Footer micro-copy:**
*One config. Tournament-long delivery. Configure once, never refresh.*

---

## A/B test plan

### Pre-launch checklist (Day 7)

- [ ] Each variant served by server-side flag on `/scout`; no client-side flicker
- [ ] Same canonical URL across all three; no parameter URLs indexed
- [ ] Events tracked per variant:
  - `scout_view` (page load, variant served)
  - `scout_cta_primary_click`
  - `scout_cta_secondary_click`
  - `scout_cta_tertiary_click`
  - `scout_telegram_preview_click` (high-value secondary action)
  - `scout_roi_ledger_click`
  - `scout_checkout_start`
  - `scout_checkout_complete`
  - `scout_team_license_demo_request`
- [ ] Cohort tagging: variant assignment persisted in user analytics so we can attribute purchases that happen 7+ days later
- [ ] Variant lock duration: 90 days (much longer than Tournament's 60)
- [ ] All three variants ship with the same below-fold content — only hero + proof block + CTA stack differ

### Sample-size and decision rules

Scout Pass audience is materially smaller than Tournament Pass, and conversion has a longer lag. Adjust expectations accordingly.

- **Estimated /scout traffic during the 30-day test window:** ~1,500–4,000 sessions
- **Baseline conversion assumption:** 1.0% direct (much lower than Tournament's 1.5%); additional 1–3% convert later via Telegram → paid → ledger path
- **Minimum detectable lift:** 50% (wider tolerance because of smaller sample)
- **Required per-variant traffic:** ~600 sessions for usable signal; ~1,200 for high confidence
- **Primary winner metric:** *not* `scout_checkout_complete` alone — it's too sparse. The winning variant is the one that maximizes the **composite conversion score**:

  ```
  composite = 1.0 × checkout_complete
            + 0.20 × telegram_preview_click   (intermediate lead value)
            + 0.30 × roi_ledger_click          (intermediate trust signal)
            + 5.0 × team_license_demo_request  (high-LTV event)
  ```

  This weighted scoring accounts for the long-tail conversion path that's unique to the pro audience.

- **Stop rule:** declare a winner when one variant has ≥90% probability of being best (Bayesian) on the composite score AND has ≥600 sessions
- **Hard stop:** Day 38 (June 28, R32 kickoff) — declare winner from the data available; do not run the test through knockouts

### What "winning" tells you (the real ROI of this test)

- **A (Edge Engine) wins:** the pro audience buys on visible capability. Surface the live edge table on the homepage of /scout and across paid ad creative. Build out the "live edge dashboard" into a standalone surface (`/scout/edge`) as a paid feature anchor.
- **B (ROI Ledger) wins:** the pro audience buys on proof. Make /scout/roi the primary acquisition surface — every paid ad, every podcast pitch, every X thread points to the ledger before the pricing page. Consider publishing a weekly "ledger highlights" newsletter.
- **C (Signal Push) wins:** the pro audience buys on workflow fit. Telegram is the lead magnet, not a feature — invest in the free preview channel as the top acquisition funnel. Build webhook integrations with popular tracking tools (e.g., direct integrations with `Sportsbet.io` betting tracker apps).

### Counter-metrics

- **Variant A** spike on `scout_cta_primary_click` but flat on `scout_checkout_complete` → the live edge table is interesting but doesn't close
- **Variant B** spike on `scout_roi_ledger_click` but flat on `scout_checkout_complete` → the ledger draws traffic but proof alone isn't enough; copy needs more workflow framing
- **Variant C** spike on `scout_telegram_preview_click` but flat on paid → preview gating is wrong; people are using the free channel and not converting

### Don't measure

- Page-level time on site (pros bounce quickly to read elsewhere — Telegram, X, the ledger directly — and come back; session-level engagement is misleading)
- Mobile vs desktop split (pros are heavy desktop users at trading desks; mobile is for monitoring)
- First-touch attribution alone (use multi-touch: variant assignment persists; if user converts after 5 visits, the original variant gets attribution credit)

### After a winner is declared

Within 48 hours of declaring a winner, propagate the voice + hook to:
- All paid search ad copy targeting Scout keywords
- Founder X betting-thread cadence (the recurring "sharp pick" content)
- Newsletter cross-sell footers (subtle, on the Tournament Daily Briefing's footer module)
- The Tournament-to-Scout upgrade modal copy (`/pricing/upgrade`)
- Podcast pitch templates
- LinkedIn outbound for Team License

---

## Why the Scout test design differs from the Tournament test

The Tournament test optimizes copy on a high-traffic, fast-decision page over 14 days. The Scout test optimizes acquisition on a low-traffic, slow-decision page over 30+ days. The structural differences:

| Dimension | Tournament Pass test | Scout Pass test |
|---|---|---|
| Page | /pricing (Tournament module) | /scout (dedicated landing) |
| Daily traffic | High (PSEO + bracket funnel pipe) | Low (cold + paid + earned) |
| Conversion baseline | 1.5% | 1.0% direct, ~3% composite |
| Decision lag | < 1 week | 7–14 days typical |
| Win metric | `checkout_complete` alone | Composite weighted score |
| Hard stop | Day 21 (kickoff) | Day 38 (R32 starts) |
| Lock duration | 60 days | 90 days |
| Sample size threshold | 1,500 per variant | 600 per variant |
| Min detectable lift | 30% | 50% (smaller sample tolerance) |

A test that's optimized for the wrong audience structure will declare false winners. The Tournament tests have to ship fast to keep up with the kickoff clock; the Scout test runs longer and is OK declaring after more uncertainty.

---

## Voice consistency checklist (apply to winning variant before propagation)

- [ ] No magazine framing ("★ Issue 15", "From the Editors", "M. Ribeiro byline")
- [ ] No "argue at the pub" / "Probability you can argue with" — wrong voice for this audience
- [ ] Numbers everywhere: latency, gap size, sample size, hit rate, Brier
- [ ] Functional, dashboard-style typography — sentence case, no decorative caps
- [ ] No emoji except the single 🎯 in the Variant C Telegram mockup (and that's representative of an actual Telegram message, not editorial)
- [ ] "Bet" appears multiple times — explicitly *not* avoided here (vs Tournament Pass copy where it never appears)
- [ ] "ROI", "EV", "edge", "gap", "calibration", "Brier" all used in their standard betting/analytics meaning — do not soften
- [ ] Reference to "the ledger" appears at least 3 times — it's the credibility anchor across all variants
- [ ] No bookmaker affiliate links — we list books we track, we don't sell them. This preserves the "independent" framing that converts this audience.

---

## A note on running both A/B tests simultaneously

You will be running:
- Tournament Pass test on `/pricing` (3 variants, 14 days, fan audience)
- Scout Pass test on `/scout` (3 variants, 30+ days, pro audience)

These overlap in time but **not** in users — different surfaces, mostly different traffic sources. Cross-contamination risk:
- A bracket player who happens to visit /scout
- A serious bettor who lands on /pricing first
- A user who buys Tournament Pass and then upgrades to Scout Pass

For the user who buys Tournament then upgrades to Scout, the analytics attribution should credit the Scout variant they saw, not the Tournament variant. Make sure the analytics tagging differentiates the two surfaces explicitly (`surface: 'pricing'` vs `surface: 'scout'`).

If you accidentally show the same user different Scout variants (because they hit /scout on two different sessions), the first variant wins — cookie-sticky for 90 days as noted in the pre-launch checklist.
