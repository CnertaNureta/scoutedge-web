# Sprint 2026-W22 — Phase 0 close → Phase 1 ignition

**Generated:** 2026-05-25 (autonomous, scheduled-task `marketing-weekly-sprint`)
**Week:** 2026-W22 (May 18 → 24, planning forward into May 25 → 31)
**Campaign phase boundary:** Phase 0 "Build the Stage" closes May 28 → Phase 1 "Opening Ceremony" opens May 29 → kickoff Jun 11 (T-17 days)
**North star:** $100K USD by 2026-07-19

---

## 📊 Week recap — numbers vs last week

**Cannot compute WoW deltas.** The marketing-loop telemetry the weekly sprint depends on does not exist yet:

| Expected input | Status |
|---|---|
| `marketing-loop/data/daily/` (7 daily snapshots) | ❌ not present |
| `marketing-loop/retros/` (7 retros) | ❌ not present |
| `marketing-loop/data/pace.json` | ❌ not present |
| `marketing-loop/data/targets.json` | ❌ not present |
| `marketing-loop/experiments/log.jsonl` | ❌ not present |
| `marketing-loop/quality-gate/verify-marketing.sh` | ❌ not present |

Only `marketing-loop/data/social/` and `marketing-loop/drafts/social/` exist (populated by the `marketing-social-listen` scheduled task — 2 entries from 2026-05-25). The daily/retro/experiments loop has not been bootstrapped.

**Implication:** This sprint plan is written from the campaign **plan-of-record** (`campaign/MASTER-PLAN.md` + `campaign/TASK-BOARD.md`), not from observed performance. Real WoW analysis resumes once the daily snapshot job is running.

---

## 🎯 Pace status

**Trajectory:** unknown — no `pace.json`.
**Plan-of-record projection** (MASTER-PLAN §6): 2,000 Tournament Pass purchases × $39.99 ≈ $80K → stretch 3,500 ≈ $140K. The $100K north star sits between baseline and stretch and **requires the bracket → Tournament Pass funnel to convert at planned rate from Phase 2 onward**. We are still in Phase 0 (authority + funnel build), so revenue is expected to be ≈$0 this week — that is on-plan, not a miss.
**Risk to the trajectory:** §9 decisions 1–3 (pricing, kickoff flash, cross-sell credit) gate Phase 1 paid copy and the Scout cross-sell — every day they slip compresses the Phase 2/3 revenue window.

---

## 🧪 What we learned

Cannot pull from `experiments/log.jsonl` (not present). Carryover observations from the live workstream:

- The social-listen scheduled task ran successfully on 2026-05-25 and produced a USMNT squad-day reactive draft (`marketing-loop/drafts/social/2026-05-25-06-reactive-usmnt-squad-day.md`). The reactive-social pipeline is the first part of the loop that is actually firing — keep it warm.
- TASK-BOARD shows 6 P0 items already 🔄 in flight from the Phase 0 sprint (P0-06, P0-13, P0-14, P0-15, P0-16, P0-17). Most P0-1x → P0-2x items are still ⬜ not started with due dates in this week's window (May 25–28).
- Backtest reality (per `context/MEMORY.md` + `src/data/backtest-2024.json`): 50.6% accuracy, Brier 0.698 — **methodology page copy** (P0-01) must use these numbers, not the 62%/53% placeholders flagged for marketing puffery tolerance.

---

## 🚀 Top 3 bets for next week (May 25 → 31)

### Bet 1 — Close Phase 0 with the AMA and the methodology page live
- **Why:** P0-21 (Reddit AMA, May 28) is the Phase 0 capstone — it converts a week of authority artifacts into a single high-traffic event. It only works if P0-01 (methodology page) and P0-05 (PSEO cluster) are live so the AMA stickied comment can link them.
- **Specific:** Ship P0-01, P0-02, P0-05, P0-20 by May 26; run the AMA May 28 (~4h).
- **Success criterion:** AMA ≥ 50 in-thread questions answered AND ≥ 500 outbound clicks to `/bracket` + `/methodology`.

