# Assets — KickOracle visual & channel reference

Loaded by creative + social skills. Visual values marked `TODO-verify` must be confirmed against
the live site (`../tailwind.config.ts`, `../src/styles/`, kickoracle.com) before a creative skill
treats them as final. Heartbeat flags this file if it goes >30 days stale.

## Identity

- **Brand name**: KickOracle (one word, capital K, capital O).
- **Domain**: kickoracle.com
- **Platform / company**: ScoutEdge (internal — not used in consumer marketing).
- **Tagline (live, primary — do not rewrite)**: *"Read the match BEFORE it happens. Probability
  you can argue with — at the pub."*
- **Visual identity**: editorial-magazine — high production values, an "ISSUE NN" cover/issue
  motif. Creatives should feel like a sports magazine spread, not a stats dashboard or a betting
  card. This is a named differentiator (`positioning.md`, `competitors.md`).
- **Campaign sub-lines** (per-campaign, secondary — never replace the tagline): keep them on the
  same axis — depth, all 48 teams, "you vs. the Oracle". Run through `voice-profile.md` first.

## Color — verified 2026-05-22 against `../tailwind.config.ts`

KickOracle runs a **dark theme** (`darkMode: 'class'`, background `#121412`). Creatives match the
product: deep green-black surfaces, a soft pitch-green primary, gold + coral accents.

| Token | Role | Hex |
|---|---|---|
| `background` / `surface` | page background | `#121412` (near-black, green-tinted) |
| `surface-container` | raised card / panel | `#1e201e` |
| `surface-container-low` | subtle panel | `#1a1c1a` |
| `surface-container-high` | elevated panel | `#292a28` |
| `primary` | brand green / accent | `#a0d494` |
| `primary-fixed` | bright green (emphasis) | `#bcf0ae` |
| `primary-container` | deep green fill | `#0f3d0e` |
| `on-surface` | primary text | `#e3e3df` |
| `on-surface-variant` | muted / caption text | `#c2c9bb` |
| `secondary` | coral — downside / model-miss | `#ffb4aa` |
| `tertiary` | gold — highlight / draw | `#e9c400` |
| `outline` / `outline-variant` | borders | `#8c9387` / `#42493f` |

**Data-viz 3-stop probability scale** (consistent — never recolor per asset):

| Stop | Hex | Use |
|---|---|---|
| Home / favourable | `#a0d494` (primary green) | home-win probability, easy, model-right |
| Draw / neutral | `#e9c400` (tertiary gold) | draw probability, medium |
| Away / downside | `#ffb4aa` (secondary coral) | away-win probability, hard, model-miss |

Border radius: `1rem` / `1.25rem` / `1.5rem` (xl / 2xl / 3xl).

## Typography — verified 2026-05-22 against `../src/app/fonts.ts`

The product ships six families. For marketing creative use this hierarchy:

| Role | Font | Use |
|---|---|---|
| **Display** | **Bebas Neue** | Big numbers — probabilities, ratings, counts. Loud, condensed, the brand signal. |
| **Headline** | **Epilogue** | Headlines, post titles, hero copy. |
| **Body** | **Manrope** | Body copy, captions. |
| Condensed | Oswald | Match cards, labels, ticker-style text. |
| Mono | JetBrains Mono | Stat readouts, data tables, model figures. |
| Label | Plus Jakarta Sans | UI-style labels, badges. |

Rule: big numbers in **Bebas Neue**, set large — probabilities and ratings are visually loud.
Keep any single creative to ~2–3 of these families. Font files live in `../public/fonts/`.

## Logo — verified 2026-05-22

- Mark: `../public/favicon.svg` (scalable). App icon: `../public/apple-touch-icon.png`.
- Default share image: `../public/og-default.png`.
- Use the supplied mark; do not redraw it. Never place it on a busy photo without a scrim.

## Channels & handles

| Channel | Handle / URL | Notes |
|---|---|---|
| X / Twitter | `@KickOracle` | Primary rented channel |
| TikTok | `@scoutedge` | Short-form recaps, player cards |
| Instagram | `@scoutedge` | Visual-first, stories during matches |
| YouTube Shorts | `@scoutedge` | Repurposed TikTok |
| Newsletter | `kickoracle.beehiiv.com` (Beehiiv) | #1 owned CTA · 42K subscribers (4.8 rating) · highest-LTV conversion path |
| Reddit | r/soccer, r/worldcup, country subs | Data-rich only — never raw predictions |

## Key destination URLs (every social post links to one of these, not to signup directly)

`/predict` · `/predictions` · `/power-rankings` · `/bracket` · `/cities` · `/cities/[city]` ·
`/daily-briefing` · `/leagues/create` · `/groups/[slug]` · `/teams/[team]` · `/blog/[slug]` ·
`/play/quiz` · `/pricing` (soft only)

## Image generation

Social creatives are generated via an MCP image tool — see `../.mcp.json.example`. The
`social-creative` skill scans `templates/social-creatives/` for style reference (vibe, not copy).

## Output sizing reference

| Use | Size |
|---|---|
| X single image | 1600×900 |
| Instagram / carousel slide | 1080×1350 |
| TikTok / Reels / Shorts cover | 1080×1920 |
| OG / share card | 1200×630 |
