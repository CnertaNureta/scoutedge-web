---
name: blog-writer
description: Write an SEO-optimized, on-voice KickOracle blog post — match previews, group dossiers, host-city guides, data explainers, post-mortems. Use for any long-form article at /blog/[slug]. Owned by @content-creator.
---

# Skill: blog-writer

Writes a blog post that ranks, gets cited by AI Overviews, and is actually worth reading.

## 1. Load context

- `brand-context/voice-profile.md` + `brand-context/samples.md` — voice is judged against these.
- `brand-context/positioning.md` — the differentiator to lead with.
- `context/learnings.md` → `## blog-writer`.
- Any keyword map in `output/research/` for this topic.

## 2. Establish format

Confirm: topic, target keyword(s), ICP segment, target locale, and word count (default
1,200–1,800). Default structure (AI-search optimized):

1. **H1** — contains the primary keyword, opens with a number or a name (no "Welcome to").
2. **Lead** — 2–3 sentences, the answer/payoff up front, one proof point.
3. **Table of contents** — for posts over ~1,200 words.
4. **Body** — H2/H3 sections, scannable. Bullet points and one data table where it earns its place.
5. **A "what the model says" block** — the KickOracle-only angle (sims, edge vs market).
6. **CTA** — one link to a destination URL from `assets.md` (a tool/page, not the signup form).
7. **Internal links** — 3–5 to relevant hubs/spokes; **lead magnet link** if one fits.
8. **Schema note** — name the JSON-LD type the page should carry (Article, FAQPage, SportsEvent).

## 3. Execute

- Write in the KickOracle voice: data-led, dry, direct. Strip every hype word and exclamation mark.
- Every claim ties to a number, a source, or the model. No invented stats — request them from
  `@market-researcher` or `@data-analyst` if missing.
- Optimize for being *cited*: clear definitional sentences, fresh stats, a direct-answer lead.
- Structure for the buyer stage from the keyword map.
- Chinese-locale posts: grep for `博彩` before done; use `盘口` / `庄家赔率`.

## 4. Wrap up

- Write to `output/content/{YYYY-MM-DD}-blog-{slug}.md` with front-matter (title, slug, locale,
  target keyword, schema type, internal links).
- Re-read against `voice-profile.md` Do/Don't before declaring done.
- Append corrections to `context/learnings.md` → `## blog-writer`.

## Done

Voice + banned-words checked · keyword in H1/lead · claims sourced · internal links + CTA ·
schema type named · `博彩` checked for zh · file in `output/content/`.
