# SOP — running a full campaign package

How the team executes a complex, multi-deliverable campaign (research + brief + copy + creatives
+ page + report) as one connected package. This is the multi-agent orchestration flow.

## Trigger

A campaign-scale prompt at the root session, e.g.:

> "We're launching a Squad-Announcement Coverage campaign. Build the full package: market
> research on how rivals cover squad reveals, a campaign brief, a templated social post + carousel
> per team, a landing page for the squad hub, and a tracking report. Follow brand guidelines."

## Phase 1 — Plan (GSD)

1. Heartbeat first.
2. Root session writes `output/<campaign-slug>/PLAN.md`: the milestone list and the deliverables.
3. `@campaign-strategist` runs `campaign-brief` → locks objective, theme, tagline, ORB mix,
   timeline, success metric, and the **delegation table**.
4. Confirm the plan with the operator before executing.

## Phase 2 — Execute (delegate per the delegation table)

Run in dependency order — research feeds everything downstream:

1. `@market-researcher` → `market-research` / `keyword-research` → `output/research/<slug>/`.
2. `@content-creator` → `blog-writer` / `email-sequence` / `social-content` / `outreach-pitch`
   → `output/content/<slug>/`, `output/social/<slug>/`.
3. `@creative-designer` → `social-creative` / `landing-page` → `output/ads/<slug>/`,
   `output/pages/<slug>/`.
4. `@data-analyst` → set up the `campaign-report` / `data-dashboard` template → `output/reports/<slug>/`.

Not every step needs an agent — straightforward single assets can call the skill directly.
Research and strategy synthesis benefit from a focused agent; pure execution often doesn't.

## Phase 3 — Verify

Before declaring the campaign done, the root session checks:

- [ ] Every deliverable ties back to the one theme + tagline in the brief.
- [ ] Every asset matches `brand-context/voice-profile.md` (tone + banned words).
- [ ] Every Chinese surface grepped for `博彩`.
- [ ] Every file is in the right `output/<slug>/` folder with a dated name.
- [ ] Claims are sourced; no invented stats.
- [ ] The success metric is instrumented so the campaign can actually be measured.

## Phase 4 — Log

- Write the campaign summary to `context/memory/{date}.md`.
- Append any operator corrections to `context/learnings.md`.

## Connection rule

The whole point of a package is coherence. Five individually good assets that don't share a
theme is a failed campaign. The brief's theme and tagline are the thread — every deliverable
pulls on it.
