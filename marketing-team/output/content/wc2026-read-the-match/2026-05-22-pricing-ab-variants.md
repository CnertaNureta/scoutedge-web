---
title: /pricing A/B Copy — 3 Variants (E1 / P0-07)
campaign: Read the Match · World Cup 2026
phase: 5a — pre-tournament sprint
test_window: Day 8 → Day 21 (2026-05-29 → 2026-06-10, freeze at kickoff 2026-06-11)
allocation: 33 / 33 / 33 — cookie-sticky 60 days
headline_metric: wc_pass_checkout_completed
products_in_scope: Tournament Pass ($39.99 one-time), Premium ($9.99/mo)
out_of_scope: Scout Pass (separate funnel — `/scout`)
status: ready for engineering wiring + founder review
---

# /pricing A/B Copy — 3 Variants (E1 / P0-07)

Three shippable copy systems for the Tournament Pass module on `/pricing`. Each is end-to-end:
hero, comparison, trust line, FAQ, footer microcopy. All anchored on the live prices
($39.99 one-shot Tournament Pass · $9.99/mo Premium). Founder decisions are flagged inline.

## Summary table

| Variant | Lead with | Proof anchor | Hypothesis | Primary risk |
|---|---|---|---|---|
| **A — Editorial** | "Issue 15" magazine framing; the desk as the protagonist | 187 editions · 42,000 readers · 4.8 ★ | Buyers want to own a curated thing, not subscribe to a service | Prestige reads as opaque — math-first buyers bounce |
| **B — Proof** | The model's hit rate and the specific outputs (chemistry, value picks, calibration) | M1 hit rate (founder fills the number) + "all 48 teams, 10,000 sims" | The model itself is the conversion lever — show it, don't dress it | Hit rate is the strongest claim AND the weakest if M1 isn't live yet — see flag |
| **C — Bracket-first** | The bracket builder + the "your bracket vs. the Oracle" share mechanic | 19 locales, 48 federations, leaderboard rank vs. ~50,000 brackets | The competitive bracket-pool buyer converts on the social mechanic, not the model | Underweights the data-curious / high-engagement fan segment |

> If forced to ship one: **B (Proof)** — it makes the model the protagonist, which is the moat,
> and the FAQ defenses are the cleanest. See the 200-word note at the bottom.

---

## Variant A — "Editorial"

**Hypothesis** — Buyers want to own a curated thing, not subscribe to a service. Magazine-issue
prestige beats utility framing for the high-engagement-fan ICP.

**Success metric** — `wc_pass_checkout_completed` segmented by `variant=editorial`.

**Tracking notes**
- UTM: `?utm_source=pricing&utm_medium=ab&utm_campaign=wc2026-pricing&utm_content=editorial`
- Cookie: `ko_pricing_variant=A` — 60-day sticky, set server-side at first paint
- Events: `pricing_view`, `pricing_cta_click`, `pricing_secondary_click` (Premium toggle),
  `checkout_start`, `wc_pass_checkout_completed`, `premium_checkout_completed`
- Variant-served event fires once per session at first paint to power the Mixpanel/PostHog cohort

### Hero / above-the-fold

**Eyebrow**
> ★ KICK ORACLE · WORLD CUP 2026 INTELLIGENCE · ISSUE 15 · EST. 2024

**Headline (H1)**
> The World Cup Pass.
> Issue 15.

**Subhead**
> 38 days of editor-grade match briefs, model probability, and 48-team intelligence. One pass
> through the whole tournament. No subscription.

**Primary CTA**
> `Take the Pass — $39.99 →`

**Secondary line under CTA**
> Or stay through the club season — Premium $9.99/mo →

### Feature comparison block

Six rows. Sentence case. Premium framed as the "after the tournament" continuation, not a
competitor to the Pass.

