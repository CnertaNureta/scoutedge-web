---
title: "World Cup 2026 quarterfinal predictions — the last 8 | KickOracle"
description: "World Cup 2026 quarterfinal projections: who reaches the QF, who advances, who breaks the bracket. Model probabilities, free."
slug: /world-cup-2026/quarterfinal-predictions
canonical: https://kickoracle.com/world-cup-2026/quarterfinal-predictions
lang: en
hreflang:
  - { lang: en,    href: https://kickoracle.com/en/world-cup-2026/quarterfinal-predictions }
  - { lang: es,    href: https://kickoracle.com/es/world-cup-2026/quarterfinal-predictions }
  - { lang: pt,    href: https://kickoracle.com/pt/world-cup-2026/quarterfinal-predictions }
  - { lang: fr,    href: https://kickoracle.com/fr/world-cup-2026/quarterfinal-predictions }
  - { lang: de,    href: https://kickoracle.com/de/world-cup-2026/quarterfinal-predictions }
  - { lang: it,    href: https://kickoracle.com/it/world-cup-2026/quarterfinal-predictions }
  - { lang: nl,    href: https://kickoracle.com/nl/world-cup-2026/quarterfinal-predictions }
  - { lang: pl,    href: https://kickoracle.com/pl/world-cup-2026/quarterfinal-predictions }
  - { lang: hu,    href: https://kickoracle.com/hu/world-cup-2026/quarterfinal-predictions }
  - { lang: ru,    href: https://kickoracle.com/ru/world-cup-2026/quarterfinal-predictions }
  - { lang: tr,    href: https://kickoracle.com/tr/world-cup-2026/quarterfinal-predictions }
  - { lang: ar,    href: https://kickoracle.com/ar/world-cup-2026/quarterfinal-predictions }
  - { lang: fa,    href: https://kickoracle.com/fa/world-cup-2026/quarterfinal-predictions }
  - { lang: ja,    href: https://kickoracle.com/ja/world-cup-2026/quarterfinal-predictions }
  - { lang: ko,    href: https://kickoracle.com/ko/world-cup-2026/quarterfinal-predictions }
  - { lang: zh,    href: https://kickoracle.com/zh/world-cup-2026/quarterfinal-predictions }
  - { lang: th,    href: https://kickoracle.com/th/world-cup-2026/quarterfinal-predictions }
  - { lang: id,    href: https://kickoracle.com/id/world-cup-2026/quarterfinal-predictions }
  - { lang: vi,    href: https://kickoracle.com/vi/world-cup-2026/quarterfinal-predictions }
  - { lang: "x-default", href: https://kickoracle.com/world-cup-2026/quarterfinal-predictions }
schema: [WebPage, BreadcrumbList, FAQPage]
primary_keyword: world cup 2026 quarterfinal predictions
---

# Quarterfinal predictions — the eight who survive the cull

By the quarterfinals, the public's bracket is half-burned and the model's probabilities have
sharpened. Eight teams remain; they have each played five matches, most have lost a starter to
injury or accumulation, and the chemistry score we've tracked for two years is finally doing
real work. The model's projected QF field overlaps with the bookmaker consensus on five of the
eight slots and disagrees firmly on three — two in favour of a chemistry-heavy mid-tier, one
against a marquee name. Below: which eight reach the QF, which four survive, and why two of
the matches are functionally toss-ups.

## The eight most likely QF teams

<!-- model-output block: QF likely fixture grid -->
**Component**: `<KnockoutRoundGrid round="QF" />`

| Data field | Source | Notes |
|---|---|---|
| `team.slug` | likely QF participants (top 8 by `freq_quarterfinal`) | argmax view |
| `freq_quarterfinal` | % of 10k sims team reaches QF | drives the "most likely 8" tile |
| `projected_qf_opponent` | most-common QF matchup in the sims that placed both teams in QF | conditional probability |
| `prob_advance_to_sf` | P(advance | reach QF) | per fixture |
| `chemistry_delta` | abs(home.chemistry − away.chemistry) | flags the chemistry-decided fixtures |
| `headline_storyline` | editorial string | per-fixture caption |

## Why chemistry matters more here than in the group stage

Group-stage matches reward depth (you rotate squads). Knockouts reward starters who know each
other. By the QF, a team's chemistry score — built from minutes-shared, age cohort, club
overlap, manager tenure — explains more variance in our backtest than ELO. The two "toss-up"
QF fixtures both feature teams with mismatched ELO and matched chemistry; that's where the
model nudges away from the favourite.

## Internal team links

- [Brazil — model's chalk QF participant, ceiling capped by manager tenure](https://kickoracle.com/teams/brazil)
- [Spain — chemistry leader of the field, the model's QF coin-flip threat](https://kickoracle.com/teams/spain)
- [Morocco — semi-finalist in 2022, model gives them a real QF shot again](https://kickoracle.com/teams/morocco)

## Bracket CTA

→ **[Lock your QF picks in the full bracket](https://kickoracle.com/bracket)**
Free. No login.

## FAQ

**How many QF teams in 2026 are the same as in 2022?**
Five of the eight 2022 quarterfinalists are model-favourites to return: Argentina, Brazil,
France, Croatia, and Morocco. The other three slots project to swap in a chemistry-built
mid-tier (Netherlands, Spain) and one wild-card slot the model gives to a third-place
qualifier with a kind R32 draw.

**Does host advantage matter in the QF?**
Less than in the opener. By the QF, fatigue, travel, and injury have flattened the
home-tournament effect. The model still gives Mexico (and the US, if they advance) a small
expected-goal bump in any QF played on their soil, but the chemistry and form effects are
larger by this point in the tournament.

**Why does the model rate two QF fixtures as toss-ups?**
A "toss-up" in our taxonomy is any fixture inside a 53/47 probability band. At the QF stage,
two fixtures sit there because the chemistry scores between the projected teams differ by less
than two points (out of 100) and ELO favours one side while form favours the other. We flag
these so you can read the editorial note — and so you can pick the underdog with a clear
conscience.

## Internal-link spec (inbound)

- `/predictions` hub.
- `/world-cup-2026/round-of-32-predictions` → "and then QF".
- `/world-cup-2026/final-prediction` → "see the model's projected final".
- `/bracket` → "see the full tree".
