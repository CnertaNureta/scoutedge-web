# Plan: A–L Marketing Execution Sprint (2026-05-20 → 2026-06-11)

## Context

ScoutEdge/KickOracle has 22 days to World Cup 2026 kickoff (Jun 11, 2026). Most code-side marketing infrastructure has shipped to `migration-main` and is queued in MR !19: exit-intent popup, push-opt-in banner, daily-briefing GH Action, format-explained long-tail blog, 5-email welcome sequence drafts, Reddit AMA prep, YouTube/podcast/local-media outreach templates. The execution layer — actually pasting, posting, signing up, scheduling, DMing — is owned by Jenny and currently 10/12 items show ⏳.

This plan turns those 10 ⏳ items into a 3-week dated runbook keyed to a 2–3 hr/day budget. Outcome by 2026-06-11: every Owned/Rented/Borrowed channel from `docs/marketing/marketing-plan.md` §3 is actively producing or scheduled, conversion instrumentation is live, and the Reddit AMA on 5/28 has happened with a publishable Q&A trail.

**Confirmed prerequisites (from intake)**:
- Beehiiv account + audience: ✅ live
- GA4 property + measurement ID: ✅ exists (need the ID handed to Claude to wire instrumentation)
- GSC verified for kickoracle.com: ✅ done (just need sitemap resubmit)
- X @KickOracle + Reddit personal account with karma: ✅ ready
- Time budget: 2–3 hr/day, 21 days remaining

**Out of scope** (parked or skipped):
- I. TikTok/Reels filming — separate decision per `social-templates.md`; if 4 hrs/day were available it'd fit, at 2–3 hrs/day it's deferred
- K. Pro pricing decision — resolved via Scout Pass / Season Pass / Plan ABCD (already in `migration-main`)
- L. FIFA legal — parked as risk item; suggested action included but not scheduled

---

## The 3-week schedule (calendar view)

| Day | Date | Window | Items | Hours |
|---|---|---|---|---|
| 1 | Tue **5/20** | Today | F (Beehiiv paste) · GSC resubmit · A.1 (r/soccer post) | 2.5 |
| 2 | Wed 5/21 | Week 1 | B (YouTube DMs ×10) · C (Podcast pitches ×5) | 2.5 |
| 3 | Thu 5/22 | Week 1 | D (Local media ×10) · A.2 (r/FantasyPL post) | 2.5 |
| 4 | Fri 5/23 | Week 1 | E (Peec.ai signup) · G (hand GA4 ID to Claude) · reply triage | 2 |
| 5 | Sat 5/24 | Week 1 | Buffer · follow-ups on B/C/D non-responses | 1 |
| 6 | Sun 5/25 | Week 1 | J.1 (DM r/soccer mods for 5/28 AMA) · AMA dry-run read | 1.5 |
| 7 | Mon 5/26 | Week 1 | Mod follow-up if quiet · refresh AMA stats from `/accuracy` | 1 |
| 8 | Tue 5/27 | Week 2 | AMA dress rehearsal · final pre-AMA grep for stale numbers | 2 |
| 9 | Wed **5/28** | Week 2 | **J.2 (Reddit AMA — 4 h in-thread)** | 4–5 |
| 10–11 | 5/29–30 | Week 2 | AMA after-action thread · country-sub crossposts (r/Brasil, r/argentina) | 2 + 2 |
| 12 | Fri 5/31 | Week 2 | Squad-announcement reaction posts (peak window: 5/14–6/1) | 2 |
| 13–14 | Sat 6/1 + Sun 6/2 | Week 2 | Buffer · week roundup newsletter · review GA4 numbers | 1 + 2 |
| 15 | Mon 6/3 | Week 3 | "8 days to kickoff" X thread · backlog reply cleanup | 2 |
| 16 | Tue 6/4 | Week 3 | Schedule X auto-posts for the tournament window | 2 |
| 17 | Wed 6/5 | Week 3 | Tier-1 daily-desk pitch (The Athletic / ESPN FC) — "AI vs consensus" angle | 2 |
| 18 | Thu 6/6 | Week 3 | Final newsletter pre-kickoff blast schedule + content lock | 2 |
| 19 | Fri 6/7 | Week 3 | 100-hours-to-kickoff campaign launch | 2 |
| 20 | Sat 6/8 | Week 3 | Buffer · cross-promote any podcast appearances that aired | 1 |
| 21 | Sun 6/9 | Week 3 | Final bracket-predictor push email | 2 |
| 22 | Mon 6/10 | Week 3 | 24h-to-kickoff campaign · pre-flight check all crons + smoke | 2 |
| 23 | Tue **6/11** | Kickoff | Live cadence begins — out of this plan's scope | — |