| | Free | **Tournament Pass — $39.99 one-time** | Premium — $9.99/mo |
|---|---|---|---|
| Daily Briefing | Yes, with ads | Ad-free through 25 July | Ad-free, all year |
| 48 team dossiers | Read | Read · chemistry & morale layers unlocked | Read · chemistry & morale layers unlocked |
| Match briefs | 12 featured fixtures | All 104 fixtures | Whatever the desk is covering |
| AI predictions | Daily-featured slice | Full model output, every fixture | Full model output, every fixture |
| Bracket simulator + leaderboard | Build, share | + market-intelligence overlay | + market-intelligence overlay |
| Host-city travel guide | Read | Read, no paywall | Read, no paywall |
| Covers | Through 25 July 2026 | Through 25 July 2026 | Rolling — Club season, Copa 2027, WC 2030 list |

### Trust line

> Issue 15 of a desk that has shipped 187 editions to 42,000 readers — 4.8 ★ on Beehiiv. In 19
> languages, across all 48 federations. Independent, not FIFA-affiliated.

### FAQ (3 questions)

**Why $39.99 for a Pass when The Athletic is $7.99/mo?**
The Athletic has writers. We have writers and a model. The $39.99 covers the entire 38-day
tournament — every fixture, every dossier, every Daily Briefing, ad-free. That's about $1.05 a
day. A monthly subscription would charge you twice across the window for the same window.

**What if I already have a betting account?**
Different surface. The Pass is editorial — match briefs, dossiers, the model's view, the
bracket. We don't take wagers and we don't push promo codes. If you read bookmaker odds, the
model's win-probability column is built to be argued against them.

**Can I get a refund?**
7-day money-back guarantee (matches the current `/pricing` claim — confirm before launch if
changing). Full refund within 7 days of purchase; the Tournament Pass is otherwise
non-refundable once kickoff lands.

### Footer microcopy

> 7-day money-back guarantee. Independent and not affiliated with FIFA or any federation. One
> decision, then you can just watch football.
>
> — *Issued from a desk that fell in love with the game.*

---

## Variant B — "Proof"

**Hypothesis** — Buyers convert on the model itself, not on the dressing around it. Showing the
hit rate, the calibration line, and the specific outputs (chemistry, value picks) is the
shortest path from `/pricing` view to checkout for the data-curious + high-engagement fan ICPs.

**Success metric** — `wc_pass_checkout_completed` segmented by `variant=proof`.

**Tracking notes**
- UTM: `?utm_source=pricing&utm_medium=ab&utm_campaign=wc2026-pricing&utm_content=proof`
- Cookie: `ko_pricing_variant=B`
- Events: same set as A, plus `pricing_methodology_click` — the methodology link is a defining
  signal for this variant. If it fires high but checkout doesn't, the buyer is being browsed,
  not convinced.
- The hit-rate scorecard (`#hit-rate-scorecard`) needs an anchor link from the headline number,
  so the click can be tracked separately from the CTA.

### Hero / above-the-fold

**Eyebrow**
> ★ KICK ORACLE · MODEL-FIRST · ALL 48 TEAMS · 10,000 SIMS PER MATCH

**Headline (H1)**
> The model called [founder: M1 hit-rate number from /methodology — currently 62% rolling on
> international fixtures, stat-verify with @data-analyst] of last cycle's knockout fixtures.
> Here is the pass that gives you the rest of it.

**Subhead**
> Win probability per fixture. Chemistry and morale on every squad. The model's value picks
> against `庄家赔率` *(rendered as "bookmaker odds" in EN; kept verbatim in `zh`)*. Calibrated,
> transparent, and yours for the whole tournament.

**Primary CTA**
> `Take the Pass — $39.99 →`

**Secondary line under CTA**
> Want it past the trophy lift? Premium is $9.99/mo — same model, all year.

> **Founder action required before launch** — M1 hit-rate number must be live and consistent
> with the methodology page (`/methodology`). If M1 has not shipped by Day 8, swap the headline
> to: *"10,000 Monte Carlo sims per match, across all 48 teams. Here is the pass that gives you
> the model's read on every fixture."*

