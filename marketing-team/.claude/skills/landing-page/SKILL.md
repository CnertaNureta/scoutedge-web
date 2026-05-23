---
name: landing-page
description: Build a responsive, on-brand KickOracle landing page (self-contained HTML/CSS) for a campaign, offer, or lead magnet. Use when a campaign needs a destination page. Owned by @creative-designer.
---

# Skill: landing-page

Builds a campaign landing page that looks intentional and converts — self-contained HTML/CSS,
ready to preview and hand to engineering.

## 1. Load context

- `brand-context/assets.md` — colors, typography, sizing. Verify `TODO-verify` tokens against
  `../tailwind.config.ts` and `../src/styles/` before building.
- `brand-context/voice-profile.md` — all page copy follows brand voice.
- `brand-context/positioning.md` — the differentiator and CTA destination.
- `context/learnings.md` → `## landing-page`.

## 2. Establish format

Confirm: campaign/offer, primary CTA + destination URL, ICP segment, locale(s). Default sections:

1. **Hero** — headline (opens with a number/name), one-line subhead, primary CTA, hero visual.
2. **Proof strip** — the verbatim-safe stats (10k sims, 48 teams, 19 languages, 16 cities).
3. **How it works / what you get** — 3 blocks, scale-contrast hierarchy, not a uniform card grid.
4. **The model angle** — the KickOracle-only credibility section.
5. **Secondary CTA** — repeat the primary action.
6. **Footer** — minimal; links to key destination URLs.

## 3. Execute

- Self-contained `index.html` + `styles.css` (or inline `<style>`). No build step required to
  preview.
- Follow the parent repo web rules: semantic HTML (`header`/`main`/`section`/`footer`), CSS
  custom properties for tokens, compositor-friendly motion (`transform`/`opacity` only),
  designed hover/focus/active states, explicit `width`/`height` on images, `font-display: swap`.
- Anti-template: real hierarchy, intentional spacing rhythm, depth/layering — not a stock
  centered-hero-plus-gradient-blob.
- Responsive: verify at 320 / 375 / 768 / 1024 / 1440 — no overflow.
- Accessible: contrast, focus order, `aria` labels, reduced-motion fallback.
- All copy passes `voice-profile.md`; zh pages grepped for `博彩`.

## 4. Wrap up

- Write to `output/pages/{YYYY-MM-DD}-{slug}/` (`index.html`, `styles.css`, assets).
- Add a `notes.md`: sections, CTA, breakpoints checked, anything engineering must wire up
  (real routes, analytics events).
- Append corrections to `context/learnings.md` → `## landing-page`.

## Done

Self-contained + previewable · semantic + accessible · responsive (no overflow) · designed
states · anti-template hierarchy · copy + `博彩` checked · files + notes in `output/pages/`.
