# KickOracle Sprint — Agent Task List (22 days to kickoff → +6 weeks)

**How to use:** every task below is self-contained — `Inputs`, `Outputs`, `Acceptance` are written so an agent can pick it up and ship without further context. Dispatch tasks **within a workstream sequentially**, **across workstreams in parallel**.

**Workstreams:**
- **A. Site / Engineering** — code, copy, conversion plumbing
- **B. PSEO Content Factory** — programmatic SEO + tactical previews
- **C. Outreach / Media** — journalist pitches, partnerships, newsletter swaps
- **D. Newsletter / Lifecycle** — Daily Briefing, retention email, post-bracket nurture
- **E. Conversion Experiments** — pricing tests, paywall, paid acquisition
- **F. Editorial QA** — voice consistency, brand check across all output

---

## Week 0 — Days 1–3 (proof + trust unblockers)

These are non-negotiable. Each one removes a specific conversion blocker that exists *today*.

### A1 · Fill the empty `Hit rate · 30d` on homepage
- **Workstream:** A (Site)
- **Agent:** engineer + data
- **Inputs:** backtest dataset (last 30 days of any league with predictions); homepage component path
- **Outputs:** number wired into homepage; small "How calculated" tooltip linking to methodology page (M1)
- **Acceptance:** number renders, is non-zero, links to methodology
- **Why this first:** an empty trust number is worse than a mediocre one. This is the #1 paid-conversion blocker.
- **Effort:** 0.5 day

### A2 · Publish methodology page `/methodology` (~1500 words)
- **Workstream:** A (Site) + F (Editorial)
- **Agent:** content + editor
- **Inputs:** existing model description (ELO + xG + chemistry + morale + stability + familiarity); honest description of limitations
- **Outputs:** `/en/methodology` published; linked from every fixture page; referenced from `Hit rate` tooltip
- **Acceptance:** passes editorial QA (F1); SEO meta set; CTAs to bracket + newsletter at bottom
- **Effort:** 1 day

### A3 · "Compare to consensus odds" widget per fixture
- **Workstream:** A (Site)
- **Agent:** engineer
- **Inputs:** any free odds API (e.g., The Odds API free tier — 500 req/month sufficient for 104 fixtures); consensus = median across N books
- **Outputs:** small "MODEL · 55% / CONSENSUS · 48%" strip on each match brief
- **Acceptance:** loads <200ms; falls back gracefully if API down; no clickout to bookmakers (keeps independent-fan framing)
- **Why:** instantly signals analytical seriousness without changing your positioning. Anyone who lands sideways from a betting search converts better.
- **Effort:** 1 day

### A4 · "You vs. the Oracle" shareable OG-image generator
- **Workstream:** A (Site)
- **Agent:** engineer
- **Inputs:** Bracket Predictor completion event; user's bracket vs. model's bracket
- **Outputs:** on-the-fly OG-image rendered (Next.js OG-image API or @vercel/og) with: agreement %, user rank vs. all submissions, top differences; shareable Twitter/X / WhatsApp link
- **Acceptance:** image renders <1s; shows agreement %; uses brand typography; "Read the match before it happens — kickoracle.com" footer
- **Why:** this is the single highest-leverage viral mechanic available pre-tournament
- **Effort:** 1.5 days

### F1 · Editorial QA pass on M1 + all updated copy
- **Workstream:** F
- **Agent:** editor
- **Inputs:** current voice guide (look at homepage `From the Editors` section as the canonical voice sample)
- **Outputs:** redline pass on A2, all PSEO templates from B1
- **Acceptance:** every page reads in the same magazine-editorial voice — sentence-cased, "M. RIBEIRO · LEAD ANALYST" byline pattern, "ISSUE N" framing where appropriate

---

## Week 0 — Days 4–7 (PSEO + first outreach wave)

