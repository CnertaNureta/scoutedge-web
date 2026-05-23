# MEMORY — long-term business context

Stable facts about the business. Loaded at every Heartbeat. Update when a fact changes, not
per-session (session logs go in `context/memory/{date}.md`).

## Product

- **KickOracle** (kickoracle.com) — AI-powered World Cup 2026 match-brief platform: predictions,
  48-team dossiers, host-city travel guides, and a bracket builder, in **19 languages**.
- Built on the **ScoutEdge** platform (Next.js 15, Supabase, Python data pipelines). ScoutEdge is
  the internal platform/company name; **KickOracle is the consumer brand** — all marketing uses it.
- Locales: `en, es, zh, pt, ar, fr, ja, ko, de, it, nl, tr, pl, id, ru, fa, th, vi, hu`.

## Strategy (Path A — locked, per `../kickoracle-competitive-brief.md`, 2026-05-21)

- **Strategic path**: A — preserve the "intelligent fan companion" positioning. Do not pivot to a
  betting/tipster product.
- **Target audience**: fantasy/bracket players + high-engagement World Cup fans.
- **Priority market**: Anglosphere (US / UK / AU). US is the host country.
- **Primary KPI**: **paid conversion** — Tournament Pass + Scout Pass cross-sell.
- **Team reality**: 1 founder + an agent stack; programmatic SEO already shipping. Every plan must
  be executable at that scale.
- Full positioning, ICP segments, funnel, and the moat are in `brand-context/positioning.md`.
- Competitive landscape, threats, and the battle-card are in `brand-context/competitors.md`.

## Differentiators (the moat)

AI predictions + editorial-magazine narrative + 48-team depth (chemistry/morale) + host-city
travel layer + 19 languages. No competitor matches more than two of these. See `positioning.md`.

## Monetization

- **Free funnel** (the public lead): homepage + 48 dossiers + bracket builder + Daily Briefing.
  Free, forever. Paywall **depth, not access**.
- **Tournament Pass** — one-shot World Cup 2026 fan pass, **$39.99**. The front door for the
  pre-tournament sprint; Option A on `/pricing`. (Supersedes the competitive brief's earlier
  "World Cup Pass $19–29" framing — see `campaign/MASTER-PLAN.md` §0 / §9.1.)
- **Scout Pass** — the pro/edge product (supports shared seats), **$39**. The qualified
  cross-sell from Tournament Pass buyers; framed "stay through the 2027 club season".
- Campaign revenue target (`campaign/MASTER-PLAN.md` §6): 2,000 Tournament Pass + 150 Scout Pass
  cross-sell by Jul 26 (≈$86K). Highest-converting moment: post-match emails to bracket-completers.

## Newsletter

Beehiiv (`kickoracle.beehiiv.com`) — **42,000 subscribers, 4.8 rating**. The highest-LTV
conversion path. Growth target: scale hard through the 20-day pre-tournament window.

## Tournament timeline (the master deadline)

- **World Cup 2026**: Jun 11 – Jul 19, 2026. 16 host cities across US / Canada / Mexico.
  As of 2026-05-22, kickoff is ~20 days away.
- **Phase 5a — pre-tournament sprint**: now → Jun 10. Proof + funnel: fill the homepage hit-rate
  number, ship the methodology page, win the bracket-keyword space, scale the newsletter, earn
  press citations.
- **Phase 5b — in-tournament**: Jun 11 – Jul 19. Daily Briefing, live leaderboard, post-match
  teardowns, convert bracket-completers via post-match email.
- **Phase 6 — post-tournament**: Jul 20+. Retain to club football / Copa America 2027 / WC 2030 list.
- Squad announcements roll **May 14 – Jun 1** — react within ~1h per team.

## Channels (ORB model — Owned feeds Rented and Borrowed)

- **Owned**: Beehiiv newsletter (42K), Daily Briefing, blog, PWA + push, the bracket builder +
  AI prediction tools.
- **Rented**: X/Twitter `@KickOracle` (primary), TikTok/Reels `@scoutedge`, Reddit
  (`r/soccer`, `r/worldcup`, `r/dataisbeautiful`), YouTube Shorts `@scoutedge`, Instagram `@scoutedge`.
- **Borrowed**: football podcasts, tier-1 daily desks, country-language press, YouTube creators,
  a Reddit AMA (~late May). Citation targets: ESPN FC, Goal, BBC Sport.

## Primary KPIs

1. **Paid conversion** — Tournament Pass + Scout Pass (the headline KPI).
2. Newsletter subscribers (from the 42K baseline).
3. Bracket completions (the funnel into paid).
4. Organic traffic, indexed pages, AI-Overview citations.

## Multilingual investment

19 locales is a moat no competitor has — keep all 19 live. But **native-quality editorial only
for EN + ES (LATAM) + PT (BR)**; the rest stay auto-translated. Do not over-invest beyond the
priority three.

## Open strategic decisions

The live, authoritative list is **`campaign/MASTER-PLAN.md` §9** (Jenny owes these — flag any
task that depends on one as 🚫 blocked). As of 2026-05-22: pricing is resolved (Tournament Pass
$39.99 / Scout Pass $39); still open — day-of-kickoff flash price, cross-sell credit vs full
price, editorial-QA hire, paid-budget confirmation, LATAM native-editor investment.

## Source-of-truth marketing docs (parent repo, read-only)

- `../kickoracle-competitive-brief.md` — competitive brief + 30–60 day sprint plan (Path A).
- `../docs/marketing/marketing-plan.md` — launch plan, ORB, calendar, KPIs.
- `../docs/marketing/keyword-strategy.md` — pillar topics, buyer-stage keyword map.
- `../docs/marketing/schema-audit.md`, `internal-linking.md` — SEO implementation.
- `../docs/marketing/launch-promo-playbook.md`, `execution-sprint-2026-05.md` — promo + sprint.
- `../docs/marketing/drafts/` — welcome email sequence, social/outreach templates, AMA prep.
- `../kickoracle-*.md` (repo root) — campaign plan, dual-funnel strategy, SEO audit, copy A/B test.
