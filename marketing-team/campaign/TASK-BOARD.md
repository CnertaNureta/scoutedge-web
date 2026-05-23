# Task Board — "Read the Match" · WC 2026

The executable backlog for the [`MASTER-PLAN.md`](./MASTER-PLAN.md). Organized by phase. Every
task names an **owning agent + skill**, a **founder action** (the human step the agent cannot
do), a **due date**, and a **done-when** acceptance clause.

**Status:** ⬜ not started · 🔄 in flight · ✅ done · ⏸️ parked · 🚫 blocked (see Master Plan §9).
**Priority:** P0 ship-blocker · P1 amplification · P2 experiment.
**Deliverables** land in `output/<area>/wc2026-read-the-match/` with dated filenames.

> **Reconcile at first Heartbeat.** Statuses below reflect the plan-compile date (2026-05-22).
> Several Phase 0 items are founder-execution tasks already scheduled in
> `../docs/marketing/execution-sprint-2026-05.md` (the A–L runbook) — verify their real status
> against that runbook and against `context/memory/` before starting work, and update this board.

---

## ▶ THIS WEEK — May 22–28 (Phase 0 close + AMA)

The immediate sprint. Pulls the live Phase 0 rows to the top. Full detail in the Phase 0 table.

| Do today / next | Task | Owner |
|---|---|---|
| 🔄 Finish & verify | P0-13 Beehiiv welcome drip (5 emails) | `@content-creator` |
| 🔄 Refresh copy | P0-14 Reddit launch posts · P0-15 YouTube DMs · P0-16 podcast pitches | `@content-creator` |
| ⬜ Produce today | P0-17 Local-media pitches ×10 · P0-11 SEO quick-wins audit | `@content-creator` · `@campaign-strategist` |
| ⬜ Produce by 5/23 | P0-01 Methodology page · P0-18 Peec.ai query list · P0-19 GA4 event spec | `@content-creator` · `@market-researcher` · `@data-analyst` |
| ⬜ Produce by 5/25 | P0-20 AMA mod outreach → P0-21 AMA run on **5/28** | `@content-creator` |
| ⬜ Produce by 5/26–27 | P0-05 PSEO ×12 · P0-07 /pricing A/B variants · P0-08 press kit | `@market-researcher` · `@content-creator` · `@creative-designer` |
| 🔄 Template ready · run from 5/24 | P0-06 48 team previews — template + runbook + Argentina example + social kit done; 47 on the 8/day line | `@content-creator` |

**Recovery rule** (from the execution sprint): if a checkpoint slips ≥48h, drop lowest-ROI first
— order: P0-17 (local media) → P0-16 (podcasts) → P0-15 (YouTube) → P0-14b (r/FantasyPL).
**Never drop** P0-13 (drip), P0-19 (GA4), P0-21 (AMA).

---

## Phase 0 — "Build the Stage" · May 21–28

*Goal: clear conversion blockers, ship authority artifacts, ignite PSEO.* All P0 unless noted.