**Total committed time**: ~46 hours over 22 days = 2.1 hr/day average. Headroom for surprises.

---

## Per-item execution playbooks

### A. Reddit launch posts (r/soccer + r/FantasyPL)

**Source copy**: `docs/marketing/launch-promo-playbook.md` §1A (r/soccer) and §1B (r/FantasyPL). Already battle-tested copy with placeholders.

**A.1 — r/soccer (Day 1, Tue 5/20 evening US Eastern)**
1. Sign in as personal Reddit account with non-zero karma. Do NOT use a fresh throwaway.
2. Copy §1A title verbatim (149 chars). No URL in the OP.
3. Paste §1A body, scan for `[OWNER: …]` placeholders, fill them. Five spots max.
4. Submit as text post. No image.
5. Immediately post the stickied first comment from §1A. Upvote it once from your account.
6. **Do not link the site in any other comment for 90 minutes** — mods auto-flag.
7. Reply substantively to the top 5 comments within the first 2 hours. Use AMA-prep tone: lead with numbers, no exclamation marks.

**A.2 — r/FantasyPL (Day 3, Thu 5/22 morning UK time)**
1. Same flow with §1B copy.
2. r/FantasyPL is more permissive — link can be in the OP body, but stickied comment still preferred.

**Success criteria**: 100+ upvotes within 6 hours on at least one of the two. If both die <50 upvotes, defer the AMA scheduling by a week and post one more iteration with revised hook.

---

### B. YouTube creator DMs (10 targets)

**Source copy**: `docs/marketing/drafts/outreach-templates.md` §1.

**Day 2 (Wed 5/21) — 90 min block**

Target list (DM Instagram first, Twitter DM second, YouTube About-page email third — never cold-email business addresses):

| # | Channel | Handle | Channel hook |
|---|---|---|---|
| 1 | Tifo Football | @tifofootball | tactics/visuals, will appreciate the model walkthrough |
| 2 | Athletic Bilbao | @AthleticBilbao_ | data-explainer style |
| 3 | COPA90 | @COPA90 | global audience, fanside angle |
| 4 | Football Daily | @FootballDailyUK | news-cycle frequency |
| 5 | JimmyTalksFootball | check current channel | analytics-friendly creator |
| 6 | FootballMeta | @FootballMeta | data crowd |
| 7 | Sean's Football Channel | @SeansFootball | UK FPL crossover |
| 8 | Caioo | (pt-BR) | Brazil locale leverage |
| 9 | DAZN Spain commentator | look up — pt-PT/es-ES creators with WC focus | local-language reach |
| 10 | One Japan / KR creator | search for "K-League AI" or similar | Asian locale |

**Per-DM checklist**:
- Use the 130-word template verbatim from §1
- Personalise the opening with one line referencing their most recent video
- Promise 2 offers: free lifetime Pro account + custom CSV/JSON cut
- Track in a simple Google Sheet: name, channel, DM platform, sent date, response, follow-up date

**Success criteria**: 3+ "send me the data" responses by Day 7. When they bite, send their team's model edge CSV within 24 h.

---

### C. Podcast pitches (5 targets)

**Source copy**: `docs/marketing/drafts/outreach-templates.md` §2.

**Day 2 (Wed 5/21) — 60 min block, after B**

Send all 5 the same day to be in the same booking-decision window:

1. **Men in Blazers** — pitch the "AI confidence vs bookmaker prices" angle
2. **The Athletic FC podcast** — pitch the "consensus is wrong about X" angle
3. **Tifo Football podcast** — pitch the methodology walkthrough
4. **The Totally Football Show** — pitch underdog probabilities
5. **Football Weekly (Guardian)** — pitch host-city travel + visa angle

**Per-pitch checklist**:
- Subject line `AI World Cup pitch — data, not a press release`
- Body: 180-word template verbatim
- Include the 3 punch-bullet specifics (which group has highest variance, the 38% vs 19% gap, one overrated favourite)
- Run those bullets through `bash scripts/verify.sh`-style sanity check against current model output before sending

**Follow-up cadence**: nudge day 5, final nudge day 12, then drop.

**Success criteria**: 1 booking by Day 14. Realistic — most podcasts book 3–6 weeks out.

---

### D. Local media pitches (10 locales)

**Source copy**: `docs/marketing/drafts/outreach-templates.md` §3.

**Day 3 (Thu 5/22) — 120 min block**

| # | Locale | Country | Best desk |
|---|---|---|---|
| 1 | pt-BR | Brazil | ge.globo, UOL Esporte |
| 2 | es-MX | Mexico | ESPN México, Mediotiempo |
| 3 | es-ES | Spain | AS, Marca, El País Deportes |
| 4 | ja-JP | Japan | Nikkan Sports, Sports Hochi |
| 5 | ko-KR | South Korea | Naver Sports, Sports Chosun |
| 6 | fr-FR | France/Senegal/Tunisia | L'Équipe, RFI Sport |
| 7 | de-DE | Germany | Kicker, SZ Sport |
| 8 | it-IT | Italy | Gazzetta dello Sport |
| 9 | ar-AR | Saudi/Egypt | Al-Riyadiyah, Goal Arabic |
| 10 | nl-NL | Netherlands | De Telegraaf Sport |

**Critical**: send in the local language. The §3 template is an EN scaffold — paste into the locale page on the site (`/[locale]/teams/[national-team]`) and let the body text inspire the pitch, then run through `baoyu-translate` skill or DeepL.

**Per-pitch checklist**:
- 140-word body
- Link to the localised national-team dossier
- Offer custom data cuts in 24 h
- Send via football-desk general email; LinkedIn DM if bounce

**Success criteria**: 2 republications or features by Day 21. Local media has 24–48h publish cadence so the curve is fast.

---

### E. Peec.ai signup (AI Overview citation tracking)

**Source**: `docs/marketing/drafts/instrumentation-checklist.md` §3.

**Day 4 (Fri 5/23) — 30 min block**

1. Visit https://peec.ai/, pick the $49/mo tier
2. Add the verification snippet they hand you to your password manager; send to Claude in this conversation
3. Seed the 30–50 tracked queries from `instrumentation-checklist.md` §3 (the list of "world cup 2026 predictions", "who will win world cup 2026", per-host-city, top-20 teams, top-30 players, etc.)
4. Confirm first crawl completes — Peec usually shows initial data within 48 h

**Decision branch**: if Peec quotes more than $49/mo for the query volume needed (50 queries x 19 locales = 950 query-slots), drop to a tighter seed list of 30 queries focused on English head-terms only. Add locales after first AI Overview citation lands.

**Success criteria**: Peec dashboard shows kickoracle.com tracked across 30+ queries by Day 7.

---

### F. Beehiiv welcome drip paste (5 emails)

**Source copy**: `docs/marketing/drafts/welcome-email-sequence.md` (full Day 0 / Day 2 / Day 5 / Day 9 / Day 14 sequence with subject lines, preheaders, bodies, and Beehiiv-specific drip notes at the bottom).

**Day 1 (Tue 5/20, today) — 45 min block**

