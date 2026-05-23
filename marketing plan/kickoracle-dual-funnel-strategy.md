# KickOracle — Dual-Funnel Marketing Strategy
## Tournament Pass (Fan Companion) + Scout Pass (Serious Bettor)

**Date:** 2026-05-21 (22 days to kickoff)
**Status:** Master strategy document — supersedes the single-path framing in earlier deliverables
**Why this rewrite:** The pricing page reveals KickOracle ships two distinct products targeting two distinct audiences. The earlier brief explicitly chose "Path A only" and parked Scout Pass. That was a mistake — Scout Pass has materially higher LTV and you've already built the product. The right strategy is to run **two parallel funnels** that share the underlying data engine but have different storefronts, audiences, channels, and conversion paths.

---

## 1. The two products, side by side

| Dimension | **Tournament Pass** ($39.99) | **Scout Pass** ($39 / seat · $999 / 5 seats) |
|---|---|---|
| What it is | One-time pass to the whole 2026 World Cup experience | Pro tool for analysts/bettors with edge engine, signal push, ROI tracking |
| Who buys | Fantasy/bracket players, intelligent fans, families, tournament-curious | Serious bettors, tipsters, fantasy podcast hosts, betting newsrooms, betting analysts |
| Job-to-be-done | "Understand the tournament I'm already watching" | "Make better-priced bets / call sharper analysis" |
| Volume vs LTV | **Volume play** — large audience, $40 ARPU, one-shot | **Margin play** — smaller audience, $40–$200 ARPU, recurring potential |
| Funnel speed | Fast (decision in <1 week) | Slower (trust build, ROI proof, signal eval) |
| Voice | Editorial, magazine, "argue at the pub" | Functional, data-first, edge-engine, latency-aware |
| Decision moment | Before the tournament + post-bracket-completion | After enough signal output to evaluate +EV; ROI track-record dependent |
| Refund risk | Low (one-shot) | Medium (sophisticated buyers will refund if signals look noisy) |

**Critical insight:** these two buyers consume **different content, on different platforms, from different mental modes**. Mixing them on the same landing surfaces means neither converts. The current homepage is fan-companion voiced; Scout Pass is buried at the bottom of /pricing. That's why Scout Pass conversion is presumably under-indexed.

---

## 2. Strategic architecture

### The product-marketing fit

```
                    KickOracle data engine
                    (chemistry / morale / model)
                            │
            ┌───────────────┴───────────────┐
            │                               │
   ┌────────▼────────┐             ┌────────▼─────────┐
   │  Tournament      │             │   Scout Pass     │
   │  Pass funnel     │             │   funnel         │
   │  (fan facing)    │             │   (pro facing)   │
   └─────────────────┘             └──────────────────┘
            │                               │
    kickoracle.com/                  kickoracle.com/scout
    Reddit /r/soccer                 Twitter sharp accounts
    Newsletter swaps                 Betting newsletters
    PSEO bracket                     PSEO odds/edge cluster
    The Athletic citations           Action Network adjacency
    Podcast guesting                 Sports betting podcasts
    OG share virality                Telegram channel demos
                                     ROI track-record content
```

**Same engine. Different storefronts. Different stories. Different sales motions.**

### The funnel split

