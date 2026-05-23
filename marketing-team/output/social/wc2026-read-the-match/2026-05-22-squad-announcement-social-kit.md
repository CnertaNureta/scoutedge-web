# Squad-Announcement Social React Kit — P0-06 companion

**Campaign:** Read the Match · WC 2026 · Phase 0
**Skill:** `social-content` · owner `@content-creator`
**Produced:** 2026-05-22
**Pairs with:** `output/content/wc2026-read-the-match/2026-05-22-team-preview-template.md`

The react layer for the team-preview rollout. When a nation's 26-player squad drops (rolling
**May 14 → Jun 1**), this fires within **~1 hour** and points traffic at that nation's preview
(`/teams/[nation]`). 48 squad drops = 48 branded long-tail spikes. The blog preview is the
destination; social is the siren.

**Standing rules** (`brand-context/`): every post links to a destination URL on kickoracle.com,
never the signup form. ≤5 hashtags. Functional emoji only. Never gloat. Numbers are placeholders
— fill from the model/`/teams/[slug]`, never invent (template §3).

---

## X / @KickOracle — squad-drop react (rotate A / B / C across the 48)

**Variant A — the model reacts to the selection:**

```
{{flag}} {{nation}}'s 26 is in.

The model's read: {{model_title_pct}}% to win it all, {{model_advance_pct}}% out of Group {{group}}.
Chemistry {{chemistry_rating}}/100 — {{one-line: where that ranks}}.

{{notable_omission}} is the call people will argue about. Our brief on why it matters:
kickoracle.com/teams/{{nation_slug}}
```

**Variant B — the one number (3-line):**

```
{{nation}} named their squad. One number stands out:

{{player_to_watch}} — {{player_stat}}. The model says watch this.

Full {{nation}} brief → kickoracle.com/teams/{{nation_slug}}
```

**Variant C — model vs market:**

```
{{nation}}'s 26 is set.

Bookmakers: {{market_title_odds}} to lift the trophy.
KickOracle model: {{model_title_pct}}%.
Edge: {{edge_pp}} pp.

Where we disagree, and why → kickoracle.com/teams/{{nation_slug}}
```

Rotate A/B/C so the 48-team feed never looks templated. Marquee nations → Variant C (the
argument travels). Long-tail nations → Variant B (one surprising number is the whole hook).

## X — thread (marquee squads only)

Top tweet = Variant A. Then 2–3 replies: one on the spine/chemistry, one on the projected route,
one on the honest uncertainty (the *From the Editors* line). Close on the `/bracket` CTA:
`Think we've got {{nation}} wrong? Set your bracket → kickoracle.com/bracket`

## TikTok / Reels — @scoutedge — 30s squad-reaction

```
[0–3s · text on the crest] "{{nation}} just named their World Cup squad."
[3–10s · the 26 animate in] "26 players. Here's the one the model cares about most."
[10–22s · player card on screen] "{{player_to_watch}} — {{player_stat}}. {{one line: why}}."
[22–27s · the probability bar — green/gold/coral] "The model gives {{nation}} {{model_title_pct}}%."
[27–30s · text only, no VO] "Full brief in bio. kickoracle.com"
```

Caption: `{{nation}}'s 26 is in — and the model has opinions. Brief in bio. #worldcup2026 #{{nation_tag}} #footballai`
Hashtags: 5 max, half generic / half specific.

## Carousel spec — @creative-designer · `social-creative` (IG / X, 1080×1350)

5 slides, dark theme, verified palette (`brand-context/assets.md`):

1. **Cover** — crest + "{{nation}} · THE 26 · ISSUE 15". Bebas Neue display.
2. **The squad** — the 26 as a clean grid; highlight {{notable_omission}}-adjacent context.
3. **The model's read** — the 3-stop probability bar (home green `#a0d494` / draw gold `#e9c400` /
   downside coral `#ffb4aa`), title % + advance %.
4. **One to watch** — {{player_to_watch}}, the big OVR number in Bebas Neue, the one stat.
5. **CTA** — "You vs. the Oracle" + kickoracle.com/teams/{{nation_slug}}.

## Reddit — data-rich only, no raw promo

Do **not** post a squad-drop promo to r/soccer. If a squad drop is genuinely contested, a
data-led comment in the existing match/squad megathread is fine: lead with the model's chemistry
read and the *one* surprising number, link the preview once if asked. Country subreddits
(r/argentina, r/Brasil…) only in-language and only if the preview is localized.

---

## The 1-hour react workflow

1. **Squad drops** (founder or an alert catches it).
2. The team's preview — already drafted from the template — gets its `{{squad_26}}` + model
   placeholders filled and is published to `/teams/[nation]` (template §6 workflow).
3. Pick the X variant by tier (marquee → C, long-tail → B, else A). Fill placeholders from the
   *same* model data used in the preview — the numbers must match the preview exactly.
4. Voice check (`voice-profile.md` Do/Don't) · ≤5 hashtags · destination URL resolves · no gloat.
5. **Founder action:** post from `@KickOracle`; queue the TikTok/carousel for same-day.
6. zh / localized variants: grep for `博彩` before posting (`CLAUDE.md` §5).

**Acceptance:** posted within ~1h of the squad announcement · numbers match the published
preview · links to `/teams/[nation]` · variant rotated · on-voice.

## Status

- ✅ React kit — this file. Templates A/B/C, thread, TikTok, carousel spec, Reddit guidance, workflow.
- ⏭ Fires per squad drop, May 14 → Jun 1. Owner `@content-creator`; founder posts.
- Creative slides: hand the carousel spec to `@creative-designer` · `social-creative`.
