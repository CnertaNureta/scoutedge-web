# Team-Preview Template + Production Runbook — P0-06

**Campaign:** Read the Match · WC 2026 (`wc2026-read-the-match`) · Phase 0
**Board task:** P0-06 — 48 team tactical previews · owner `@content-creator` · skill `blog-writer`
**Produced:** 2026-05-22 · by the marketing-team root session
**Deliverable type:** reusable template (the pattern the 48 previews are filled from)

This is the "build the template once, run it 48×" artifact. It standardizes the team preview so
the content factory can ship 8/day on-voice without re-briefing. The worked example
`2026-05-22-team-preview-argentina.md` shows it applied.

---

## 0. What a team preview is

A magazine-style editorial brief for one nation, published at `/teams/[nation]` (and refreshed
the moment that nation's 26-player squad drops). It is **not** a stat dump — it is the
"intelligent fan companion" reading the team before the tournament, in the KickOracle voice.

Every preview carries the campaign banner and serves three of the four campaign messages:
- **M1** "probability you can argue with" — the *From the Editors* panel.
- **M2** "all 48 nations, 19 languages" — the preview exists *because* we cover every nation.
- **M4** "You vs. the Oracle" — the closing bracket CTA.

---

## 1. Structure (fill every `{{placeholder}}`)

```
★ KICK ORACLE · ISSUE 15 · WORLD CUP 2026 INTELLIGENCE

# {{nation}} at the World Cup: {{one-line editorial angle}}

By M. Ribeiro · KickOracle desk · EST. 2024 · Updated {{last_update_date}}

[LEAD — 2–3 sentences. Open with a number or a name. State the angle. One proof point.]

## The squad
[The 26, read — not listed. What the selection says. {{notable_omission}} and what the model
makes of it. Reference the announcement date.]

## The model's read
- Win the tournament: {{model_title_pct}}%   (market: {{market_title_odds}} → edge {{edge_pp}} pp)
- Advance from Group {{group_letter}}: {{model_advance_pct}}%
- Squad chemistry: {{chemistry_rating}}/100   ·   Morale: {{morale_rating}}/100
- Projected route: {{route_one_liner}}
[One paragraph: what the model weighs heaviest for this team, and the one input it is least sure of.]

## One to watch
[{{player_to_watch}}] — {{player_ovr}} OVR. [One specific, surprising model-backed number:
{{player_stat}}. Why it matters for this squad.]

## From the Editors
[M1 panel — 2–3 sentences. The honest uncertainty: what would have to happen for the model to be
wrong, stated plainly. "Probability, not certainty. Argue with us." Never gloat, never overclaim.]

## Your turn
[M4 CTA — one line + link to /bracket: "Think the model has {{nation}} wrong? Set your bracket
and see where you disagree." → kickoracle.com/bracket]

---
Internal links: Group {{group_letter}} dossier · Power Rankings · {{player_to_watch}} card · /predict
Schema: SportsTeam + Person ({{player_to_watch}}) + FAQPage + BreadcrumbList
```

Length: **700–1,100 words.** Long enough to rank and be cited, short enough to ship 8/day.

---

## 2. Voice (from `brand-context/voice-profile.md`)

- Editorial-magazine, data-led, dry, approachable. Open with a number or a name.
- Every claim ties to a number, a source, or the model — see §3, no invented data.
- Never gloat. State the call and the reasoning; let the reader judge.
- Sophisticated, never the gambler idiom. No "lock", no "value bet of the tournament".
- The byline `M. Ribeiro · KickOracle desk · EST. 2024` carries M3 (independent, non-FIFA).

## 3. Data — every number is a placeholder, never invented

The marketing team writes the *prose*; the *numbers* come from the product. Do not fabricate a
single figure. Fill placeholders from these sources, or leave the placeholder and flag it:

| Placeholder | Source |
|---|---|
| `{{squad_26}}`, `{{notable_omission}}` | The official squad announcement (the trigger event). |
| `{{model_title_pct}}`, `{{model_advance_pct}}`, `{{route_one_liner}}` | KickOracle model — the live `/teams/[slug]` page or the model API. |
| `{{chemistry_rating}}`, `{{morale_rating}}` | KickOracle chemistry/morale metric (the unique differentiator). |
| `{{market_title_odds}}`, `{{edge_pp}}` | Consensus `庄家赔率` feed. Frame as edge-vs-market, never as a betting tip. |
| `{{player_to_watch}}`, `{{player_ovr}}`, `{{player_stat}}` | Player card data from `/teams/[slug]/players/[player]`. |

If a number is not yet available, keep the `{{placeholder}}` and add `<!-- DATA NEEDED: ... -->`
— the preview ships when the squad drops, and the data lands with it.

## 4. Angle by team tier

The structure is fixed; the **angle** (the H1 and lead) shifts:

- **Marquee** (Argentina, Brazil, France, England, Spain): the angle is *tension with the
  consensus* — where the model agrees, where it quietly disagrees with the favourite framing.
- **Mid-tier** (USA, Mexico, Netherlands, Croatia, Morocco…): the angle is *the realistic ceiling*
  — the route, the one game that decides their tournament.
- **Long-tail** (Iran, New Zealand, smaller qualifiers): the angle is *the model's surprise* — the
  one number that is higher than anyone expects, the qualifying story, one player worth the watch.
  This is where M2 ("all 48 nations") earns its keep — nobody else covers these seriously.

## 5. Compliance & localization

- English previews: no `博彩` risk. EN ships first.
- Localized versions (ES, PT priority — `MEMORY.md` multilingual cutoff): translate the content,
  not just the chrome. **Grep every `zh` localization for `博彩` before publish** (`CLAUDE.md` §5);
  use `盘口` / `庄家赔率`.

---

## 6. Production runbook (the 8/day line)

P0-06 done-when: *48 previews in `output/content/`, 8/day from 5/24, each linking to the bracket.*

### Order — squad-drop driven, not alphabetical

Squads roll **May 14 → Jun 1**. Publish a team's preview in the 24h after its squad drops (the
social react fires within 1h — see the social kit). Until a squad is confirmed, draft the preview
with `{{squad_26}}` as a placeholder so it ships the moment the announcement lands.