| Funnel | Owns these surfaces | Avoids these surfaces |
|---|---|---|
| **Tournament Pass (fan)** | Homepage, /bracket, /predictions, /teams/*, /power-rankings, /cities/*, /lingo/*, Daily Briefing, /pricing top section | "+EV", "value bet", "edge alert", "bookmaker odds" — these terms damage fan conversion |
| **Scout Pass (pro)** | /scout (new landing), /scout/edge, /scout/roi, /scout/methodology-pro, /api, B2B `/scout/team-license`, sample CSV | Magazine/editorial framing, "Probability you can argue with — at the pub" — that voice feels soft to the betting audience |

**Shared:** /methodology (with two tabs: "Methodology overview" + "Pro spec"), /pricing (with clear segmentation), founder voice on X (single brand, different content threads)

---

## 3. Audience profiles — sharpened

### Tournament Pass — "The Argumentative Fan" (primary)
> Anglosphere fan, 25–44, reads at least one soccer journalism piece per week. Has a bracket pool. Disappointed by how dumb most prediction sites are. Would pay $40 once for something they actually trust. Won't subscribe.

- **Where they hang out:** Twitter/X soccer-Twitter, /r/soccer, /r/worldcup, Substack soccer writers, The Athletic comments
- **Conversion trigger:** Bracket completed → shown personal disagreement with model → unlock paid
- **Decision window:** Pre-tournament week + opening-match shock moment
- **LTV horizon:** 38 days, then convert ~30% to next-tournament list

### Scout Pass — "The Tipster" (primary)
> 28–50, often male, runs a Twitter/X betting handle with 500–50K followers OR is a fantasy/betting podcast host OR works the betting desk for a sports publication. Tracks ROI publicly. Buys data products if and only if they show +EV signal over current edge.

- **Where they hang out:** /r/sportsbook, /r/soccerbetting, betting-X, Telegram betting channels, niche betting podcasts (Bet Detective, Hammerin' Hank, Always Bet Online)
- **Conversion trigger:** ROI-track-record proof + signal sample shown over real fixtures
- **Decision window:** Slower — needs 7–14 days of signal observation before $39 commit; needs 30+ days for Team License
- **LTV horizon:** Recurring — once on Telegram signal push, very sticky through club season → multi-year LTV

### Scout Pass — "The Newsroom" (secondary)
> Sports newsroom analytics editor or data desk lead at a publication (ESPN FC analytics, The Athletic data, Bloomberg sports). $999/5-seat is a small line item for them. Buys for analyst desks doing tournament coverage.

- **Where they hang out:** LinkedIn, sports-data Slack channels (e.g., Statsbomb community), data-journalism Twitter
- **Conversion trigger:** Citable methodology + API/CSV access + invoice billing
- **Decision window:** 2–4 weeks; involves procurement
- **LTV horizon:** Annual contracts post-tournament for ongoing club leagues

---

## 4. Two parallel campaigns

Different KPIs, different content, different paid channels. They run in parallel for 67 days.

### Campaign A — "Read the Match" (Tournament Pass)
Already designed in `kickoracle-campaign-plan.md` — preserve it as-is, just update price references to $39.99.

**Refined KPI:**
- 2,000 Tournament Pass purchases × $39.99 = **~$80K** revenue from Pass alone
- Daily Briefing 42K → 100K subs
- 50K bracket completions

### Campaign B — "The Edge" (Scout Pass) — NEW
This is the campaign that didn't exist before this rewrite.

**Theme:** *"The edge engine for serious bettors."*

**KPI:**
- 200 individual Scout Pass seats × $39 = **~$7,800** baseline
- 3 Team Licenses × $999 = **$3,000**
- Telegram signal-push channel: 1,500 verified-pro followers
- Sustained: 50+ active ROI-tracking users (this becomes the proof engine for the next tournament)

**Total dual-product revenue target:** ~$90K Tournament + ~$10K Scout = ~$100K through final + first 7 days post-tournament. Scout Pass under-indexes on dollar in this window but compounds 10–20× over the next 12 months.

---

## 5. Campaign B detail — "The Edge"

### Positioning statement
> For the bettor or tipster who tracks ROI like a P&L, **Scout Pass** is the live edge engine that surfaces probability mispricings against bookmaker odds — with Telegram signal push, in-play tactical alerts, and a publicly auditable hit-rate ledger — because the gap between the model and the line is where your edge lives.

### Messaging — the 4 pillars
1. **"Model probability vs bookmaker odds, live"** — the unique value prop
2. **"Telegram + webhook signal push"** — operational fit with how this audience actually works
3. **"ROI ledger, publicly tracked"** — the credibility moat; without this, no serious bettor buys
4. **"Built by analysts, not promo-code affiliates"** — distance from Pickwise / sportsbook-affiliate noise

### Channel strategy (different from Tournament Pass)

#### Owned — dedicated surfaces
- **`/scout` landing page** — must be built. Different visual identity (less magazine, more dashboard). Heavy use of: live model-vs-market gap visualizations, sample signal feed, hit-rate dashboard
- **`/scout/methodology-pro`** — deeper spec of the model, latency notes, what's in/out, how value-pick is calculated
- **`/scout/roi`** — public live-tracked ledger of every signal, win/loss/ROI per round; the most important page in this funnel
- **Telegram public channel** — preview channel, free, shows ~30% of signals; full feed is paid
- **CSV / API sample** — already exists; promote it
- **Founder Twitter/X betting-thread cadence** — 1 thread/week analyzing a model-vs-market gap, transparent about misses

#### Earned — where the audience actually hangs out
- **Betting podcasts (US/UK):**
  - Hammerin' Hank
  - Bet Detective
  - Always Bet Online
  - Bet The Underdog
  - Late Night Best Bets
  Target 3–5 guest spots in Phase 1–2; angle: "Independent AI model with public ROI tracking — here are the WC 2026 spots where we disagree with the market"
- **Reddit:** /r/sportsbook (careful, very anti-marketing — must contribute value first), /r/soccerbetting, /r/footyaccumulators
- **Action Network / Covers / OddsShark guest contributor angle** — pitch one piece per round
- **Betting Twitter (X) influencers** — DM 30 sharp accounts under 50K followers offering free Scout Pass for honest review

#### Paid — different keyword universe
- **Google Search:**
  - `world cup 2026 value bets`
  - `world cup 2026 +ev bets`
  - `world cup 2026 expected value`
  - `world cup 2026 model vs odds`
  - `[match] value bet`
  - `[country] world cup 2026 value`
- **X Promoted Posts:** in the betting Twitter ecosystem — sharp model output threads
- **Action Network newsletter sponsorship** ($1–2K placement = high concentration of audience)
- **Telegram channel paid promotion** in soccer betting channels

**Paid budget allocation:**
- Tournament Pass campaign: $5,000 (as previously planned)
- **Scout Pass campaign: additional $3,000** — lower volume, higher cost-per-lead, but each conversion is worth 2–3× more

### Content moves unique to Scout Pass
1. **Daily "Edge Report"** during tournament — separate from Daily Briefing. Model-vs-market gap for every fixture, in betting-language voice
2. **Pre-tournament "Top 20 spots the model disagrees with the market"** — gated content (email capture); used for paid Twitter promotion
3. **Public ROI dashboard updated post-each-match** — `/scout/roi` page
4. **"How we backtest" technical post** — Brier scores, calibration plots, methodology depth that fan audience doesn't need but pros require
5. **Pre-knockout sharp-trade alerts** — 2-3 strong contrarian bets per round, published 48h before round starts, with reasoning

### Why this audience converts differently
- They need to **see** ROI before paying. The free Telegram channel showing partial signal output is the highest-converting onboarding flow.
- They will **not** convert on first visit. Plan for 7–14 day visit-to-buy windows. Cookie + retargeting essential.
- They will **publicly trash** you if signals underperform with no transparency. Lean *into* transparency — publish misses prominently.
- They are **professionally networked**. One credible sharp endorsement = 50 organic conversions.

---

## 6. How the two funnels intersect

### Shared assets that benefit both
| Asset | Tournament Pass use | Scout Pass use |
|---|---|---|
| **`/methodology` page** | "Probability you can argue with" trust-build | "Methodology + backtest credibility" |
| **`/power-rankings` page** | Citation magnet for press | Citation magnet for betting media |
| **Hit Rate `30d` number** | Trust signal | Hit Rate is the ROI proxy |
| **Daily Briefing email** | Editorial fan content | Add a "Scout note: where market disagrees" footer to each issue — soft cross-sell |
| **Founder Twitter/X** | Editorial soccer takes | Mid-week betting threads — sharp / data voice |
| **Multilingual surface** | Fan reach | Less critical, but LATAM betting audience exists |

### Shared landing page sequencing
**`/pricing` is the convergence point.** Current page already segments Tournament Pass (top section) from Scout Pass (lower "For Professionals" section). Two refinements:
1. Add a top-of-page "I'm here for…" toggle: `[Fan / Bracket Player]` vs `[Serious Bettor / Analyst]` that reorders the offers
2. Add explicit cross-sell language between sections: *"Already a Tournament Pass holder? Scout Pass upgrades give you everything plus the edge engine, telegram push, and ROI ledger — $20 credit applied"*

### What NEVER crosses funnels
- **Do NOT** promote Scout Pass on /predictions, /teams, /bracket, /power-rankings (fan acquisition pages) — kills fan conversion
- **Do NOT** use editorial/magazine voice on /scout pages
- **Do NOT** market Tournament Pass to /r/sportsbook (will be rejected; subreddit is anti-promo and anti-fan-product)
- **Do NOT** put Tournament Pass copy on betting podcast pitches — different value prop

---

## 7. Phased rollout (revised from earlier campaign plan)

The earlier 5-phase campaign plan still applies for Tournament Pass. **Scout Pass campaign launches one week later** because the surfaces don't exist yet.

### Phase 0 (Day −22 to −15) — Both
- Tournament Pass: clear conversion blockers (sprint task list A1–A4)
- Scout Pass: **build `/scout`, `/scout/methodology-pro`, `/scout/roi` landing pages** — Day −22 to −18; **launch free Telegram preview channel** Day −18; **publish first 2 sharp threads** Day −18 onward

### Phase 1 (Day −14 to 0) — Both
- Tournament Pass: bracket-completer funnel + PSEO + paid search
- Scout Pass: **podcast pitches go out** Day −14; **"Top 20 Edge Spots" gated content** published Day −10; **paid betting Twitter promotion starts** Day −7; **DM 30 sharp accounts** Day −10 to −5

### Phase 2 (Group Stage) — Both
- Tournament Pass: Daily Briefing + Oracle teardown
- Scout Pass: **Edge Report email** daily 7am ET; **`/scout/roi` updated within 30 min of each final whistle**; **Telegram public channel posts 5–10 signals/day** (full feed gated)

### Phase 3 (Knockouts) — Both
- Tournament Pass: contrarian pitches to Athletic/ESPN/Guardian
- Scout Pass: **3 sharp contrarian bets per round** pre-published in /scout/roi 48h before round; **podcast guest spots** in knockout-round episodes

### Phase 4 (Post-Final) — Both
- Tournament Pass: retention nurture to club season
- Scout Pass: **48-hour post-tournament writeup** with full ROI ledger; pitch to Action Network, Covers, OddsShark for citation; **announce 2026–27 club season Scout Pass subscription** ($14.99/mo, soft launch of recurring model)

---

## 8. The bet implied by this dual-funnel approach

### What we are believing
1. The two audiences exist in roughly equal-revenue proportion within reachable Anglosphere market
2. Scout Pass's ROI ledger transparency converts sharp bettors at meaningfully higher rate than typical betting affiliates
3. Founder bandwidth can sustain two voice tracks (editorial fan + functional betting) without dilution
4. The two funnels don't cannibalize — different keyword spaces, different platforms

### What we are NOT believing
1. That a single homepage can serve both audiences — explicitly accepting the need for `/scout` as a separate surface
2. That Scout Pass converts on first visit — accepting longer funnel for higher LTV
3. That promo-code-affiliate playbook works for KickOracle — explicitly avoiding sportsbook-promo voice

### Risk if this dual-funnel bet is wrong
- **Founder bandwidth runs out** — Mitigation: Scout Pass is launch-and-let-it-run during tournament; Tournament Pass gets daily attention; both funnels can't be daily-heavy
- **Voice consistency breaks** — Mitigation: separate landing surfaces enforce separation; founder Twitter splits content into clear threads
- **Scout Pass ROI looks bad early** — Mitigation: transparent publication of misses is part of the brand; small-sample noise is expected; if cumulative ROI through R32 is negative, pause paid acquisition and let signal mature

---

## 9. What changes in earlier deliverables

| Document | Required update |
|---|---|
| `kickoracle-competitive-brief.md` | Add Scout Pass competitor sweep — Action Network, OddsShark, Pickwise, Sportytrader become direct competitors for Scout Pass funnel |
| `kickoracle-sprint-agent-tasks.md` | Add new workstream **G. Scout Pass surface build** — `/scout`, `/scout/roi`, `/scout/methodology-pro`, Telegram channel, sharp-thread cadence |
| `kickoracle-wc-pass-copy-ab-test.md` | (1) Update prices to $39.99 (2) Strip the subscription strike-through (no monthly tier exists) (3) Use the real anchor "$39.99 = 14 Match Passes · Save $271 vs buying individually" (4) Add a NEW separate A/B test plan for /scout landing copy |
| `kickoracle-campaign-plan.md` | Restructure into two parallel campaigns: "Read the Match" + "The Edge"; updated revenue targets; dual-funnel budget allocation |
| `kickoracle-seo-audit.md` | Add Scout Pass-specific keyword cluster (`world cup 2026 value bets`, `world cup 2026 +ev`, `[match] expected value`, etc.) |

---

## 10. Next steps — for both funnels

### Decisions you owe (Week 0)
1. **Approve `/scout` surface build** — half-day eng effort to spin up landing + ROI page
2. **Telegram public channel** — yes/no? (Recommend yes; ~$0 setup cost, highest-converting Scout funnel mechanic)
3. **Scout Pass paid budget** — $3K incremental on top of Tournament's $5K? Confirm
4. **Founder voice split rules** — Twitter threads alternating fan/pro is fine; concurrent posting frequency cap to avoid feed flooding
5. **Cross-sell pricing** — Scout Pass upgrade with $20 Tournament Pass credit, yes/no?

### Phase 0 work (Day −22 to −18, 4-day build sprint)
1. `/scout` landing — half day
2. `/scout/roi` ledger page (live-updated) — 1 day
3. `/scout/methodology-pro` — half day
4. Telegram public channel + 5 seed signals — half day
5. First 2 sharp threads on founder Twitter — Day −18 onward
6. 5 podcast pitches sent — Day −14

### Success criteria (Day 45)
- Tournament Pass: 2,000+ purchases (~$80K)
- Scout Pass: 200+ seats + 3+ Team Licenses (~$11K) + 1,500+ Telegram followers (lead asset for next cycle)
- Combined LTV-weighted: Scout Pass underperforms in tournament-window revenue but becomes the **post-tournament retention engine** (Premier League / Champions League continuation), where Tournament Pass holders decay sharply

---

## Closing note — why this matters

The earlier single-path framing optimized for the *speed of the deliverable*, not the *truth of the product*. This rewrite optimizes for the product reality. Running both funnels is harder operationally but it's the strategy that uses everything you've built. The Tournament Pass funnel wins the next 67 days; the Scout Pass funnel wins the next 5 years.