### B1 · 12-page PSEO landing page batch (bracket cluster)
- **Workstream:** B
- **Agent:** content + SEO
- **Inputs:** existing programmatic SEO template; keyword list below; current Bracket Predictor URL
- **Keywords to claim (one page each):**
  1. `world cup 2026 bracket`
  2. `world cup 2026 bracket predictor`
  3. `world cup 2026 simulator`
  4. `world cup 2026 bracket builder`
  5. `world cup 2026 group stage predictions`
  6. `world cup 2026 group A predictions` (× 12 groups, but batch first 5: A, B, D, F, K — the marquee groups)
  7. `world cup 2026 round of 32 predictions`
  8. `world cup 2026 quarterfinal predictions`
  9. `world cup 2026 final prediction`
  10. `world cup 2026 winner odds`
  11. `world cup 2026 dark horse`
  12. `world cup 2026 host cities guide` (cross-link the existing travel pages)
- **Outputs:** 12 published pages, each with ≥1 human-authored editorial paragraph (anti-spam moat), embedded Bracket Predictor CTA, internal links to 3 relevant team dossiers
- **Acceptance:** each page passes F1; meta-titles unique; internal-link graph reviewed (no orphan pages)
- **Effort:** 1.5 days (agent-heavy)

### C1 · Journalist outreach — 20 targeted pitches
- **Workstream:** C
- **Agent:** outreach
- **Inputs:** target list (build this — see below); pitch template; Power Rankings URL + Methodology URL
- **Target list (build by hand or scrape):**
  - 5 × US soccer beat reporters (ESPN FC, The Athletic, NYT, WaPo, USA Today)
  - 5 × UK soccer journalists (Guardian, Telegraph, Times, BBC, Sky)
  - 3 × data-journalism / analytics writers (FiveThirtyEight alumni, Tableau Public personalities, Statsbomb)
  - 3 × soccer podcast hosts (Caught Offside, Football Ramble, Men in Blazers)
  - 4 × independent Substack soccer writers (≥10K subs each)
- **Pitch angle:** "Independent, non-FIFA-affiliated AI platform with 48-team analysis — embeddable widgets available, no paywall on data, happy to share methodology under NDA"
- **Outputs:** 20 personalized emails sent; CRM-style tracker (Airtable / Notion) with status; 3 follow-ups scheduled at +5 days
- **Acceptance:** each email mentions a specific previous article by the journalist (no generic blast); response rate target ≥10%
- **Effort:** 1 day for the agent, 30 min review per batch of 10 for you

### C2 · Data-journalism roundup submissions
- **Workstream:** C
- **Agent:** outreach
- **Inputs:** Power Rankings page + screenshots of best chemistry visualizations
- **Submit to:** r/dataisbeautiful, Tableau Public Featured, Observable Showcase, FlowingData tips, ChartJS examples, Information is Beautiful Awards
- **Outputs:** submission log
- **Acceptance:** 6+ submissions logged; 2+ posted publicly
- **Effort:** 0.5 day

### B2 · 48 team tactical previews — kick off the assembly line
- **Workstream:** B + F
- **Agent:** content (drafting) + editor (QA)
- **Inputs:** 48-team dossier data (chemistry, morale, stability, familiarity); recent fixtures; coach + tactical system
- **Cadence:** 8 per day × 6 days = 48 published before tournament start (parallelize the agent; sequential editor review)
- **Per page must include:**
  - Headline in KickOracle voice: e.g. "Spain: The Press Decides This One."
  - 250-word tactical preview
  - Embedded chemistry / morale / stability / familiarity bars
  - Top 3 fixtures-to-watch for that team
  - Internal link: bracket builder + relevant group page + city guide for their first match
- **Acceptance:** F1 voice check passes; each preview has a unique editorial angle (not template copy with team name substituted); SEO meta unique
- **Effort:** 6 days running in parallel with everything else

---

## Week 1–2 — Days 8–14 (wave-catching + funnel hardening)

### D1 · Newsletter swap deals — 5 partnerships
- **Workstream:** C + D
- **Agent:** outreach
- **Inputs:** Daily Briefing samples; subscriber count (42K, 4.8 rating); brand sheet
- **Target newsletters (must be ≥10K subs, soccer-adjacent):**
  - The Pitch (substack)
  - Soccer Daily (substack)
  - The Far Post
  - Set Piece Menu newsletter
  - Two US-soccer-specific (e.g., Pro Soccer USA daily)
- **Deal type:** cross-recommendation (you mention them once / week for 4 weeks; they mention you once / week for 4 weeks)
- **Outputs:** 5 signed swaps; tracking links in place; subscriber-source attribution working
- **Acceptance:** swap goes live by Day 14
- **Effort:** 1 day outreach + 2 days waiting