| ID | Task — *done-when* | Owner · Skill | Founder action | Due | Status |
|---|---|---|---|---|---|
| P0-01 | **Methodology page** (`/methodology`, ~1,500w). *Done: on-voice page in `output/content/`, leads with M1, explains the model, spec'd to link from every brief.* Adapt `../kickoracle-methodology-page.md`. | `@content-creator` · `blog-writer` | Ship to site | May 23 | ⬜ |
| P0-02 | **`Hit rate · 30d` block microcopy.** *Done: label + tooltip copy ("what this number means") in `output/content/`.* | `@content-creator` · `social-content` | Eng wires the data + ships | May 23 | ⬜ |
| P0-03 | **Consensus-odds widget copy + UX note.** *Done: "compare to bookmaker" label copy + placement spec.* | `@campaign-strategist` · `seo-schema-audit` | Eng builds widget | May 24 | ⬜ |
| P0-04 | **"You vs. Oracle" OG share-card** (M4). *Done: share-card template + spec in `output/ads/`, bracket-completion variant.* | `@creative-designer` · `social-creative` | Eng wires the generator | May 24 | ⬜ |
| P0-05 | **PSEO bracket-cluster pages ×12.** *Done: keyword map + 12 pages in `output/content/`, each ≥1 human-voiced paragraph (R3), each links to `/bracket`.* Targets: `world cup 2026 bracket / predictor / simulator`, group + country variants. | `@market-researcher` · `keyword-research` → `@content-creator` · `blog-writer` | Publish + submit to GSC | May 26 | ⬜ |
| P0-06 | **48 team tactical previews** (batch). *Done: previews in `output/content/`, 8/day cadence from 5/24, each linking to the bracket builder.* **2026-05-22:** template + production runbook + Argentina worked example + squad-announcement social react kit shipped to `output/content/` & `output/social/wc2026-read-the-match/`. 47 previews remain on the 8/day line. | `@content-creator` · `blog-writer` | Publish daily from 5/24; fire the social react ≤1h per squad drop | May 24 → Jun 3 | 🔄 |
| P0-07 | **/pricing A/B copy variants ×3.** *Done: 3 finalized variants in `output/content/` from `../kickoracle-wc-pass-copy-ab-test.md`, on-voice, $39.99 anchored.* | `@content-creator` · `blog-writer` | Wire the A/B test | May 27 | ⬜ |
| P0-08 | **Press kit** (PDF + URL). *Done: media kit in `output/ads/` — positioning, proof points, embeddable Power Rankings widget, founder bio.* | `@creative-designer` + `@content-creator` | Host the kit | May 27 | ⬜ |
| P0-09 | **20-journalist pitch list + custom emails.** *Done: target list in `output/research/` + 20 personalized pitches (M3+M2) in `output/content/`.* | `@market-researcher` → `@content-creator` · `outreach-pitch` | Send wave 1 (10) | May 24 | ⬜ |
| P0-10 | **Data-journalism roundup submissions ×6.** *Done: 6 submission pitches (Power Rankings angle) for r/dataisbeautiful, FlowingData, Observable, Tableau Public + 2.* | `@content-creator` · `outreach-pitch` | Submit | May 25 | ⬜ |
| P0-11 | **SEO quick-wins audit.** *Done: prioritized fix spec in `output/reports/` — localized sitemap, OG-locale bug, breadcrumbs + `BreadcrumbList`, `SoftwareApplication` schema.* From `../docs/marketing/schema-audit.md` + `../kickoracle-seo-quickwins-tasks.md`. | `@campaign-strategist` · `seo-schema-audit` | Eng ships the fixes | May 23 | ⬜ |
| P0-12 | **Newsletter swap outreach ×5.** *Done: 5 swap pitches to ≥10K-sub soccer/travel newsletters in `output/content/`.* | `@content-creator` · `outreach-pitch` | Send | May 25 | ⬜ |
| P0-13 | **(Sprint F) Beehiiv welcome drip ×5.** *Done: 5 emails verified/refreshed against `../docs/marketing/drafts/welcome-email-sequence.md`, current stats, UTM template applied.* | `@content-creator` · `email-sequence` | Paste into Beehiiv automation, QA-send | May 22 | 🔄 |
| P0-14 | **(Sprint A) Reddit launch posts** r/soccer + r/FantasyPL. *Done: copy refreshed from `../docs/marketing/launch-promo-playbook.md` §1A/§1B with current model numbers, placeholders filled.* | `@content-creator` · `social-content` | Post (personal account, link in stickied comment only) | May 22 | 🔄 |
| P0-15 | **(Sprint B) YouTube creator DMs ×10.** *Done: 10 personalized DMs from `outreach-templates.md` §1, each with a recent-video reference.* | `@content-creator` · `outreach-pitch` | Send DMs, track in a sheet | May 22 | 🔄 |
| P0-16 | **(Sprint C) Podcast pitches ×5.** *Done: 5 pitches (Men in Blazers, Athletic FC, Tifo, Totally Football, Football Weekly), each with the 3 data punch-bullets.* | `@content-creator` · `outreach-pitch` | Send same day | May 22 | 🔄 |
| P0-17 | **(Sprint D) Local-media pitches ×10.** *Done: 10 locale pitches (pt-BR, es-MX, es-ES, ja, ko, fr, de, it, ar, nl), each in the local language, linking the localized national-team dossier.* | `@content-creator` · `outreach-pitch` | Send via football desks | May 22 | ⬜ |
| P0-18 | **(Sprint E) Peec.ai tracked-query list.** *Done: 30–50 query seed list in `output/research/` (English head-terms + per-host-city + top teams/players).* | `@market-researcher` · `keyword-research` | Sign up ($49/mo), seed queries | May 23 | ⬜ |
| P0-19 | **(Sprint G) GA4 instrumentation spec.** *Done: spec in `output/reports/` — 6 conversion events (`newsletter_signup`, `push_optin_granted`, `prediction_made`, `bracket_completed`, `pwa_install_accepted`, `share_card_generated`) + UTM persistence rules.* | `@data-analyst` · `data-dashboard` | Hand GA4 ID to eng; eng implements; resubmit sitemap to GSC | May 23 | ⬜ |
| P0-20 | **(Sprint J.1) Reddit AMA mod outreach.** *Done: modmail copy for r/soccer + r/worldcup from `outreach-templates.md` §4.* | `@content-creator` · `outreach-pitch` | Modmail both subs | May 25 | ⬜ |
| P0-21 | **(Sprint J.2) Reddit AMA execution support.** *Done: AMA OP + stickied comment + 15-Q&A bank refreshed with current `/accuracy` numbers (`reddit-ama-prep.md`).* | `@content-creator` · `outreach-pitch` | Run the AMA 5/28 (~4h in-thread) | May 28 | ⬜ |