1. Beehiiv → Automations → New automation → trigger `subscribed`
2. For each of the 5 emails:
   - Paste subject line
   - Paste preheader
   - Paste body
   - Replace `{{first_name|"there"}}` with Beehiiv's real personalization token: `{{ subscriber.first_name | default: "there" }}`
   - Confirm all in-body links use the global UTM template (set `utm_source=newsletter&utm_medium=email&utm_campaign=welcome-drip-1` etc.)
3. Set Day 0 send to "immediate", remaining to `+2`, `+5`, `+9`, `+14` days
4. Set send window to 09:00 subscriber-local time
5. Set suppression: drop unengaged after 60 days (preserve deliverability)
6. A/B test subject on Day 0 email per `welcome-email-sequence.md` "Drip notes" section
7. Send all 5 to your own email as a final QA pass

**Success criteria**: drip live by EOD Day 1. First subscriber-triggered Day 0 send within 24h confirms wiring.

---

### G. GA4 instrumentation (Claude does the code once ID is shared)

**Source**: `docs/marketing/drafts/instrumentation-checklist.md` §1.

**Day 4 (Fri 5/23) — 5 min from you, then Claude does ~2 h of code work**

1. Paste the GA4 measurement ID (`G-XXXXXXXX`) in chat to Claude
2. Decide GA4-direct vs GTM-routing — recommended: GA4 direct, keep GTM for everything else
3. Claude implements:
   - `src/components/analytics/GoogleAnalytics.tsx` — lazy-loaded gtag, mounted in `[locale]/layout.tsx`
   - `src/lib/analytics/events.ts` — typed event helpers
   - Auto page-view emit on route change (next-intl aware)
   - 6 conversion events: `newsletter_signup`, `push_optin_granted`, `prediction_made`, `bracket_completed`, `pwa_install_accepted`, `share_card_generated`
   - UTM sessionStorage persistence
4. Verify in GA4 DebugView via the Chrome extension
5. GSC: resubmit `https://kickoracle.com/sitemap.xml` and `https://kickoracle.com/news-sitemap.xml` (Coverage → Sitemaps)

**Success criteria**: GA4 DebugView shows live events from a real page-view within 30 minutes of merge. GSC starts incrementing "discovered" URL count within 48 h.

---

### J. Reddit AMA (5/28 target)

**Source copy**: `docs/marketing/drafts/outreach-templates.md` §4 (mod outreach + AMA OP). Prep: `docs/marketing/drafts/reddit-ama-prep.md` (15 likely Q&A + tone rules).

**J.1 — Mod outreach (Day 6, Sun 5/25)**

1. Modmail r/soccer with the §4 template
2. Same modmail to r/worldcup
3. If r/soccer agrees but proposes a different date, take the date — momentum > schedule

**J.2 — AMA day (Day 9, Wed 5/28)**

1. **Day-of, morning** (~2 hours): refresh stats from `/accuracy` and `/power-rankings` — top 5 picks, biggest model-vs-market spread, calibration score. Update `reddit-ama-prep.md` Q&A bank with current numbers.
2. **Verification**: take a photo holding hand-written paper with `kickoracle.com / reddit u/<your-handle> / <date>`. Upload as imgur, ready to drop into post.
3. **Submit OP** at the time committed to mods. Stickied comment goes up within 30 seconds (have it pre-drafted).
4. **In-thread 4 hours**: answer top 30 by upvote. Lead every answer with a number. No exclamation marks.
5. **+24 h after-thread post**: short follow-up summary of best 5 questions for evergreen reference.

**Success criteria**: 500+ upvotes on OP, 100+ comments, 5+ "this is the best AMA I've seen here" sentiment indicators. Subscribe rate spike in the Beehiiv dashboard during AMA window confirms conversion.

---

### Parking-lot items (acknowledged, not scheduled)

**I. TikTok / Reels filming** — at 2–3 hr/day budget this loses to outreach. If a podcast pickup happens, the audio can be cut into 60s clips by an editor for a fraction of the time cost. **Decision rule**: if any podcast hits run by Day 14, hire a freelance editor on Fiverr ($50–100) to produce 5 reels from that audio.

