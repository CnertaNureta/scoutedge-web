# /scout — Landing Page Content

**Target URL:** `https://kickoracle.com/en/scout`
**Funnel:** Scout Pass (serious bettor / tipster / analyst)
**Voice:** Functional, data-first, dashboard. **NOT** editorial-magazine. No "★ KICK ORACLE · EST. 2024" framing. No "From the Editors." No "argue at the pub." This page reads like a Bloomberg terminal or a Statsbomb landing — direct, evidence-led, latency-aware. The bettor audience will *reject* the Tournament Pass voice as soft.
**SEO target keywords:** `world cup 2026 value bets`, `world cup 2026 +ev`, `model vs bookmaker odds`, `football edge engine`, `world cup 2026 expected value`, `betting signals world cup 2026`

Drop the markdown below into the CMS or MDX page. Heading hierarchy is correct. Schema goes in the JSON-LD block at the bottom.

---

```markdown
---
title: "Scout Pass — Live Edge Engine for World Cup 2026 | KickOracle"
description: "Model probability vs bookmaker odds, live. Telegram signal push, in-play tactical alerts, publicly tracked ROI ledger. Built for analysts, tipsters, and serious bettors."
canonical: https://kickoracle.com/en/scout
ogType: website
ogImage: /scout/og-roi-ledger.png
schema:
  - Product
  - FAQPage
robots: index, follow
---

# Scout Pass
## The live edge engine for World Cup 2026.

Model probability vs bookmaker odds, live. Telegram and webhook signal push. Publicly tracked ROI ledger. Built for analysts who run their own numbers — not promo-code affiliates.

[**Start Scout Pass — $39** →](/pricing#scout)  [See live ROI ledger →](/scout/roi)

---

## What it does

### 1 · Model edge, live against the market

Every fixture has a KickOracle probability and a bookmaker consensus. When they diverge by ≥3 percentage points, you see it. When the gap implies positive expected value at current best price, you get a signal.

Current divergence count, today: **12 fixtures with ≥3pp gap · 4 with ≥5pp gap · 1 with ≥8pp gap**

[Open today's edge feed →](/scout/edge)

### 2 · Signal push — Telegram, webhook, JSON

Every signal that crosses your filter threshold (gap size, fixture type, min book) hits your channel within 60 seconds of model recalculation. Webhook payload is structured JSON; Telegram is a formatted message with the model output, the line, the implied EV, and a deep link.

Configure once. Never refresh a page during a match again.

Sample webhook payload:

```json
{
  "fixture_id": "wc26-r32-fra-mar",
  "kickoff_utc": "2026-06-30T20:00:00Z",
  "market": "1X2",
  "selection": "morocco_win",
  "model_prob": 0.31,
  "consensus_prob": 0.22,
  "gap_pp": 9.0,
  "best_price": 4.20,
  "best_book": "pinnacle",
  "implied_ev_pct": 30.2,
  "signal_strength": "strong",
  "issued_at_utc": "2026-06-29T08:14:33Z",
  "expires_at_utc": "2026-06-30T19:45:00Z"
}
```

### 3 · Public ROI ledger

Every signal we have ever published is on the [public ledger](/scout/roi). Wins, losses, push, voided. You can audit our hit rate, our calibration (does our 60% actually win 60%?), our cumulative units, our Brier score by market.

We don't curate. We don't hide. If the model has a bad week, the ledger shows it.

Current cycle:
- **Signals issued:** [live count]
- **Hit rate (1X2):** [live %]
- **Calibration error (Brier):** [live]
- **Cumulative ROI:** [live %]
- **Sample size:** [live N]

[Open the full ledger →](/scout/roi)

### 4 · In-play tactical alerts

When live xG diverges sharply from pre-match expectation, the model recalibrates. Red cards, formation shifts, an injury subbed off the bench — these reshape the second half. You'll get a Telegram ping when the recalculated win-probability crosses a meaningful threshold.

In-play alert latency: **~30 seconds** from event detection to signal delivery.

### 5 · Bookmaker odds tracking

We pull from 14 books across the major markets. The "best price" shown in every signal is the actual best available price across that set, refreshed every 90 seconds during match windows. Use it to confirm the gap is still there before you stake.

Tracked: Pinnacle, Bet365, Bwin, William Hill, Sportingbet, Caesars, DraftKings, FanDuel, BetMGM, Unibet, Marathon, 1xBet, 188Bet, SBObet.

---

## Methodology — the spec

Same model that powers Tournament Pass. Different output. Five inputs:

| Weight | Input |
|---|---|
| 40% | FIFA Ranking (anchored to 30-year predictive baseline) |
| 30% | Chemistry Index (shared minutes + club partnerships + tactical continuity) |
| 15% | Morale Score (last 6 matches + opponent-adjusted form + sentiment) |
| 5% | Tactical Stability (coach tenure + formation continuity) |
| 5% | Familiarity (starting XI continuity + spine stability) |

Composite mapped to win probability via logistic function calibrated on 2022 World Cup and Euro 2024.

Recalculation cadence: **daily baseline + immediate on lineup announcement + in-play live recalibration**.

[Full Pro methodology spec — backtests, calibration, Brier breakdown by market →](/scout/methodology-pro)

---

## What you get

| | Free | Tournament Pass | **Scout Pass** | Team License |
|---|:-:|:-:|:-:|:-:|
| Match briefs (all 104) | One/day | ✓ | ✓ | ✓ |
| 48 team dossiers | Public | ✓ | ✓ | ✓ |
| Bracket simulator | ✓ | ✓ | ✓ | ✓ |
| Daily Briefing | ✓ | ✓ | ✓ | ✓ |
| Ad-free | — | ✓ | ✓ | ✓ |
| **Live model vs market gap** | — | — | **✓** | ✓ |
| **In-play tactical alerts** | — | — | **✓** | ✓ |
| **Telegram + webhook signal push** | — | — | **✓** | ✓ |
| **Bookmaker odds tracking (14 books)** | — | — | **✓** | ✓ |
| **Public ROI ledger access** | Read | Read | **Read + filter** | Read + filter |
| **JSON / CSV data export** | — | — | **✓** | ✓ |
| **API access** | — | — | Limited | Full |
| **Multi-seat (5)** | — | — | — | ✓ |
| **Invoice billing** | — | — | — | ✓ |
| Price | $0 | $39.99 | **$39 / seat** | $999 / 5 seats |

### Already have Tournament Pass?
**Upgrade with $20 credit applied** — pay only $19 to unlock the full Scout Pass for the remainder of the tournament.

[Upgrade now →](/pricing/upgrade)

---

## Free Telegram channel — see signals before you commit

We publish ~30% of signals to a free public Telegram channel. Spend a week reading it. If the gaps look like what you'd act on, the paid feed (the other 70%, the in-play alerts, and the historical ledger filter) is worth $39 over the tournament.

[Join the free channel →](https://t.me/kickoracle_scout_preview)

---

## Who this is for — and who it isn't

**Built for:**
- Tipsters who run public ROI accounts and need clean data input
- Fantasy / betting podcast hosts who need same-day analysis material
- Sports newsroom data desks (use Team License)
- Serious recreational bettors who track ROI like a P&L

**Not built for:**
- Casual bettors who place one bet per match for entertainment — Tournament Pass is the better product
- Anyone looking for "lock of the day" promotional content — we don't do that
- Buyers expecting profit guarantees — we are explicit: signals have negative weeks, and the ledger shows them

---

## Pricing detail

- **Scout Pass individual:** $39 — full Scout features, single seat, tournament window
- **Team License:** $999 — 5 seats, JSON/CSV export, full API, invoice billing, 30-day trial available
- **API plans:** see [/developers](/developers)
- **Refund policy:** 7-day money-back guarantee — if you haven't received a signal alert in those 7 days, full refund

[**Buy Scout Pass — $39** →](/checkout?sku=scout_pass)  [Book a Team License demo →](mailto:hello@kickoracle.com?subject=Team%20License%20demo)  [Download CSV sample →](/sample/kickoracle-scout-pass-sample.csv)

---

## FAQ

### How is Scout Pass different from Tournament Pass?
Same underlying model, different surface. Tournament Pass surfaces match briefs and tournament-fan content. Scout Pass surfaces the model-vs-market gap, signals to Telegram/webhook, and a publicly auditable ROI ledger. If you bet seriously or write tip content, Scout Pass is the workflow fit.

### Do you guarantee profitable signals?
No. We publish every signal — wins and losses — to the public ROI ledger. Our 30-day rolling ROI in international football has historically been positive but variable. Read the [ledger](/scout/roi) before you buy.

### What's the signal latency?
Pre-match signals: published as soon as the daily model recalculation completes, typically 06:00 UTC. Lineup-based recalibrations: within 5 minutes of the official lineup announcement. In-play recalibrations: ~30 seconds from event (red card, key injury, etc.) to signal delivery.

### Which bookmakers do you track?
14 major books: Pinnacle, Bet365, Bwin, William Hill, Sportingbet, Caesars, DraftKings, FanDuel, BetMGM, Unibet, Marathon, 1xBet, 188Bet, SBObet. We surface the best price across the set at signal-issue time.

### Can I export data?
Yes — Scout Pass includes JSON and CSV export of the full ledger plus your filter set. Team License includes API access with documented rate limits.

### Is there a free preview?
Yes — join the [free Telegram channel](https://t.me/kickoracle_scout_preview) for ~30% of signals. The paid feed includes the other 70%, in-play alerts, historical ledger filter, and API export.

### What about regulatory compliance?
KickOracle is an independent analytical platform. We do not accept bets, do not partner with sportsbooks for promo placements, and do not provide content tailored to any specific jurisdiction's gambling regulations. Users are responsible for verifying legality in their own jurisdiction.

### How do you handle voided / postponed fixtures?
Voided / cancelled signals are removed from the ROI ledger with a notation. Postponed fixtures stay open until played; the signal price remains the price at original issue time.

### Can I get an invoice for Team License?
Yes — Team License includes invoice billing with NET-30 terms. Email hello@kickoracle.com.

---

[**Start Scout Pass — $39** →](/pricing#scout)  [See live ROI ledger →](/scout/roi)  [Free Telegram preview →](https://t.me/kickoracle_scout_preview)
```

