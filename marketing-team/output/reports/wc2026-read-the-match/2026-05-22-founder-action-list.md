# Founder follow-up actions · Sprint dispatch 2026-05-22

Source plan: `../../../../../marketing plan/kickoracle-sprint-agent-tasks.md`
Companion campaign board: `../../../../campaign/TASK-BOARD.md`

> **What this is.** Every task in the 22-day sprint plan that **only Jenny can do** — site/engineering work, sending/posting from owned accounts, paid spend, and approvals. Anything the agent team can produce (copy, lists, drafts, specs) is dispatched separately and will land in `output/`.

> **Convention.** ⏱️ = blocks ship. 💸 = costs money. 🧑‍💻 = engineering (Next.js / Supabase). 📨 = founder-account send. ✅ = approval-only.

---

## ▶ This week (May 22–28) — the ones blocking conversions today

### Day 1–3 critical path (proof + trust unblockers)

| ID | Action | Type | Notes |
|---|---|---|---|
| **A1** | Wire `Hit rate · 30d` number into homepage | ⏱️🧑‍💻 | Source = last 30 days of backtests from any league with predictions. Render number + link the existing methodology tooltip to `/methodology` (which the A2 agent is drafting now). **#1 paid-conversion blocker.** |
| **A2** | Publish `/methodology` to the live site | ⏱️🧑‍💻 | Agent will deliver the draft to `output/content/wc2026-read-the-match/2026-05-22-methodology-page.md`. You review (F1), then ship to `/en/methodology`. Link it from every fixture page + the hit-rate tooltip. |
| **A3** | Build the **consensus-odds widget** on fixture pages | ⏱️🧑‍💻💸 | Agent delivers microcopy + spec to `output/ads/wc2026-read-the-match/2026-05-22-A3-A4-spec.md`. **You:** sign up for The Odds API free tier (500 req/mo is enough for 104 fixtures), implement, and ship. Acceptance is in the spec. |
| **A4** | Build the **You-vs-Oracle OG share-card** generator | ⏱️🧑‍💻 | Agent delivers the spec to the same file as A3. Implementation = Next.js OG-image API or `@vercel/og`. Wire to the bracket-completion event. |
| **P0-13** | **Beehiiv welcome drip** — paste & QA-send | 📨 | Agent task already in flight via TASK-BOARD.md. You paste into Beehiiv automation and QA-send to yourself once the 5 emails are refreshed. |
| **P0-14** | Post the **Reddit launch posts** to r/soccer + r/FantasyPL | 📨 | From your personal Reddit account; KickOracle link in stickied comment only (Reddit's etiquette). |
| **P0-15** | Send **10 YouTube creator DMs** | 📨 | Agent drafts (task P0-15). You send from your YT account, track in a sheet. |
| **P0-16** | Send **5 podcast pitches** | 📨 | Same pattern: agent drafts, you send. |

### Day 4–7 (PSEO + first outreach wave)

| ID | Action | Type | Notes |
|---|---|---|---|
| **C1 / P0-09** | Send **wave 1** of the 20-journalist outreach | 📨 | Agent is producing the list + 20 pitches now. **Founder verification step:** confirm each email + the personalization hook line. The agent flags any row it can't verify with `⚠️ founder-verify`. Send 10 of the 20 by **May 24**, the rest **May 25**. Track replies in Airtable / Notion. |
| **C2 / P0-10** | **Submit** the 6 data-journalism roundup submissions | 📨 | Agent will draft these in a follow-on batch. You click submit on Reddit (`r/dataisbeautiful`), FlowingData, Observable, Tableau Public, ChartJS examples, Information is Beautiful Awards. |
| **B1 / P0-05** | **Publish** the 12 PSEO landing pages | ⏱️🧑‍💻 | Agent will draft the 12 pages in a follow-on batch (next dispatch — flag if you want it now). You ship them, submit the sitemap to GSC, run a 24h indexation check. |
| **D1 / P0-12** | Send the **5 newsletter swap pitches** | 📨 | Agent will draft the pitches. You send from your founder account and coordinate the swap dates (4-week cross-rec). |
| **F1** | **Editorial QA** the A2 page + the PSEO B1 templates | ✅ | You can either do this yourself or kick off a follow-on agent pass — flag your preference. Acceptance is voice-consistency vs. `brand-context/voice-profile.md`. |
| **B2 / P0-06** | **Publish** 8 team tactical previews per day, May 24 → Jun 3 | ⏱️🧑‍💻 | Agent batches drafts (next dispatch). You ship 8/day. Total 48 teams. |
| **P0-11** | **Ship** the SEO quick-wins audit fixes | ⏱️🧑‍💻 | Agent will produce the prioritized fix spec (P0-11 in board). You ship the fixes: localized sitemap, OG-locale bug, breadcrumbs + `BreadcrumbList`, `SoftwareApplication` schema. |
| **P0-18** | **Sign up for Peec.ai** ($49/mo) + seed queries | 💸📨 | Agent produces the 30–50 query seed list. You create the account and paste them in. |
| **P0-19** | Pass the **GA4 event spec** to eng (or implement yourself) | 🧑‍💻 | Agent produces the spec — 6 conversion events. Implement, then resubmit sitemap to GSC. |
| **P0-20** | **Modmail** r/soccer + r/worldcup for the AMA | 📨 | Agent drafts the modmail copy. You send from your Reddit account. |
| **P0-21** | **Run the Reddit AMA** May 28 (~4h in-thread) | 📨 | Agent refreshes the OP + stickied comment + 15-Q&A bank with current `/accuracy` numbers. You go live ~4h answering. |

---

## Week 1–2 (May 29 – Jun 11) — wave-catching + funnel hardening

| ID | Action | Type | Notes |
|---|---|---|---|
| **E1 / P0-07** | **Wire & launch** the /pricing A/B test (3 variants, 33/33/33) | 🧑‍💻 | Agent is finalizing the 3 variants now. Implementation = your call between PostHog, Optimizely, or a homegrown Mixpanel split. Freeze the winner by **Jun 11** (kickoff). |
| **E2** | **Launch** Google Ads paid-search test ($500 total budget) | 💸📨🧑‍💻 | Agent can draft ad copy (next dispatch). You launch in Google Ads, $100/keyword cluster cap, track CAC per cluster. |
| **A5** | **Set up Hotjar / Microsoft Clarity** on /pricing | 🧑‍💻💸 | Heatmap + funnel events: page-view → variant-served → CTA-click → checkout-started → checkout-completed. Need ≥100 sessions before kickoff. Clarity is free; Hotjar Business is ~$32/mo. |
| **D2** | **Set Beehiiv cadence**: weekly → 3×/wk (Jun 1) → daily 6am ET (Jun 10) | ✅📨 | Agent produces the daily template. You set the schedule in Beehiiv and review each send. |
| **P1-09** | **Send** the tier-1 daily-desk pitch ("AI vs. consensus") | 📨 | Agent drafts. You send to Athletic / ESPN FC. |
| **P1-02** | **Launch** $500/cluster Google Search test | 💸📨 | Agent provides ad-set copy. You launch and monitor CAC. |
| **P1-12** | **Kickoff pre-flight** (Jun 10) — verify all crons green + run smoke test | 🧑‍💻 | daily-briefing cron · weekly-brief cron · intelligence cron. You verify. |

---

## Week 3 (Jun 11 – Jun 27) — Group Stage daily ops

| ID | Action | Type | Notes |
|---|---|---|---|
| **D3** | **Wire** the 24h post-bracket re-engagement email automation | 🧑‍💻 | Agent drafts the email + subject-line tests. You wire the trigger in Beehiiv (or whatever lifecycle tool is current) and QA the agreement-% data path. |
| **A6** | **Build** the live bracket leaderboard | 🧑‍💻 | Agent provides Premium-tease microcopy. You build the page. Must update <5 min after each full-time. |
| **C3** | **Film / commission** the 7 "Methodology in 90 sec" video clips | 💸 (if hiring editor) 📨 | Agent provides 7 scripts + storyboards. You either film yourself or hire a freelance editor ($50–100/clip from a podcast guesting if the AMA generates audio). |
| **P2-02** | **Approve** post-match auto-tweets + share cards | ✅ | Agent produces the templates. You approve the live auto-posts (15-min SLA after full-time). |
| **P2-04 / E3** | **Wire** the 30-min post-match conversion email automation | 🧑‍💻 | Agent drafts the email. You wire the trigger (segment = bracket players with a stake in that match). |
| **P2-06** | **Ship** the live leaderboard page | 🧑‍💻 | Same as A6. |
| **P2-12** | **Appear on** booked podcasts (Wed weekly) | 📨 | Agent preps talking-points + 3 data bullets per spot. You record. |

---

## Week 4–6 (Jun 28 – Jul 26) — Knockouts + post-tournament

| ID | Action | Type | Notes |
|---|---|---|---|
| **C4 / P3-01** | **Send** 1 contrarian-pick pitch per round (5 total: R32, R16, QF, SF, Final) | 📨 | Agent drafts each, 48h before the round. You send. |
| **P3-05** | **Launch** the per-round $300 paid push | 💸📨 | 5 rounds × $300 = $1,500 spend. Agent refreshes copy on top-performing Phase 1 keywords. |
| **P3-07** | **Run final-day** all-hands tweetstorm (Jul 19) | 📨 | Agent plans the schedule. You run it live. |
| **A7 / P4-04** | **Launch** refer-a-friend campaign (Jul 24) | 🧑‍💻📨 | Agent provides the mechanic copy + creatives. You build the referral plumbing. |
| **P4-01** | **Publish** the "38-day Oracle teardown" transparency report (Jul 21) | 🧑‍💻📨 | Agent + data-analyst produce the report. You publish on /blog + email blast. |

---

## Standing weekly cadence (every week regardless of phase)

| When | What | Who acts |
|---|---|---|
| **Monday morning** | Run the marketing-team Heartbeat (this session). Confirm the week's priority on TASK-BOARD.md `▶ THIS WEEK`. | You (5 min) |
| **Tue–Wed** | Review + approve the week's content + creatives queued in `output/` | You |
| **Thursday** | Borrowed-channel sends (pitches, swaps, DMs) | You |
| **Friday** | Read the weekly `campaign-report` from `@data-analyst`. Decide: kill / double / hold for each active experiment. | You |
| **Daily (in-tournament)** | The four-number snapshot: conversions · subs · /pricing visits · outreach replies. ~5 min. | You |

---

## Open strategic decisions (waiting on you)

These block specific tasks. From `context/MEMORY.md` §9 and TASK-BOARD.md §9:

1. **Refund policy on the Tournament Pass** — needed for E1 /pricing variants (footer microcopy). Agent will use a `[founder: refund policy?]` placeholder until you decide.
2. **Native-editorial cutoff confirmation** — current default: EN + ES (LATAM) + PT (BR). Other 16 locales stay auto-translated. Confirm so we don't over-invest.
3. **"The Oracle's top-3 value picks"** — should we test this as the lead paywalled feature, or stay with the broader "all 104 matches" framing? Decide before kickoff so Premium copy can lock.
4. **Cross-sell sequence pricing** (TASK-BOARD X-01/X-02): credit vs. full price on the Tournament Pass → Scout Pass upgrade. Blocks Phase 2 cross-sell launch.

---

## What's running in agent-land right now (dispatched 2026-05-22)

| Sprint ID | Output path (when done) | Owner |
|---|---|---|
| A2 | `output/content/wc2026-read-the-match/2026-05-22-methodology-page.md` | @content-creator |
| A3+A4 | `output/ads/wc2026-read-the-match/2026-05-22-A3-A4-spec.md` | @creative-designer + @campaign-strategist |
| C1 | `output/research/.../journalist-target-list.md` + `output/content/.../journalist-pitches-20.md` | @market-researcher → @content-creator |
| E1 | `output/content/wc2026-read-the-match/2026-05-22-pricing-ab-variants.md` | @content-creator |

## Next agent dispatch (queued, flag if you want it now)

- **B1 PSEO ×12** — the bracket-cluster landing-page batch. Heavy task; needs the keyword map first. Hold for your go-ahead.
- **B2 batch 1 of 48 team previews** — 8 marquee teams (Argentina, Brazil, France, Spain, England, Germany, Portugal, USA). Hold for your go-ahead.
- **P0-11 SEO quick-wins audit** — `@campaign-strategist` reads `schema-audit.md` + `seo-quickwins-tasks.md`, outputs the prioritized fix spec. Cheap; run by default.
- **P0-18 Peec.ai seed-query list** — `@market-researcher` produces the 30–50 query list. Cheap.
- **P0-19 GA4 instrumentation spec** — `@data-analyst` produces the 6-event spec.
- **P0-20 / P0-21 AMA package** — modmail copy + AMA OP + 15-Q&A bank.

Tell me which of the queued ones to dispatch next, or "all queued" to fire them in a second parallel batch.