### E1 · WC Pass copy A/B test live on /pricing
- **Workstream:** E
- **Agent:** engineer + content
- **Inputs:** the three copy variants from `kickoracle-wc-pass-copy-ab-test.md`
- **Outputs:** /pricing page split-testing 3 variants; Mixpanel / PostHog event tracking on view + click + checkout; allocation 33/33/33
- **Acceptance:** statistical-significance dashboard set up; check daily; freeze winner by Day 21 (kickoff)
- **Effort:** 0.5 day setup + monitoring

### E2 · Paid search test — $500 budget
- **Workstream:** E
- **Agent:** paid acquisition
- **Inputs:** Google Ads account; landing pages from B1; conversion event = WC Pass or Premium purchase
- **Keywords to test:**
  - `world cup 2026 bracket predictor` (exact + phrase)
  - `world cup 2026 ai predictions`
  - `world cup 2026 group predictions`
  - `world cup 2026 dark horse`
  - `world cup 2026 fantasy bracket`
- **Outputs:** ad groups live with $100/keyword cluster cap; landing pages match search intent; CAC measurement per cluster
- **Acceptance:** ≥48hr data per cluster before scaling; report blended CAC vs. LTV assumption
- **Effort:** 1 day setup + ongoing optimization

### D2 · Daily Briefing cadence ramp
- **Workstream:** D + F
- **Agent:** content + editor
- **Inputs:** team dossier feed; fixture schedule; AI prediction shifts (model diff vs. yesterday)
- **Cadence:** Day 8 = weekly → Day 14 = 3×/week → Day 19 = daily 6am GMT
- **Each edition has:** 3 stories (form, sentiment, tactical), 1 "today's matches" block (when tournament starts), 1 Premium CTA module
- **Acceptance:** F1 voice consistency; <800 words; OG cards correct for previews
- **Effort:** 30 min/edition for editor review; agent drafts

### A5 · /pricing page heatmap + funnel instrumentation
- **Workstream:** A
- **Agent:** engineer
- **Inputs:** current /pricing page
- **Outputs:** Hotjar / Microsoft Clarity heatmap recording; funnel events for: page-view → variant-served → CTA-click → checkout-started → checkout-completed
- **Acceptance:** ≥100 sessions captured before Day 21
- **Effort:** 0.5 day

---

## Week 3 — Days 15–21 (tournament-start runway)

### D3 · Bracket-completer re-engagement email
- **Workstream:** D
- **Agent:** content + lifecycle
- **Inputs:** bracket completion event; user's predictions; model's predictions; agreement %
- **Trigger:** 24 hours after bracket completion
- **Subject lines to test:**
  - "Your bracket vs. the Oracle. We disagree on 12 picks."
  - "73% in agreement with our model. Here's where you split."
  - "[Name], your bracket is locked. One thing before kick-off."
- **Body:** show top 3 disagreements with model's reasoning teaser → "Unlock the Oracle's reasoning on all 104 matches → WC Pass"
- **Acceptance:** email goes live by Day 18; CTR target ≥8% (cold benchmark for engaged lifecycle audience)
- **Effort:** 1 day

### A6 · Live bracket leaderboard with Premium tease
- **Workstream:** A
- **Agent:** engineer
- **Inputs:** all bracket submissions; daily reconciliation against actual results
- **Outputs:** /leaderboard page; user can see their rank, top 100, friends' ranks (if invited); next to each match: "Oracle's value pick — Premium only" lock icon
- **Acceptance:** leaderboard updates within 5 min of match end; locked content has clear "unlock" CTA
- **Effort:** 1.5 days

### C3 · "Methodology in 90 seconds" video clips
- **Workstream:** C + F
- **Agent:** content + design
- **Inputs:** methodology page (A2); one piece of chemistry/morale data per clip
- **Format:** 60–90 sec vertical (TikTok / Reels / Shorts), 1 clip / day for 7 days starting Day 15
- **Outputs:** 7 clips; posted to TikTok, Instagram Reels, YouTube Shorts, X
- **Acceptance:** uses brand visual identity; opens with a hook in first 3 sec; ends with "kickoracle.com" not just a link
- **Effort:** 0.5 day/clip = 3.5 days total (agent-heavy)