---

## JSON-LD schema to inject

### Product schema (for the page as a product offering)

```json
{
  "@context": "https://schema.org",
  "@type": "Product",
  "name": "KickOracle Scout Pass",
  "description": "Live edge engine for serious bettors and analysts — model probability vs bookmaker odds, Telegram and webhook signal push, in-play alerts, and a publicly tracked ROI ledger.",
  "brand": {
    "@type": "Brand",
    "name": "KickOracle"
  },
  "offers": [
    {
      "@type": "Offer",
      "name": "Scout Pass (individual)",
      "price": "39.00",
      "priceCurrency": "USD",
      "url": "https://kickoracle.com/en/scout",
      "availability": "https://schema.org/InStock"
    },
    {
      "@type": "Offer",
      "name": "Team License (5 seats)",
      "price": "999.00",
      "priceCurrency": "USD",
      "url": "https://kickoracle.com/en/pricing",
      "availability": "https://schema.org/InStock"
    }
  ]
}
```

### FAQPage schema
Generate from the 8 Q&As at the bottom of the page using the same pattern as `/methodology`.

---

## Production notes

- **Voice contrast check:** Tournament Pass uses "argue at the pub" / "Issue 15" / "M. Ribeiro byline." Scout Pass uses "12 fixtures with ≥3pp gap" / "30-second latency" / "Brier score." If you can't tell which page you're on from the first 100 words, the contrast is too soft and the bettor audience will bounce.
- **Live data:** Three bracketed `[live ...]` placeholders in the "Public ROI ledger" preview section must wire to actual ROI ledger numbers. These are the most important conversion elements on the page — they prove the public-ledger claim is real.
- **CSV sample:** the link `/sample/kickoracle-scout-pass-sample.csv` already exists on the production /pricing page (confirmed in audit). Reuse the same asset.
- **Telegram channel URL:** placeholder `https://t.me/kickoracle_scout_preview` — replace with real channel handle when created.
- **No emoji, no exclamation points, no editorial flourish.** This is a deliberate stylistic break from every other page on the site.
- **Robots:** `index, follow` — we want this page to rank for bettor-intent queries
- **Internal links:** /scout/roi (the ledger), /scout/methodology-pro (the deep spec), /pricing#scout (purchase), /pricing/upgrade (Tournament-to-Scout cross-sell), /developers (API), free Telegram preview

## Hreflang note
This page needs all 19 language variants per the hreflang implementation guide. **However**, prioritize native-quality translation for **English first, Spanish second, Portuguese third**. The other 16 languages can launch with auto-translation and a "human edit pending" flag — Scout Pass audience is overwhelmingly English-language, and the page only converts in the language buyers actually trade in.

## What this page does NOT include — by design
- Mention of Tournament Pass features (chemistry index narrative, host-city travel, sticker tracker, etc.) — these dilute the bettor signal
- "Read the match before it happens" tagline — wrong voice
- Magazine framing or editor bylines
- "Argue with us at the pub" — would actively damage credibility with serious bettors
- Bookmaker affiliate links — explicitly avoided to preserve "independent" framing; we list books we track, we don't sell them