---

## Phase 1 — "Opening Ceremony" · May 29 – Jun 11

*Goal: peak pre-tournament wave; bracket completions; paid-acquisition test.*

| ID | Task — *done-when* | Owner · Skill | Founder action | Due | P | Status |
|---|---|---|---|---|---|---|
| P1-01 | **Phase 1 brief.** *Done: `campaign-brief` for the pre-kickoff wave in `output/research/` — sub-campaigns, delegation table.* | `@campaign-strategist` · `campaign-brief` | Approve the brief | May 29 | P0 | ⬜ |
| P1-02 | **Paid-search ad copy.** *Done: Google Search ad sets for the bracket cluster (M2 volume + M4 intent) in `output/ads/`.* | `@content-creator` · `social-content` | Launch $500/cluster test, measure CAC | May 29 | P1 | ⬜ |
| P1-03 | **Daily Briefing daily-mode template.** *Done: the ramped template (1 paragraph + 1 prediction + 1 link) for the weekly→3×→daily ramp.* | `@content-creator` · `email-sequence` | Set Beehiiv cadence | Jun 1 | P0 | ⬜ |
| P1-04 | **Founder X content batches** (3/day). *Done: weekly batch of X posts/threads in `output/social/`, leaning on chemistry data + model misses.* | `@content-creator` · `social-content` | Post / schedule | weekly | P1 | ⬜ |
| P1-05 | **"Oracle's pre-tournament call"** flagship piece + press hook. *Done: the call piece in `output/content/` + a press-pitch angle.* | `@content-creator` + `@data-analyst` | Pitch to press | Jun 4 | P1 | ⬜ |
| P1-06 | **Newsletter swap go-live copy.** *Done: cross-rec blurbs for the 5 confirmed swaps in `output/content/`.* | `@content-creator` · `email-sequence` | Coordinate swap dates | Jun 1 | P1 | ⬜ |
| P1-07 | **"You vs. Oracle" share-campaign creatives.** *Done: paid-promote creative set (M4) in `output/ads/`.* | `@creative-designer` · `social-creative` | Promote on X | Jun 1 | P1 | ⬜ |
| P1-08 | **48-team preview wrap + group-page reviews.** *Done: final previews complete, group pages reviewed/refreshed.* | `@content-creator` · `blog-writer` | Publish | Jun 8 | P1 | ⬜ |
| P1-09 | **Tier-1 daily-desk pitch** ("AI vs. consensus"). *Done: pitch + data chart for The Athletic / ESPN FC daily desks.* | `@content-creator` · `outreach-pitch` + `@data-analyst` | Send | Jun 5 | P1 | ⬜ |
| P1-10 | **"100 hours to kickoff" countdown campaign.** *Done: countdown content set (email + social + on-site copy) in `output/`.* | `@content-creator` + `@creative-designer` | Launch | Jun 7 | P1 | ⬜ |
| P1-11 | **Day −1 "Set your bracket" blast.** *Done: the kickoff-eve email ("closes at kickoff") in `output/content/`.* | `@content-creator` · `email-sequence` | Schedule send | Jun 9 | P0 | ⬜ |
| P1-12 | **Kickoff pre-flight.** *Done: tournament-window X auto-post templates loaded; all crons (daily-briefing, weekly-brief, intelligence) verified green; smoke test passed.* | `@content-creator` · `social-content` | Verify crons, run smoke | Jun 10 | P0 | ⬜ |
| P1-13 | **Phase 2 brief.** *Done: `campaign-brief` for the in-tournament daily ops in `output/research/`.* | `@campaign-strategist` · `campaign-brief` | Approve | Jun 8 | P0 | ⬜ |

