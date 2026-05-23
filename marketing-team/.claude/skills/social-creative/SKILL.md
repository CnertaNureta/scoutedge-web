---
name: social-creative
description: Design KickOracle social creatives — single posts, carousels, share cards, OG images — using the MCP image-generation tool. Use for any visual asset the audience sees. Owned by @creative-designer.
---

# Skill: social-creative

Generates on-brand visual creatives. Studies the reference library for *vibe*, then produces
custom designs — never copies a template.

## 1. Load context

- `brand-context/assets.md` — color tokens, typography, sizing, the data-viz scale. If tokens
  are `TODO-verify`, pull real values from `../tailwind.config.ts` / `../src/styles/` first.
- `brand-context/voice-profile.md` — any copy on a creative still follows brand voice.
- `templates/social-creatives/` — style reference library (vibe only).
- `context/learnings.md` → `## social-creative`.

## 2. Establish format

Confirm: format (single / carousel / share card / OG), platform + size (see `assets.md` sizing
table), the topic, and any data to feature (probabilities, ratings). Carousels: confirm slide
count and the narrative arc across slides (hook → build → payoff → CTA).

## 3. Execute

- **Requires the MCP image tool** — see `../.mcp.json.example`. If `/mcp` shows no image server
  connected, stop and tell the user to configure it; do not fake image output.
- Scan `templates/social-creatives/` and pick the closest style direction — borrow the vibe
  (layout energy, color mood, type treatment), not the literal design.
- Build prompts that bake in the brand: color tokens, typography character, big-number emphasis,
  the consistent 3-stop probability scale.
- Hierarchy through scale contrast; intentional spacing; depth/layering. No uniform-grid slop.
- Any text in the creative passes `voice-profile.md` and the `博彩` check.
- For a carousel, keep every slide visually consistent and the data scale identical across slides.

## 4. Wrap up

- Save images to `output/ads/{YYYY-MM-DD}-{slug}/` and write a short `notes.md` alongside:
  format, size, slide-by-slide description, the prompts used, the reference style borrowed.
- Append corrections to `context/learnings.md` → `## social-creative`.

## Done

MCP image tool used (not faked) · brand color/type verified · vibe borrowed not copied ·
consistent across slides · copy checked · files + notes in `output/ads/`.
