---
name: campaign-brief
description: Turn a marketing goal into an executable KickOracle campaign brief — objective, ICP, ORB channel mix, deliverable list, theme/tagline, calendar-anchored timeline, success metric, and a delegation table. Use to scope any campaign before execution. Owned by @campaign-strategist.
---

# Skill: campaign-brief

Produces the brief the rest of the team executes against. A good brief makes every downstream
skill runnable without re-briefing.

## 1. Load context

- `context/MEMORY.md` — strategy (Path A), tournament timeline, ORB channels, the paid-conversion KPI.
- `brand-context/positioning.md` — ICP segments, the WC Pass / Premium funnel, differentiators.
- `brand-context/competitors.md` — threats and the battle-card to position the campaign against.
- `brand-context/voice-profile.md` — so the theme/tagline are on-voice.
- `context/learnings.md` → `## campaign-brief`.
- Source: `../docs/marketing/marketing-plan.md` (the master calendar and ORB plan).

## 2. Establish format

Confirm: the goal, the moment/trigger, and any hard constraints. Brief structure:

1. **Objective** — one sentence, tied to a KPI from `MEMORY.md`.
2. **Target segment** — the primary ICP segment (and secondary if any) from `positioning.md`.
3. **Theme + tagline** — one locked theme, one tagline; everything downstream echoes them.
4. **Channel mix (ORB)** — what runs on Owned, Rented, Borrowed; how Owned is strengthened.
5. **Deliverable list** — every asset the campaign needs (research, copy, creatives, page, report).
6. **Timeline** — dated against kickoff (Jun 11) / final (Jul 19). Cut anything that can't ship
   and be indexed in time — say so explicitly.
7. **Success metric** — the one number that decides if this worked.
8. **Delegation table** — deliverable → owning agent → skill.

## 3. Execute

- Calendar-realistic: if a deliverable can't make the window, rescope or cut it in the brief —
  don't leave it as a hope.
- Leverage-first: prioritize high-impact moves; don't pad the deliverable list with busywork.
- One theme only — a brief with two themes is two briefs.
- Tagline passes `voice-profile.md` (no hype, no banned terms; zh checked for `博彩`).

## 4. Wrap up

- Write to `output/research/{YYYY-MM-DD}-brief-{slug}.md`.
- Hand the brief to the root session to orchestrate. The delegation table is the orchestration plan.
- Append corrections to `context/learnings.md` → `## campaign-brief`.

## Done

Objective + ICP + theme + ORB mix + deliverables + dated timeline + success metric +
delegation table · calendar-realistic · tagline on-voice · file in `output/research/`.