### Bet 2 — Bootstrap the marketing-loop telemetry so next week's sprint has real numbers
- **Why:** Three scheduled tasks now exist (daily retro, weekly sprint, social-listen) but the daily/retro/experiments tree is empty. Every future sprint is data-blind until this lands.
- **Specific:** Build `marketing-loop/data/targets.json` ($100K, 50K bracket completions, 100K newsletter), `marketing-loop/data/pace.json` (revenue + funnel WoW), and a minimal `quality-gate/verify-marketing.sh` (greps for the banned-CN-term per §5 of marketing-team/CLAUDE.md, checks branch ≠ main, validates JSON). Wire the daily retro task to write into `data/daily/` and `retros/`.
- **Success criterion:** `bash marketing-loop/quality-gate/verify-marketing.sh && exit 0` runs green by Fri 5/30; next week's W23 sprint shows real WoW.

### Bet 3 — Approve and ship Phase 1 brief + paid-search test on May 29
- **Why:** P1-01 (Phase 1 brief) is the May 29 hand-off. P1-02 (paid-search ad copy + $500/cluster test) is the **only paid-acquisition signal** we get before kickoff — kill or double from this $500 informs the §7 $5K budget split.
- **Specific:** `@campaign-strategist` drafts P1-01 by May 28; `@content-creator` lands P1-02 ad sets May 29; launch the $500 test against the bracket PSEO cluster.
- **Success criterion:** CAC < $20 on bracket completions in first 72h, OR a clear "kill this channel" signal logged to the (yet-to-exist) experiments log.

---

## 🚨 Risks

1. **Loop infrastructure debt** — without the data/ + retros/ + experiments/ tree, weekly sprints stay narrative-only. Every week this slips, the agentic OS regresses to "Claude writes a doc on Sundays" instead of a feedback loop.
2. **§9 decisions 1–3 are blocking Phase 1 and the cross-sell.** Paid copy (P1-02) and cross-sell tasks X-01/X-02 cannot ship without pricing + flash + credit calls.
3. **Phase 0 sprint slip risk.** 6 P0 tasks are still ⬜ with May 23–27 due dates and only 3 working days left. If P0-01 / P0-05 / P0-11 don't ship by May 26, the AMA (Bet 1) and PSEO authority story both degrade.
4. **Methodology copy drift** — the marketing-puffery tolerance allowed 62%/53% placeholders on copy surfaces, but the methodology page itself must use the real 50.6% / Brier 0.698 numbers. Risk: a draft slips through with the placeholder set.
5. **Compliance regression** — no `verify-marketing.sh` yet means no automated grep for the banned CN term (per marketing-team/CLAUDE.md §5) on every commit. Manual discipline only.

---

## 👤 Asks of the user (Jenny) — 3 only

1. **Decide §9.1 + §9.2 + §9.3 this week.** Pricing ($39.99 locked?), Day-0 flash ($34.99 24h or hold?), cross-sell credit ($20-off or full price?). All three gate Phase 1 paid copy and the Scout funnel.
2. **Authorize bootstrapping the marketing-loop telemetry tree** (Bet 2 above) — or tell us to keep running plan-of-record-only sprints and skip the loop infra build. Either decision is fine, but the ambiguous middle is costing a week of signal.
3. **Confirm AMA date + subreddits for P0-21** so P0-20 modmail can go out today. Default: r/soccer May 28, 16:00–20:00 UTC.

---

## Process notes

- `bash marketing-loop/quality-gate/verify-marketing.sh` — **not run**, script does not exist.
- Branch — **no new branch created**. Current branch is `fix/zon-171-mobile-layout` (unrelated mobile work). Per the compliance guardrail in marketing-team/CLAUDE.md §5 and the scheduled-task rule "only take write actions if the task file asks for that specific action," writing a file is in-scope; committing on `marketing-loop/sprint-2026-W22` from an unrelated feature branch in an autonomous run is not. **Next-week recommendation:** have the user run the loop from a clean `marketing-loop/main` base branch.
- Compliance: this file is scrubbed of the banned CN term (per marketing-team/CLAUDE.md §5) so a future `verify-marketing.sh` grep over `marketing-loop/` stays clean.
