---
title: "World Cup 2026 bracket builder — share, league, argue | KickOracle"
description: "Build your World Cup 2026 bracket. Drag, drop, share, start a league with friends. Free, no login required."
slug: /world-cup-2026/bracket-builder
canonical: https://kickoracle.com/world-cup-2026/bracket-builder
lang: en
hreflang:
  - { lang: en,    href: https://kickoracle.com/en/world-cup-2026/bracket-builder }
  - { lang: es,    href: https://kickoracle.com/es/world-cup-2026/bracket-builder }
  - { lang: pt,    href: https://kickoracle.com/pt/world-cup-2026/bracket-builder }
  - { lang: fr,    href: https://kickoracle.com/fr/world-cup-2026/bracket-builder }
  - { lang: de,    href: https://kickoracle.com/de/world-cup-2026/bracket-builder }
  - { lang: it,    href: https://kickoracle.com/it/world-cup-2026/bracket-builder }
  - { lang: nl,    href: https://kickoracle.com/nl/world-cup-2026/bracket-builder }
  - { lang: pl,    href: https://kickoracle.com/pl/world-cup-2026/bracket-builder }
  - { lang: hu,    href: https://kickoracle.com/hu/world-cup-2026/bracket-builder }
  - { lang: ru,    href: https://kickoracle.com/ru/world-cup-2026/bracket-builder }
  - { lang: tr,    href: https://kickoracle.com/tr/world-cup-2026/bracket-builder }
  - { lang: ar,    href: https://kickoracle.com/ar/world-cup-2026/bracket-builder }
  - { lang: fa,    href: https://kickoracle.com/fa/world-cup-2026/bracket-builder }
  - { lang: ja,    href: https://kickoracle.com/ja/world-cup-2026/bracket-builder }
  - { lang: ko,    href: https://kickoracle.com/ko/world-cup-2026/bracket-builder }
  - { lang: zh,    href: https://kickoracle.com/zh/world-cup-2026/bracket-builder }
  - { lang: th,    href: https://kickoracle.com/th/world-cup-2026/bracket-builder }
  - { lang: id,    href: https://kickoracle.com/id/world-cup-2026/bracket-builder }
  - { lang: vi,    href: https://kickoracle.com/vi/world-cup-2026/bracket-builder }
  - { lang: "x-default", href: https://kickoracle.com/world-cup-2026/bracket-builder }
schema: [WebPage, BreadcrumbList, FAQPage, SoftwareApplication]
primary_keyword: world cup 2026 bracket builder
---

# Build your 2026 World Cup bracket

Most bracket tools are forms. Ours is a desk surface — every match card carries the model's
probability bars, the head-to-head record, both squads' chemistry scores, and the city the
match is played in. You drag a team forward; the next round re-renders. You compare your pick
against the model on the same card. When you finish, you can spin up a private league in two
clicks and share a join link to whatever group chat you regret being in. The build is the
argument. We just give you the materials.

## The workflow

1. **Group stage** — pick top two from each of the 12 groups, plus the eight best third-place finishers.
2. **Knockouts** — drag winners through R32 → R16 → QF → SF → final.
3. **Save & share** — open a share card pairing your tree against the Oracle's.
4. **Leagues (optional)** — name your league, invite up to 50 friends, lock entries by June 11.

<!-- model-output block: bracket builder canvas -->
**Component**: `<BracketBuilderCanvas />`

| Data field | Source | Notes |
|---|---|---|
| `user_picks` | localStorage (shared with `/bracket`) | persisted client-side |
| `match_card.prob_*` | model output | inline on each card |
| `match_card.h2h` | last 5 meetings | static during tournament |
| `match_card.chemistry_*` | dossier feed | rerun on squad changes |
| `league.code` | server-generated | optional, sign-in for league only |
| `league.members[]` | server | up to 50 |

Leagues are the only feature that requires sign-in. The builder itself is anonymous.

## What the model adds to the build

Each card shows the model's most-likely winner with a small disagree button if you want to
override. The disagreement counter ticks up — useful when you're trying to be the brave one in
the league. See the inputs on [`/methodology`](https://kickoracle.com/methodology).

## Internal team links

- [Mexico — host nation, the model's group-stage favourite there](https://kickoracle.com/teams/mexico)
- [USA — host advantage, R32 ceiling on current squad](https://kickoracle.com/teams/usa)
- [Canada — the schedule, the venues, the long shot](https://kickoracle.com/teams/canada)

## Bracket CTA

→ **[Start your bracket](https://kickoracle.com/bracket)**
Free. Drag, drop, share. Login only when you start a league.

## FAQ

**Can I edit my bracket after the tournament starts?**
You can edit until the first match kicks off at 8pm ET on June 11. After that, your bracket
locks. This matches every major bracket pool's rules — and keeps leagues honest. If you join a
league after kick-off, your bracket carries forward but you start with a points deficit equal
to the matches already played.

**How big can a private league be?**
Up to 50 entries per league. We hold this cap because past 50, the leaderboard becomes a wall
of names and the social loop dies. Run two leagues if you need more.

**Does the builder work on mobile?**
Yes. The drag interaction collapses to tap-to-advance on viewports under 768px. The full
probability cards are still readable; the tree scrolls horizontally between rounds. Same data
model on both surfaces.

## Internal-link spec (inbound)

- Homepage CTA.
- Daily Briefing newsletter — every May–June edition links here.
- All `/teams/[slug]` pages — "build a bracket featuring this team".