| Day | Batch (8/day) | Priority |
|---|---|---|
| Sat May 24 | 8 — teams whose squads already dropped + the 5 marquee nations | Marquee first (most search volume) |
| Sun May 25 | 8 — Group A–C remainder | — |
| Mon May 26 | 8 — Group D–F remainder | — |
| Tue May 27 | 8 — Group G–I remainder | — |
| Wed May 28 | 8 — Group J–L remainder | — |
| Thu May 29 | 8 — long-tail + any late squads | — |
| → Jun 3 | refresh pass: any team whose squad dropped late or changed | per `P1-08` wrap |

### Per-preview workflow

1. Draft from this template — prose complete, `{{placeholders}}` in.
2. On squad announcement: fill `{{squad_26}}` + the model placeholders from the live data.
3. Voice check against `brand-context/voice-profile.md` (Do/Don't table).
4. Add the SportsTeam + Person + FAQPage + BreadcrumbList schema.
5. Confirm the `/bracket` CTA + 3–5 internal links resolve.
6. **Founder action:** publish to `/teams/[nation]`, submit the URL to GSC.
7. Fire the squad-announcement social react (social kit) pointing at the new preview.

### Acceptance (per preview)

On-voice · every number sourced or flagged `DATA NEEDED` (none invented) · bracket CTA present ·
schema specified · 700–1,100 words · ≥1 genuinely human-voiced editorial paragraph (campaign
risk R3 — protects the PSEO cluster from a spam flag).

---

## 7. Status

- ✅ Template + runbook — this file.
- ✅ Worked example — `2026-05-22-team-preview-argentina.md` (marquee tier).
- ⏭ 47 previews remain on the 8/day line from May 24. Owner `@content-creator`; founder publishes.
- Pairs with `output/social/wc2026-read-the-match/2026-05-22-squad-announcement-social-kit.md`.
