---
title: "World Cup 2026 host cities guide — all 16 venues | KickOracle"
description: "All 16 World Cup 2026 host cities — match counts, venue notes, travel basics. Linked to full city guides. Free."
slug: /world-cup-2026/host-cities-guide
canonical: https://kickoracle.com/world-cup-2026/host-cities-guide
lang: en
hreflang:
  - { lang: en,    href: https://kickoracle.com/en/world-cup-2026/host-cities-guide }
  - { lang: es,    href: https://kickoracle.com/es/world-cup-2026/host-cities-guide }
  - { lang: pt,    href: https://kickoracle.com/pt/world-cup-2026/host-cities-guide }
  - { lang: fr,    href: https://kickoracle.com/fr/world-cup-2026/host-cities-guide }
  - { lang: de,    href: https://kickoracle.com/de/world-cup-2026/host-cities-guide }
  - { lang: it,    href: https://kickoracle.com/it/world-cup-2026/host-cities-guide }
  - { lang: nl,    href: https://kickoracle.com/nl/world-cup-2026/host-cities-guide }
  - { lang: pl,    href: https://kickoracle.com/pl/world-cup-2026/host-cities-guide }
  - { lang: hu,    href: https://kickoracle.com/hu/world-cup-2026/host-cities-guide }
  - { lang: ru,    href: https://kickoracle.com/ru/world-cup-2026/host-cities-guide }
  - { lang: tr,    href: https://kickoracle.com/tr/world-cup-2026/host-cities-guide }
  - { lang: ar,    href: https://kickoracle.com/ar/world-cup-2026/host-cities-guide }
  - { lang: fa,    href: https://kickoracle.com/fa/world-cup-2026/host-cities-guide }
  - { lang: ja,    href: https://kickoracle.com/ja/world-cup-2026/host-cities-guide }
  - { lang: ko,    href: https://kickoracle.com/ko/world-cup-2026/host-cities-guide }
  - { lang: zh,    href: https://kickoracle.com/zh/world-cup-2026/host-cities-guide }
  - { lang: th,    href: https://kickoracle.com/th/world-cup-2026/host-cities-guide }
  - { lang: id,    href: https://kickoracle.com/id/world-cup-2026/host-cities-guide }
  - { lang: vi,    href: https://kickoracle.com/vi/world-cup-2026/host-cities-guide }
  - { lang: "x-default", href: https://kickoracle.com/world-cup-2026/host-cities-guide }
schema: [WebPage, BreadcrumbList, FAQPage, ItemList, TouristAttraction]
primary_keyword: world cup 2026 host cities guide
---

# Sixteen cities, three countries, one tournament

The 2026 World Cup is the first three-host tournament — 11 American, three Mexican, two
Canadian cities, spread across four time zones and ~5,000 km of flying. The Final lands at
MetLife Stadium in East Rutherford, New Jersey; the opener at Estadio Azteca in Mexico City;
the Canadian leg is anchored by Toronto's BMO Field. Below is a directional guide to every
city — match count, venue note, time zone, and a link to the full city dossier. The dossiers
themselves go deeper on visas, transport, hotel pricing windows, and the food the local press
swears by. If you're picking which two cities to base out of for a knockout run, the
quarterfinal map at the bottom is the one to read.

## All 16 host cities

<!-- model-output block: cities matrix -->
**Component**: `<HostCitiesGrid />`

| Data field | Source | Notes |
|---|---|---|
| `city.slug` | 16 host cities | row key, links to `/cities/[slug]` |
| `city.country` | US/CA/MX | flag display |
| `city.timezone` | IANA | |
| `venue.name` | venue table | |
| `venue.capacity` | venue table | |
| `match_count` | count of fixtures at this venue | from fixtures table |
| `hosts_round_max` | max round hosted (group, R32, R16, QF, SF, final) | |
| `nearest_airport_iata` | static | |
| `dossier_url` | `/cities/[slug]` | always present |

| City | Country | Venue | Matches | Latest round |
|---|---|---|---|---|
| Mexico City | MX | Estadio Azteca | _N_ | Group + R32 |
| Guadalajara | MX | Estadio Akron | _N_ | Group |
| Monterrey | MX | Estadio BBVA | _N_ | Group |
| Toronto | CA | BMO Field | _N_ | Group |
| Vancouver | CA | BC Place | _N_ | Group + R32 |
| Atlanta | US | Mercedes-Benz Stadium | _N_ | Group + R16 |
| Boston | US | Gillette Stadium | _N_ | Group + R32 |
| Dallas | US | AT&T Stadium | _N_ | Group + SF |
| Houston | US | NRG Stadium | _N_ | Group + R16 |
| Kansas City | US | Arrowhead Stadium | _N_ | Group + QF |
| Los Angeles | US | SoFi Stadium | _N_ | Group + QF |
| Miami | US | Hard Rock Stadium | _N_ | Group + 3rd place |
| New York / NJ | US | MetLife Stadium | _N_ | **Final** |
| Philadelphia | US | Lincoln Financial Field | _N_ | Group + R16 |
| San Francisco Bay | US | Levi's Stadium | _N_ | Group + R16 |
| Seattle | US | Lumen Field | _N_ | Group + R32 |

Match counts populate from the fixtures table once FIFA finalises the schedule. Wire the table
to re-render daily.

## Picking your base city

If you're flying in for a single match and don't care which, base out of Dallas, LA, or
Mexico City — all three have multiple matches across rounds and short hops to neighbouring
venues. If you're chasing a specific team, the city pages list which fixtures each team plays
where. The model's projected QF/SF path (see [`/world-cup-2026/quarterfinal-predictions`](https://kickoracle.com/world-cup-2026/quarterfinal-predictions))
runs heaviest through Dallas, LA, and MetLife.

## Internal team links (cities, in this case)

- [Mexico City — Estadio Azteca, the opener, altitude notes](https://kickoracle.com/cities/mexico-city)
- [New York / New Jersey — MetLife, the final, transport from Manhattan](https://kickoracle.com/cities/east-rutherford)
- [Dallas — AT&T Stadium, semi-final venue, climate-controlled roof](https://kickoracle.com/cities/dallas)

## Bracket CTA

→ **[Pair the city map with the bracket](https://kickoracle.com/bracket)**
Free. No login.

## FAQ

**Will I need a visa for all three host countries?**
Probably yes if you're moving between them. The US, Mexico, and Canada each have separate
visa-waiver and visa rules; the FIFA Fan ID (where required) is *not* a visa substitute. We
maintain visa breakdowns by source nationality on the [travel hub](https://kickoracle.com/travel/visa) —
that's the most-asked question every cycle.

**Which city hosts the final?**
The 2026 Final is at MetLife Stadium in East Rutherford, New Jersey, on July 19. Both
semi-finals are at AT&T Stadium in Dallas (Texas) and one US venue to be confirmed. The
third-place match is at Hard Rock Stadium in Miami.

**Are matches spread evenly across the three host countries?**
No. The US hosts 78 of the 104 matches; Mexico hosts 13; Canada hosts 13. All knockout matches
from the quarterfinals onward are in the US. If you're tracking a non-US-hosted nation's
matches, the early-round travel is more spread out; from R16 onward, all roads run through
the US venues.

## Internal-link spec (inbound)

- `/cities` hub.
- `/travel` hub (visa, budget calculator, tickets).
- Every `/cities/[slug]` page → "see all 16 host cities".
- Daily Briefing — travel-themed editions.