---

## Phase 2 — "Daily Mode" · Group Stage · Jun 11 – 27

*Goal: retention; bracket-completer → paid conversion; viral teardowns.* Recurring tasks repeat
on the cadence shown — produce once as a template, then run it.

| ID | Task — *done-when* | Owner · Skill | Founder action | Cadence | Status |
|---|---|---|---|---|---|
| P2-01 | **Daily Briefing** 6am EN → ES → PT. *Done: each day's brief shipped, on-voice, model misses included honestly.* | `@content-creator` · `email-sequence` | Review + send | daily | ⬜ |
| P2-02 | **Post-match auto-tweet** hit/miss + share card. *Done: result tweet + OG share card within 15 min of full-time.* | `@content-creator` · `social-content` + `@creative-designer` · `social-creative` | Approve auto-posts | per match | ⬜ |
| P2-03 | **"Oracle was right / wrong" teardown.** *Done: the evening teardown post — the campaign's highest-shareability format.* | `@content-creator` + `@data-analyst` | Post | daily (eve) | ⬜ |
| P2-04 | **24h re-engagement email** to bracket-completers. *Done: the "your bracket vs. the Oracle" automation built + on-voice.* | `@content-creator` · `email-sequence` | Eng wires the trigger | once → auto | ⬜ |
| P2-05 | **30-min post-match conversion email** automation. *Done: the post-match email to bracket players with a stake in that match (peak-intent ask).* | `@content-creator` · `email-sequence` | Eng wires the trigger | once → auto | ⬜ |
| P2-06 | **Live leaderboard page.** *Done: leaderboard page with the "Premium-only insights" tease in `output/pages/`.* | `@creative-designer` · `landing-page` | Eng ships | once · by Jun 13 | ⬜ |
| P2-07 | **Monday power-ranking refresh.** *Done: group-stage power ranking refreshed + a citable summary.* | `@data-analyst` | — | weekly Mon | ⬜ |
| P2-08 | **Friday week-in-review newsletter.** *Done: the deeper analytical piece (separate from the daily brief).* | `@content-creator` · `email-sequence` | Send | weekly Fri | ⬜ |
| P2-09 | **Weekly campaign report.** *Done: `campaign-report` against the Master Plan §6 KPIs in `output/reports/`.* | `@data-analyst` · `campaign-report` | Read, decide kill/double | weekly Fri | ⬜ |
| P2-10 | **Live KPI dashboard.** *Done: self-contained HTML dashboard (conversions, subs, /pricing, bracket completions) in `output/reports/`.* | `@data-analyst` · `data-dashboard` | — | once · by Jun 13 | ⬜ |
| P2-11 | **"Methodology in 90 sec" video scripts ×7.** *Done: 7 short-video scripts + storyboards for the upset-driven social engine.* | `@content-creator` · `social-content` + `@creative-designer` | Film / commission editor | Phase 2 | P2 ⬜ |
| P2-12 | **Podcast guest prep.** *Done: talking-points + 3 data bullets per booked spot.* | `@content-creator` | Appear on the pods | Wed weekly | ⬜ |

