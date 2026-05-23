# KickOracle — Tournament Pass /pricing A/B Test
## (Fan funnel — see `kickoracle-dual-funnel-strategy.md` for the parallel Scout Pass test)

**Page:** /pricing (Tournament Pass module — top of page)
**Audience:** fantasy / bracket players + high-engagement World Cup fans (Tournament Pass funnel only)
**Goal metric:** Tournament Pass purchases / pricing-page view
**Test duration:** Day 8 → Day 21 (kickoff freezes the winner)
**Allocation:** 33 / 33 / 33 random; lock to user for full sample (cookie + account)
**Real price (live on /pricing):** **$39.99 Tournament Pass** — site already shows the anchor "$39.99 = 14 Match Passes · Pays for itself by Matchday 3 · Save $271 vs buying matches individually"

This test optimizes the Tournament Pass module only. The Scout Pass funnel has its own landing page (`/scout`) and a separate A/B test plan documented in `kickoracle-dual-funnel-strategy.md` §5. Do not co-test them — different audiences, different funnels.

The three variants each lead with a **different psychological hook**, so a clean win reveals not just which copy works, but *which buyer story is true*. That's the more valuable output than just "which CTA color won."

| Variant | Hook | Belief tested |
|---|---|---|
| **A — The Issue** | Magazine-edition prestige | "Buyers want to own a curated thing, not subscribe to a service." |
| **B — Outsmart the Bracket** | Social / competitive | "Buyers are bracket-pool competitive; the model is the unfair advantage." |
| **C — 38 Days. One Pass.** | Cognitive ease + value anchor | "Buyers want one decision, and a number that obviously beats the alternative." |

---

## Variant A — "The Issue"

**Hero headline (h1):**
> The World Cup Pass.
> Issue 15.

**Subhead (24px serif, italicized "issue"):**
> 38 days of editor-grade match briefs, model probability, and squad intelligence. One pass through the whole tournament.

**Eyebrow tag (above the headline):**
★ KICK ORACLE · WORLD CUP 2026 INTELLIGENCE · EST. 2024

**What's inside the pass (bullet list, sentence case):**
- Every match brief, all 104 fixtures
- Advanced AI predictions (the full model output, not the daily-featured slice)
- 48 team dossiers — chemistry, morale, stability, familiarity
- Bracket simulator + market intelligence dashboard
- Daily Briefing, ad-free
- Player watchlist and alerts
- Host-city travel guide, no paywall

**Price block:**
**$39.99** — one-time. No subscription. Locks in through 25 July.

**CTA button:**
`Take the Pass →`

**Footer micro-copy:**
*Issued from a desk that fell in love with the game. — M. Ribeiro, Lead Analyst*

**Trust strip (below the fold):**
> 187 editions · 42,000 readers · 4.8 ★ · 7-day money-back guarantee

---

## Variant B — "Outsmart the Bracket"

**Hero headline (h1):**
> Win your bracket pool.
> Yes — *that* one.

**Subhead:**
> The model that's right when everyone else is guessing — and the only one that shows you exactly where you and the Oracle disagree before kick-off.

**Eyebrow tag:**
★ BRACKET POOL MODE · ALL 104 FIXTURES

**What you'll get (bullet list, light caps):**
- **Oracle's pick + reasoning** for every fixture
- Side-by-side: your bracket vs. the model's
- Pre-match value picks the free tier doesn't see early
- Squad chemistry, morale, stability — the soft signals no bracket site tracks
- Live leaderboard, your rank vs. ~50,000 brackets
- Daily Briefing every kick-off morning
- Ad-free

**Price block:**
**$39.99** — one pass, the whole tournament. No subscription, no auto-renew.

**Comparison row (small, neutral):**
> The Athletic: $7.99/mo, no model.
> ESPN bracket: free, no model.
> KickOracle Tournament Pass: $39.99 — **the model.**

**CTA button:**
`Get the Edge →`

**Footer micro-copy:**
*Probability you can argue with — at the pub.*

**Trust strip:**
> Independent, non-FIFA-affiliated · 19 languages · 48 federations · 7-day money-back guarantee

---

## Variant C — "38 Days. One Pass."

**Hero headline (h1, large):**
> 38 days.
> 104 matches.
> One pass.

**Subhead:**
> Pay once. You're in for the whole tournament. No subscription, no decisions, no email surprises in August.

**Eyebrow tag:**
★ JUNE 11 → JULY 19 · ONE-TIME

**What it unlocks (compact list):**
- Every match brief, all 104 fixtures
- Daily Briefing in your inbox
- Advanced AI predictions for every fixture
- Bracket simulator + leaderboard
- 48 team dossiers
- All 19 languages
- Ad-free

**Price block (large, anchored):**
**$39.99** one-time
~~~14 Match Passes individually = $55.86. You save $15.87 — and that's just if you only watched 14 matches.~~~

