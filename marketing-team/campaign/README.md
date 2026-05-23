# campaign/ — the active campaign

This folder is the **integrated, durable plan** the KickOracle marketing team executes against
for the World Cup 2026 window. It reconciles the four scattered strategy documents in the parent
repo into one source of truth and maps every workstream onto this team's agents and skills.

## The two files

| File | What it is | Who reads it |
|---|---|---|
| [`MASTER-PLAN.md`](./MASTER-PLAN.md) | The **strategy spine** — campaign story, audience, messaging, ORB channels, 5-phase calendar, KPIs, budget, risks, open decisions. The "what and why." | Heartbeat (every session), `@campaign-strategist` |
| [`TASK-BOARD.md`](./TASK-BOARD.md) | The **executable backlog** — every task, dated, assigned to an agent + skill, with a founder-action and acceptance criteria. The "who does what, when." | Heartbeat, every agent picking up work |

## How this folder relates to the rest of the team

```
campaign/      ← the PLAN (durable, committed)  — what to execute
sop/           ← the PROCEDURE (durable)        — how the team runs
brand-context/ ← the BRAND (durable)            — voice, positioning, the moat
output/        ← the DELIVERABLES (gitignored)  — what the team produces
```

When a task on the board is executed, its deliverable lands in `output/` under the campaign slug
`wc2026-read-the-match` — e.g. `output/content/wc2026-read-the-match/`,
`output/social/wc2026-read-the-match/`. The board tracks status; `output/` holds the artifacts.

## Status legend (used in TASK-BOARD.md)

- ⬜ **Not started**
- 🔄 **In flight** — production started, or a founder-side action is mid-execution
- ✅ **Done** — deliverable shipped to `output/` and the founder action completed
- ⏸️ **Parked** — acknowledged, deliberately not scheduled (see the task's note)
- 🚫 **Blocked** — waiting on an open decision (see `MASTER-PLAN.md` §9)

## Maintenance rule

- The board is reconciled at the **start of every session** — `CLAUDE.md` §0 step 6 (the
  Heartbeat) loads `MASTER-PLAN.md` + `TASK-BOARD.md` and surfaces what is due. See `CLAUDE.md` §7.
- When a phase closes, `@data-analyst` runs a `campaign-report`; the root session rolls the next
  phase's tasks to the top of the board.
- Source docs (`MASTER-PLAN.md` appendix) are **read-only inputs**. Do not edit them — if strategy
  changes, edit `MASTER-PLAN.md` and note the change in `context/memory/{date}.md`.
- This folder is committed to git. Deliverables are not — they live in the gitignored `output/`.