---

## Phase 3 — "Drama Mode" · Knockouts · Jun 28 – Jul 19

*Goal: contrarian PR moments; paid-acquisition bursts.* P3-01→04 run **once per round** —
R32 → R16 → QF → SF → Final. Produce the template once; rerun per round.

| ID | Task — *done-when* | Owner · Skill | Founder action | Cadence | Status |
|---|---|---|---|---|---|
| P3-01 | **Contrarian-pick tier-1 pitch** (48h before each round). *Done: a contrarian-pick pitch + data to one rotating outlet — Athletic, ESPN, Guardian, Sky, BBC.* | `@content-creator` · `outreach-pitch` + `@data-analyst` | Send | per round ×5 | ⬜ |
| P3-02 | **"Oracle's call for round X" newsletter feature** (24h before). *Done: the round feature in the Daily Briefing + a paid-promo cut.* | `@content-creator` · `email-sequence` | Send | per round ×5 | ⬜ |
| P3-03 | **Live X coverage + result OG-image posts.** *Done: real-time round coverage with result-driven share cards.* | `@content-creator` · `social-content` + `@creative-designer` | Post live | per round ×5 | ⬜ |
| P3-04 | **"What the Oracle saw / missed" teardown** (24h after). *Done: the written teardown + a video clip.* | `@content-creator` + `@data-analyst` | Post | per round ×5 | ⬜ |
| P3-05 | **Per-round paid push** ($300). *Done: refreshed ad copy on the top-performing Phase 1 keywords.* | `@content-creator` · `social-content` | Launch the $300 push | per round ×5 | ⬜ |
| P3-06 | **"Predict the Final" bracket challenge** + promo. *Done: the final-week bracket challenge + paid-promo creatives.* | `@content-creator` + `@creative-designer` | Promote | Jul 13–17 | ⬜ |
| P3-07 | **Final-day** all-hands tweetstorm + "Oracle's final call" newsletter. *Done: the final-day live X plan + the final newsletter.* | `@content-creator` · `social-content` + `email-sequence` | Run final-day | Jul 19 | ⬜ |
| P3-08 | **Phase 4 brief.** *Done: `campaign-brief` for the post-tournament retention pivot.* | `@campaign-strategist` · `campaign-brief` | Approve | Jul 15 | ⬜ |

---

## Phase 4 — "Continuation" · Jul 20 – 26

*Goal: post-tournament retention; carry momentum into the club season.* **Founder takes a 48h
decompression before retention work begins** (Master Plan R4).