**L. FIFA logo / wordmark legal** — current copy in the site uses "World Cup 2026" descriptively, not the official wordmark, which is the standard fair-use posture. **Recommended action** (one hour, schedule for Day 5 buffer): email a sports-law specialist (e.g. Mishcon de Reya sports group has a public intake) describing exactly which marks the site uses and ask for a single page-long opinion. Cost ballpark £500–1500 GBP. **Trigger**: if FIFA sends any takedown / cease-and-desist, escalate immediately and remove the contested asset within 24h pending response.

---

## Critical files this plan references (read-only — no edits required)

| Path | Role |
|---|---|
| `docs/marketing/marketing-plan.md` | The strategic frame (ORB channels, 6-week sprint, KPIs §8) |
| `docs/marketing/launch-promo-playbook.md` | r/soccer + r/FantasyPL battle-tested copy (used by A) |
| `docs/marketing/drafts/welcome-email-sequence.md` | The 5 emails (used by F) |
| `docs/marketing/drafts/outreach-templates.md` | YouTube DM (B), podcast (C), local media (D), AMA mod outreach (J.1) |
| `docs/marketing/drafts/reddit-ama-prep.md` | 15 Q&A + tone rules (used Day-of for J.2) |
| `docs/marketing/drafts/social-templates.md` | X / TikTok cadence (used by Week 3 schedule prep, not Week 1) |
| `docs/marketing/drafts/instrumentation-checklist.md` | E + G action items |
| `.github/workflows/daily-briefing.yml` | Already auto-publishes; no plan action — just monitor at Day 4 |
| `src/components/monetization/ExitIntentPopup.tsx` | Already live post-merge; will start converting once Beehiiv drip (F) is in place |

---

## Verification (how to know the sprint succeeded)

End-of-Week-1 (Sun 5/26) checkpoint:
- [ ] Beehiiv drip live and you've received all 5 via personal test signup
- [ ] r/soccer + r/FantasyPL posts live; ≥100 upvotes on one
- [ ] 10 YouTube DMs sent, tracked in a Google Sheet; ≥3 read receipts
- [ ] 5 podcast pitches sent
- [ ] 10 local-media pitches sent
- [ ] Peec.ai dashboard tracking kickoracle.com
- [ ] GA4 DebugView showing live events
- [ ] r/soccer mod approval for 5/28 AMA

End-of-Week-2 (Sun 6/2) checkpoint:
- [ ] AMA executed; transcript saved to `docs/marketing/post-mortems/2026-05-28-reddit-ama.md`
- [ ] ≥3 podcast / YouTube creator responses converted to genuine engagement
- [ ] First 1–2 local-media republications confirmed
- [ ] Newsletter audience grew ≥2× from baseline pre-sprint

End-of-Week-3 (Mon 6/10) checkpoint:
- [ ] X scheduler loaded with match-preview/recap templates
- [ ] 100-hours-to-kickoff campaign live
- [ ] All 4 cron jobs (daily-briefing, weekly-brief, scoutedge_intelligence, scout-pass edge) showing green last-runs
- [ ] Pre-flight smoke on `2026-05-20-scout-pass-launch-smoke.md` passes phases 0–8

If any checkpoint slips ≥48h behind, the recovery playbook is: **drop the lowest-ROI items first** — in this order: D (local media), I (TikTok, already parked), C (podcasts), B (YouTube), A.2 (r/FantasyPL). Never drop F, G, or J.

---

## Daily standup template (paste into your task tracker each morning)

```
DATE: YYYY-MM-DD
SPRINT DAY: N / 22
TODAY'S ITEMS (from plan):
  • [item from schedule]
  • [item from schedule]
YESTERDAY: [what shipped]
BLOCKERS: [if any — escalate to Claude or human]
KPI snapshot:
  Newsletter subs:        ___ (Δ from yesterday)
  GA4 page-views (24h):   ___
  X followers:            ___
  Outreach replies open:  ___
```

Use it to keep the plan honest. If two consecutive days miss → escalate by dropping a lower-ROI item per recovery playbook above.