(*The strike-through line is the real anchor — it uses the unbundled pricing already on /pricing as the foil. If you watch more than 14 matches across 38 days of football, the Pass is unambiguously the better deal. We're not making the math up; the site already says so.*)

**CTA button:**
`Buy the Pass — $39.99 →`

**Secondary, smaller link:**
*Just one match? See unbundled pricing →*

**Footer micro-copy:**
*One decision. Then you can just watch football.*

**Trust strip:**
> 7-day money-back guarantee · independent · ad-free during the tournament

---

## A/B test plan

### Pre-launch checklist (Day 7)

- [ ] Allocation logic — random 33/33/33, cookie-sticky for 60 days
- [ ] Events tracked per variant:
  - `pricing_view` (page load, variant served)
  - `pricing_cta_click` (CTA tap)
  - `checkout_start`
  - `checkout_complete`
  - `pricing_secondary_click` (Variant C only — measure unbundled-pricing cannibalization toward Match Pass / Team Pass)
- [ ] Same `/pricing` URL for all variants; variant served by server-side flag (avoid SEO duplicates)
- [ ] No SEO penalty: `noindex` any variant query-param URLs if they exist
- [ ] Mobile + desktop both rendered correctly (single-column on mobile; visualize the headline-stack in Variant C — the 3-line break is critical to that variant's voice)
- [ ] Scout Pass module on the same page remains untouched — this test is for Tournament Pass only

### Sample-size and decision rules

- Estimated traffic to /pricing during test window: ~5,000–15,000 views (depends on PSEO ramp + paid)
- Baseline conversion assumption: 1.5% (free → pass)
- Minimum detectable lift: 30%
- Required: ~3,500–4,000 views per variant for 80% power → roughly 11K total views → achievable
- **Stop rule:** declare a winner when one variant is ≥95% probability of being best (Bayesian) or p<0.05 (frequentist) AND has ≥1,500 views
- **Hard stop:** Day 21 23:59 ET — whoever's winning, ship it. Don't go into the tournament with a split test still running.

### What "winning" tells you (the real ROI of this test)

- **A wins:** your buyer wants prestige and curation. Lean editorial harder. Build a "Volume II" continuation product (Champions League Issue, etc.) for post-tournament. Tournament Pass pricing has room to test +$5 next cycle.
- **B wins:** your buyer is bracket-pool competitive. Build out the social/leaderboard/friend-invite mechanics aggressively. Add "share your bracket" virality as the #1 acquisition channel. Compare-to-Athletic copy belongs everywhere.
- **C wins:** your buyer values cognitive ease over story, and price anchoring works hardest. Lean into one-shot framing across all marketing copy. Surface the "$55.86 individually vs $39.99 Pass" math in paid search ad copy. **Strongly consider de-emphasizing Match Pass / Team Pass on the homepage** — the unbundled options are confusing the offer, not enriching it.

### Don't measure

- CTR alone — could spike if a variant feels clickbait; you care about purchases, not clicks
- Time-on-page — pricing isn't about engagement, it's about decision
- Bounce rate — meaningless for pricing pages

### Secondary surfaces to keep consistent with the winning variant

Once you have a winner, **propagate that voice** to:
- The bracket-completion modal CTA
- The Daily Briefing's Pass upsell footer
- The newsletter welcome sequence's Day-2 pass pitch
- The /pricing page's metadata (og:title, og:description)
- Paid search ad copy

A pricing-page winner that doesn't match the rest of the funnel leaks ~30% of the lift. Make the voice consistent everywhere within 48 hours of declaring.

---

## Notes on Variant C's strike-through

The strike-through of the unbundled-Match-Pass total is the most contrarian move in these three drafts. Common SaaS advice says "never anchor your highest-converting offer against your own alternative offer." Here, the bet is the opposite: **because the unbundled prices are already live on the same page**, the buyer is already seeing them — they're in the decision context whether you call them out or not. Confronting the math head-on (Pass beats 14 separate Match Passes) clears the buyer's hesitation faster than letting them silently do the arithmetic and second-guess.

This anchor uses **real numbers from your live pricing page**, not fictional ones:
- Match Pass: $3.99 each
- 14 Match Passes: $55.86
- Tournament Pass: $39.99
- Savings: $15.87 (~28%)
- And every match watched beyond #14 adds to the Pass's advantage

The site itself already shows "Save $271 vs buying matches individually" assuming the buyer watches all 104 matches. That number is too aspirational for the at-the-pricing-page moment (no one watches all 104). The 14-match break-even is the *realistic* anchor.

If you're risk-averse, run a Variant C′ that replaces the strike-through with the simpler "Save $271 vs buying matches individually" framing as a secondary post-test. But the 14-match break-even is the more honest data point — and honesty is the brand voice.

---

## Voice consistency checklist (apply to whichever variant wins, before propagating)

- [ ] Sentence case only — no Title Case anywhere on the page
- [ ] No exclamation points
- [ ] No emoji (on-brand)
- [ ] "Probability" not "predictions" in the body copy where possible
- [ ] At least one piece of "★ KICK ORACLE · EST. 2024" magazine-issue framing
- [ ] Footer carries a one-line editor voice signature
- [ ] The word "bet" appears nowhere on the Tournament Pass module (independent, fan-facing framing — "bet" lives only on the Scout Pass surface)
- [ ] 7-day money-back guarantee mentioned in trust strip (matches what's already on /pricing)

---

## Cross-reference — Scout Pass A/B test (separate)

Scout Pass uses a different surface, a different audience, and a different evaluation framework. **Do not co-test Tournament Pass and Scout Pass.** Highlights from the Scout test plan documented in `kickoracle-dual-funnel-strategy.md` §5:

- Landing surface: `/scout` (not /pricing)
- Hook variants test: "Edge engine" vs "Telegram signal" vs "Public ROI ledger"
- Sample-size: Scout audience is ~10× smaller — needs a longer test window (4–6 weeks), not the 14-day Tournament window
- Conversion rate baseline: assume 0.5–1% (much lower than Tournament's 1.5%), but LTV is 5–10× higher

When the Tournament Pass A/B test concludes, **do not** apply the winning Tournament Pass voice to /scout. The two audiences read differently. Editorial magazine voice converts Tournament buyers; functional dashboard voice converts Scout buyers.