---

## Week 4–8 — During tournament (retention + conversion)

### D4 · Daily Briefing every morning (EN priority, then ES + PT)
- **Workstream:** D + F
- **Agent:** content + editor
- **Inputs:** previous-day match results + Oracle hit / miss + today's fixtures
- **Cadence:** EN: 6am ET. ES: 6am Mexico City. PT: 6am São Paulo
- **The "Oracle was right / wrong" daily teardown is THE single highest-shareability content angle** — it lives at the top of every briefing
- **Acceptance:** all 3 language editions ship; Oracle teardown is honest (publish misses transparently — this builds trust faster than any other tactic)
- **Effort:** 1 hour/edition editor review; agents do the drafting; total ~3 hours/day

### E3 · Post-match conversion email to bracket players
- **Workstream:** D + E
- **Agent:** lifecycle
- **Inputs:** bracket player audience; their last completed match prediction; whether Oracle agreed/disagreed; whether they got it right
- **Trigger:** 30 min after final whistle of matches where the player had a stake
- **Subject:** "You called Brazil. So did the Oracle." OR "You missed it. The Oracle saw this coming — here's why."
- **CTA:** "Unlock the Oracle's call on tomorrow's 3 fixtures → WC Pass"
- **Acceptance:** sends within 1 hour of match end; segmented by win/loss + agreement; CTR ≥12%
- **Effort:** 1 day to build + automation

### C4 · Tactical-prediction pitch per knockout round
- **Workstream:** C
- **Agent:** outreach
- **Inputs:** one strong contrarian model output per round (e.g., "Oracle gives Morocco 32% to beat Spain; here's why")
- **Cadence:** Round of 32, Round of 16, Quarter-finals, Semi-finals, Final = 5 pitches total
- **Targets:** rotate The Athletic, Goal.com, ESPN FC, Guardian, Telegraph
- **Outputs:** 5 outbound pitches with embargo language; tracked for citation
- **Acceptance:** ≥1 major citation per round target
- **Effort:** 0.5 day/pitch

### A7 · Post-WC retention play (build during tournament, deploy Day 38)
- **Workstream:** A + D
- **Agent:** engineer + content
- **Inputs:** all bracket players; all Premium / WC Pass purchasers; all newsletter subs
- **Build:** "Now what?" sequence — Premier League previews, Champions League, WC 2030 mailing list, refer-a-friend mechanic
- **Outputs:** 5-email post-tournament sequence; Premium → club-season retention flow
- **Acceptance:** deployed Day 38 (next-day after final); retention rate target ≥35% at 30-day post-tournament
- **Effort:** 2 days during weeks 5–7

---

## Dispatcher quick-reference

If you can only run things in series for some reason, this is the priority order:

```
Day 1:  A1 → A2 draft start, F1 ready
Day 2:  A3 → A2 publish, A4 start
Day 3:  A4 ship, C1 list-build start
Day 4:  B1 first 4 pages, C1 send batch 1 (10 pitches)
Day 5:  B1 next 4, C2 submissions, B2 start (8/day)
Day 6:  B1 final 4, C1 send batch 2
Day 7:  B2 still running, D1 outreach
Day 8:  E1 A/B test live, E2 paid test live
Day 9–14: D2 ramp, B2 continues, A5 instrumentation
Day 15–21: A6 leaderboard, C3 video clips, D3 nurture
Day 22 (kickoff): freeze experiments, D4 daily mode
Day 23–60: tournament retention loop
```

## Tracking template (Airtable / Notion suggested schema)

| Task ID | Workstream | Subject | Owner agent | Status | Acceptance check | Date shipped |
|---|---|---|---|---|---|---|
| A1 | Site | Hit rate `30d` | engineer | — | renders, non-zero, linked | — |
| A2 | Site | /methodology | content + editor | — | F1 pass, CTAs in place | — |
| ... | | | | | | |

Copy this table into Airtable or Notion; tag each row with `kickoracle-sprint` so post-tournament retro is queryable.

## One thing to remember

**Speed beats polish in a 22-day window.** Ship A1–A4 in 3 days even if 80% of perfect. The hit-rate number, methodology page, odds widget, and shareable OG-image together remove the four biggest paid-conversion blockers in your funnel. After those four ship, everything else is amplification.