### Feature comparison block

Seven rows. The proof variant earns the seventh row because the methodology line is doing real
conversion work.

| | Free | **Tournament Pass — $39.99 one-time** | Premium — $9.99/mo |
|---|---|---|---|
| Win probability per fixture | 12 featured fixtures | All 104 | All 104 |
| 10,000-sim Monte Carlo output | Summary only | Full distribution | Full distribution |
| Squad chemistry + morale | Read | Per-team breakdowns | Per-team breakdowns |
| Edge vs. `庄家赔率` *(rendered as "bookmaker odds" in EN; kept verbatim in `zh`)* ("value picks") | — | Every fixture, pre-match | Every fixture, pre-match |
| Bracket builder + market overlay | Build, share | Overlay unlocked | Overlay unlocked |
| Daily Briefing | With ads | Ad-free through 25 July | Ad-free, year-round |
| Published methodology + hit-rate scorecard | Read | Read | Read |

### Trust line

> The model runs 10,000 Monte Carlo simulations per match across all 48 federations. Hit rate
> and calibration are published on `/methodology` — updated after every match day. Free, no
> login.

### FAQ (3 questions)

**Why should I trust the hit rate?**
Because it's calibrated and the math is on the page. `/methodology` shows the sim count, the
inputs, the calibration curve, and the running scorecard for every fixture the model has called
this cycle. If a single match goes badly, the scorecard updates that night — we don't quietly
delete the misses.

**I already use bookmaker odds. What does the model add?**
A second opinion built from inputs the market underweights — chemistry, morale, stability,
travel load. The "edge vs market" column on every fixture shows you exactly where the model and
`庄家赔率` *(rendered as "bookmaker odds" in EN; kept verbatim in `zh`)* disagree. Use it as a
check, not a replacement.

**Why $39.99 one-shot when Premium is $9.99/mo?**
The tournament is 38 days. A monthly subscription would bill you twice across that window and
auto-renew in August when nothing is happening. The Pass is the right shape for the
tournament; Premium is the right shape for the club season after.

### Footer microcopy

> 7-day money-back guarantee (matches the current `/pricing` claim — confirm before launch if
> changing). Independent, not affiliated with FIFA. Methodology is public. Probability you can
> argue with — at the pub.

---

## Variant C — "Bracket-first"

**Hypothesis** — The bracket-pool competitor is the highest-intent segment in the pre-kickoff
window. Leading with the bracket builder and the "you vs. the Oracle" share mechanic converts
this segment faster than either the prestige play or the model spec sheet.

**Success metric** — `wc_pass_checkout_completed` segmented by `variant=bracket`.

**Tracking notes**
- UTM: `?utm_source=pricing&utm_medium=ab&utm_campaign=wc2026-pricing&utm_content=bracket`
- Cookie: `ko_pricing_variant=C`
- Events: same set as A and B, plus `pricing_bracket_preview_click` (the "see your bracket vs.
  the Oracle" preview link in the hero) — this is the in-page micro-conversion that should
  predict checkout. If it fires high and checkout fires low, the share mechanic is the hook but
  the price is the friction.
- Secondary `wc_pass_referrer=bracket_completion` should be attributed to this variant in
  Mixpanel for downstream LTV cohorting (bracket-completer → Pass is the highest-value path).

### Hero / above-the-fold

**Eyebrow**
> ★ KICK ORACLE · YOU VS. THE ORACLE · ALL 104 FIXTURES

**Headline (H1)**
> Your bracket, the Oracle's bracket. Side by side, before kick-off.

**Subhead**
> Build for free. Compare against the model. Share with your pool. The $39.99 Tournament Pass
> unlocks the model's reasoning and the market overlay on every one of your picks.

**Primary CTA**
> `Take the Pass — $39.99 →`

**Secondary line under CTA**
> Don't have a bracket yet? Build one free — no login →

### Feature comparison block

Six rows. The Free column gets more visible weight here than in A or B because the bracket is
the funnel, and the variant's voice depends on being generous with what's free.

| | Free | **Tournament Pass — $39.99 one-time** | Premium — $9.99/mo |
|---|---|---|---|
| Bracket builder + share link | Yes | Yes | Yes |
| Oracle's bracket (model's full picks) | Hidden — Pass unlocks | Visible, side-by-side with yours | Visible, side-by-side with yours |
| Per-pick reasoning | — | Why the model disagrees, every pick | Why the model disagrees, every pick |
| Edge vs. `庄家赔率` *(rendered as "bookmaker odds" in EN; kept verbatim in `zh`)* overlay | — | On every fixture in your bracket | On every fixture in your bracket |
| Pool leaderboard — rank vs. ~50,000 brackets | Rank visible | Rank + model's rank in your pool | Rank + model's rank in your pool |
| Daily Briefing | With ads | Ad-free through 25 July | Ad-free, year-round |