| ID | Task — *done-when* | Owner · Skill | Founder action | Due | Status |
|---|---|---|---|---|---|
| P4-01 | **"The Oracle: a 38-day teardown"** transparency report. *Done: the full hit/miss + calibration report in `output/reports/`, also cut for site + email.* | `@data-analyst` · `campaign-report` + `@content-creator` | Publish | Jul 21 | ⬜ |
| P4-02 | **Press follow-up** — "how well did our model do?" *Done: the model-performance pitch (Athletic / FiveThirtyEight data-feature angle).* | `@content-creator` · `outreach-pitch` | Send | Jul 22 | ⬜ |
| P4-03 | **"What's next" retention email.** *Done: the nurture email — Premier League previews, Champions League, WC 2030.* | `@content-creator` · `email-sequence` | Send | Jul 23 | ⬜ |
| P4-04 | **Refer-a-friend campaign** launch. *Done: the referral mechanic copy + creatives in `output/`.* | `@content-creator` + `@creative-designer` | Launch | Jul 24 | ⬜ |
| P4-05 | **Post-WC retention list** + club-football pivot content. *Done: the 25K retention list segmented; first club-season content queued.* | `@content-creator` · `email-sequence` | — | Jul 24 | ⬜ |
| P4-06 | **Campaign-close retrospective** + final report. *Done: final `campaign-report` vs. all §6 KPIs; learnings logged; next-tournament playbook noted.* | `@data-analyst` · `campaign-report` + root session | Review | Jul 26 | ⬜ |

---

## Cross-sell bridge — Tournament Pass → Scout Pass

The bridge metric that lifts this campaign above the fan-only ceiling (target: 150 Scout seats).
Runs Phase 2–4, peaks in Phase 3 as the pro tail self-identifies. The standalone Scout Pass
campaign is **out of scope** — see `../kickoracle-dual-funnel-strategy.md` §5.

| ID | Task — *done-when* | Owner · Skill | Founder action | Due | Status |
|---|---|---|---|---|---|
| X-01 | **Cross-sell sequence** — the email / in-app ask shown to qualified Tournament Pass buyers. *Done: the sequence in `output/content/` keyed to pro-tail signals.* | `@content-creator` · `email-sequence` | — | Jun 20 | 🚫 blocked on §9.3 (credit vs. full price) |
| X-02 | **Scout Pass cross-sell landing section.** *Done: the cross-sell section / page in `output/pages/`.* | `@creative-designer` · `landing-page` | Eng ships | Jun 25 | 🚫 blocked on §9.3 |
| X-03 | **Cross-sell conversion tracking.** *Done: the Tournament→Scout funnel instrumented in the KPI dashboard.* | `@data-analyst` · `data-dashboard` | — | Jun 25 | ⬜ |

---

## Standing recurring cadence

Run every week regardless of phase — see `sop/weekly-cadence.md` for the day-by-day rhythm.

| When | What | Owner |
|---|---|---|
| Monday | Heartbeat → confirm the week's priority against this board; competitor/trend scan if needed | `@campaign-strategist` · `@market-researcher` |
| Tue–Wed | Produce the week's content + creatives | `@content-creator` · `@creative-designer` |
| Thursday | Borrowed-channel outreach; any SEO/schema check due | `@content-creator` · `@campaign-strategist` |
| Friday | Weekly `campaign-report` vs. §6 KPIs; log the week to `context/memory/`; learnings | `@data-analyst` |
| Daily (in-tournament) | The four-number founder snapshot: conversions · subs · /pricing visits · outreach replies | root session |

---

## Parked — acknowledged, not scheduled

| ID | Item | Why parked / trigger to revive |
|---|---|---|
| ⏸️ I | **TikTok / Reels organic filming** | A solo founder can't sustain daily verticals at a 2–3 hr/day budget. **Trigger:** if a podcast appearance airs by ~Jun 8, hire a freelance editor ($50–100) to cut 5 reels from that audio (covers P2-11). |
| ⏸️ L | **FIFA logo / wordmark legal opinion** | Current copy uses "World Cup 2026" descriptively — standard fair-use posture. **Action:** a 1-hour task — email a sports-law specialist for a one-page opinion (~£500–1,500). **Trigger:** escalate immediately on any takedown / C&D; remove the contested asset within 24h. |
| ✅ K | **Pro pricing decision** | Resolved — Tournament Pass $39.99 / Scout Pass $39 (Master Plan §0). Confirm and update `MEMORY.md` (§9.1). |