### Trust line

> 19 languages. All 48 federations. ~50,000 brackets already on the leaderboard. The model has
> a bracket too — and it shares the page with yours.

### FAQ (3 questions)

**Do I need the Pass to play in my bracket pool?**
No. The bracket builder is free, share links are free, and the public leaderboard is free. The
Pass unlocks the Oracle's bracket and the model's per-pick reasoning so you see exactly where
you and the model disagree before kick-off.

**What if my friend group already uses [ESPN / Yahoo / Sleeper] for our pool?**
Build your bracket here on top of whatever scoring system your pool uses, then export the
share link into your group chat. The pool stays where it is; the model's read on every match
travels with the link.

**Why $39.99 and not just a monthly subscription?**
The tournament is 38 days. The Pass covers it end-to-end at one decision and one charge —
about $1.05 a day. Premium ($9.99/mo) is for after — the club season, Copa 2027, the long road
to 2030. Either works. Both unlock the Oracle's bracket.

### Footer microcopy

> 7-day money-back guarantee (matches the current `/pricing` claim — confirm before launch if
> changing). Independent and not affiliated with FIFA. Your bracket, your data — exportable at
> any time.

---

## Cross-variant launch checklist

Before any of the three goes live:

- [ ] Server-side variant assignment — no client-side flicker, no SEO duplicates (canonical
      stays `/pricing` for all three)
- [ ] All three prices anchored on $39.99 and $9.99 — no `~$19–29` remnants from prior drafts
- [ ] `博彩` grep on every Chinese surface that mirrors these variants (the `zh` /pricing
      route specifically)
- [ ] M1 hit-rate number on Variant B is either live OR the fallback subhead is wired
- [ ] Refund-policy copy reconciled with what `/pricing` already says — defaulted to "7-day
      money-back guarantee" across all 3 variants; founder confirms before launch if changing
- [ ] Mixpanel/PostHog dashboard segmented by `ko_pricing_variant` cookie value, not URL
- [ ] 7-day money-back guarantee mentioned in trust strip on all three (matches current
      `/pricing` claim)
- [ ] Scout Pass module on the same page untouched — this test is Tournament Pass only
- [ ] No exclamation marks, no Title Case, no "amazing"/"unleash"/"game-changer" anywhere in
      the three surfaces

## Open founder decisions (flagged inline above)

1. **Refund policy exact wording** — defaulted to "7-day money-back guarantee" across all 3
   variants (matches current `/pricing`). Confirm before launch if changing.
2. **M1 hit-rate number for Variant B headline** — needs to be live and consistent with
   `/methodology` before Variant B can ship its strongest headline. Fallback wired above.
3. **Whether to surface Premium toggle in the hero** — currently included as a secondary line
   under each variant's primary CTA. Founder call: keep the cross-sell visible above the fold,
   or push it to a separate module below to keep the test clean.
