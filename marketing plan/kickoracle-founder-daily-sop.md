# KickOracle — Founder Daily 30-Minute SOP
## Dual-funnel operations for one human + agent stack · 67-day campaign window

**Purpose:** Make a 67-day dual-funnel campaign actually sustainable for a solo founder. Without a rhythm, the campaign breaks in week 3 and you burn out before the knockouts. With this rhythm, you ship every day, sleep eight hours, and have a defensible "off" weekend.

**Time budget:** 30 minutes per weekday, 0 minutes Saturday, 30 minutes Sunday (planning). Tournament-phase days (when matches are playing) add 15 minutes of evening triage. Knockout-round days add 30 minutes. No exceptions outside that envelope.

**Operating principle:** **You are the editor and the on-call. Everything else is agents.** Anything that doesn't require your judgment, voice, or relationship belongs in the agent queue. Anything that does require it gets 30 minutes a day, no more.

---

## 1. Phase-aware daily structure

The SOP adapts to where in the campaign you are. Three modes:

| Phase | Date range | Mode | Time budget |
|---|---|---|---|
| **Pre-tournament sprint** | Day −22 to Day 0 (May 21 – Jun 11) | Build mode | 30m/day weekday |
| **Group stage** | Day 0 to Day 16 (Jun 11 – Jun 27) | Daily mode | 30m + 15m evening |
| **Knockouts** | Day 17 to Day 38 (Jun 28 – Jul 19) | Drama mode | 30m + 30m evening + 30m sat |
| **Post-final** | Day 38 onward | Retention mode | 30m, MWF only |

---

## 2. Pre-tournament sprint mode — Day −22 to Day 0

### Daily structure (30 min)

```
07:00–07:10  Morning intake (10 min)
07:10–07:25  Editorial review (15 min)
07:25–07:30  Dispatch & queue (5 min)
```

### Morning intake (10 min)

The single most important habit. Run **before** you open Twitter, Slack, or email.

- Check overnight agent output queue (dispatcher dashboard or simple TASKS.md) — what shipped?
- Open the verify-script output from the SEO sprint (`scripts/seo-verify.sh`) — any new red flags?
- Check Search Console daily summary — indexation issues? click drop?
- Check `/scout/roi` ledger — did anything settle overnight that needs attention?
- Open Stripe dashboard — yesterday's purchases, by SKU

What you're looking for: anything that requires *your* decision in the next 30 min. Anything else goes in the dispatch queue.

### Editorial review (15 min)

This is where you protect the brand voice. Agents draft; you sign off.

Rotate by day of week:

| Day | Editorial focus |
|---|---|
| **Mon** | Week's Daily Briefing template review + Power Ranking update sign-off |
| **Tue** | Tournament Pass content: review 2 team previews from agent queue (8 to ship total this week) |
| **Wed** | Scout Pass content: review 2 sharp threads + ledger writeup |
| **Thu** | PSEO / SEO: review 2 landing pages from agent queue + check hreflang verify |
| **Fri** | Outreach: review 5 journalist or podcast pitches before send |

Each review is ~3 min per item. Approve, mark-up, or kill. Never spend more than 5 min on a single asset — if it's that bad, kill and re-dispatch.

### Dispatch & queue (5 min)

Update the task tracker. Add new asks. Re-prioritize. Send the day's agent prompts.

End-of-session checklist (~30 seconds):
- [ ] Today's tasks dispatched
- [ ] No blockers parked unaddressed
- [ ] Tomorrow's editorial focus pre-loaded

---

## 3. Group stage mode — Day 0 to Day 16 (June 11 – June 27)

The tournament is live. Daily Briefing ships every morning. Daily mode adds 15 evening minutes.

### Morning (07:00–07:30 · 30 min)

```
07:00–07:05  Daily Briefing pre-flight (5 min)
07:05–07:15  Tournament Pass pulse (10 min)
07:15–07:25  Scout Pass pulse (10 min)
07:25–07:30  Dispatch (5 min)
```

#### Daily Briefing pre-flight (5 min)
- Agent has drafted the day's Daily Briefing (EN + ES + PT) by 06:30
- You read the EN version end-to-end, mark up if needed
- Approve send (target send time: 06:00 ET → user's morning kickoff)

#### Tournament Pass pulse (10 min)
- Check overnight Tournament Pass purchases
- Read 5 Bracket leaderboard standings (look for stories — first-time-tournament-pass-holders, surprising upsets)
- Read 3 user emails (no more — agents handle the rest)
- Approve / kill the day's social posts (X, Reddit, podcast outreach)

#### Scout Pass pulse (10 min)
- Check overnight Scout Pass signal performance from `/scout/roi`
- Review yesterday's settled signals — any anomalies that need a human note?
- Read the Telegram public channel — what's the chatter?
- Approve today's sharp thread (3pm UTC post for European bettor primetime)
- Check Team License demo pipeline — any new requests?

#### Dispatch (5 min)
- Sign off on tomorrow's editorial focus
- Add any reactive tasks (an opportunity, a complaint, a press inquiry)

### Evening triage (after the day's matches end · 15 min)

Only if there are matches that day. If it's a rest day, skip.

- Read the auto-generated "Oracle was right/wrong" teardown from the agent queue
- Approve / edit the evening newsletter follow-up if needed
- Check that `/scout/roi` updated correctly within SLA — if it didn't, ping the on-call function
- Look at one number: today's checkout_complete count for both products. If it's significantly above/below expectation, write a 2-line note about why
- Bed by 22:00 unless there's an actual incident

### What evenings are NOT for
- Writing copy from scratch
- Pitching journalists (do it Friday mornings)
- "Just one quick check" on the analytics dashboard at 23:30
- Replying to angry bettor DMs (the agent queue catches and triages these)

---

## 4. Knockout mode — Day 17 to Day 38 (June 28 – July 19)

Knockouts are when the campaign gets viral. Drama mode adds 30 min evening + an active Saturday window.

### Daily (Mon–Fri morning · 30 min, same structure as group stage)

### Daily evening triage (post-match · 30 min, longer than group stage)

Knockout matches are higher stakes — more media interest, more chances for the model to be loudly wrong or right.

- Read the post-match teardown (10 min) — these get pitched to The Athletic / ESPN / Guardian
- Review founder Twitter draft thread on the marquee match (5 min)
- Approve PR pitch send for the next round's contrarian pick (5 min, once per round)
- Spot-check `/scout/roi` settlement (5 min)
- Check Telegram public channel + paid channel pulse (5 min)

### Saturday window (08:00–08:30 · 30 min)

- Weekly metrics review — both funnels — for the week just ended
- Decide on next-week's PR pitch round target (single decision)
- Read agent-generated retention plan for the post-tournament window

### Sunday window (08:00–08:30 · 30 min)

Planning, not execution.

- Set the week's editorial focus by day
- Re-prioritize agent queue based on what worked / didn't last week
- Update the SOP itself if a rhythm broke — what changed? (Continuous-improvement habit; the SOP is not sacred.)

---

## 5. Post-final retention mode — Day 38 onward

The tournament is over. Volume drops, audience expectations don't.

### MWF only · 30 min · no weekend obligations

Monday: Tournament-end retention email sequence + Premier League preview seed content
Wednesday: Scout Pass continuity push (Premier League / Champions League adapt the model)
Friday: Reflect on what worked; archive campaign assets; one big retro decision per week

This is *also* when you decompress. 48–72 hour fully-off window after the final whistle is mandatory.

---

## 6. The agent queue — what agents own daily

| Agent role | Daily output | Founder touch |
|---|---|---|
| **Editorial agent (Tournament voice)** | Daily Briefing (EN), 2 team previews, 1 evening teardown | Mon morning template review + daily 2-min approve |
| **Editorial agent (Scout voice)** | Daily sharp thread, sharp X thread, ledger weekly writeup | Wed morning review + daily 1-min approve |
| **Translation agent** | ES + PT versions of Daily Briefing | Sun spot-check 1 issue per week |
| **PSEO agent** | 2 landing pages/day, internal linking, schema | Thu morning review |
| **Outreach agent** | 5 journalist pitches/week, 5 newsletter swap follow-ups | Fri morning review + send approval |
| **Analytics agent** | Daily auto-DM: 4-number dashboard at 06:55 | Glance in the 07:00 intake |
| **Lifecycle agent** | Re-engagement emails, post-match emails, refund handling | None unless escalation |
| **SEO verify agent** | Daily `scripts/seo-verify.sh` run + diff alert | Glance in the 07:00 intake |
| **Customer-support agent** | First-line response to all emails; escalate the 1% that need founder | Read 3 DMs/day to keep voice tuned |
| **Ledger settlement agent** | Auto-settles signals within SLA; alerts on anomaly | Spot-check at evening triage |

**Total agents:** 10. Realistic agent inference cost during tournament: ~$30/day. Worth it.

---

## 7. Escalation triggers (when the 30-min envelope breaks)

These warrant blowing past the daily budget, with an explicit "extra time" log.

| Trigger | Response |
|---|---|
| Stripe purchases drop >50% day-over-day | Diagnostic session (up to 90 min); check funnel events for break |
| Hreflang validation goes red in Search Console | 60-min fix session; this is a critical issue |
| /scout/roi falls behind SLA by >30 min | On-call for the duration of the lag; root-cause within 2 hours |
| Founder gets named or quoted in a tier-1 publication | Promotional response cycle (up to 2 hours over 48 hours) |
| Refund rate >5% on Tournament Pass in 24-hour window | Diagnostic; likely copy / expectation mismatch — revisit A/B variant |
| Model has a public very-bad-day (multiple high-confidence misses in marquee fixtures) | Write a 200-word "what we missed" note same evening; ship by morning |

Anything else: bank it for the next day's intake.

---

## 8. Anti-patterns — what NOT to do

- **Twitter checking outside the editorial review slot.** The dopamine loop will eat 4 hours of your day. Schedule one block to read the Scout/Tournament Twitter conversation; close the tab after.
- **Reading negative reviews while tired.** A 22:00 negative review reading session has never improved a product. Read them at 09:00 with coffee, in the dispatch slot.
- **Writing copy at 11pm.** It will read like 11pm copy in the morning. Always defer to next-day morning, when the editorial review slot is fresh.
- **Skipping the Sunday planning slot.** Without it, Monday morning becomes 90 minutes of reactive scrambling.
- **Adding workstreams without removing one.** The SOP is calibrated to 30 min. If you add a workstream, something else has to come out.
- **Doing agent-able work yourself because "it's faster."** That's how solo founders self-destruct. Define the agent prompt once, dispatch forever.

---

## 9. The Sunday "system check" (30 min, once a week)

| Question | If no, then |
|---|---|
| Did I stay within the 30-min weekday envelope every day this week? | Audit which slot blew up; either delegate it or extend the envelope intentionally |
| Did all 10 agents produce their daily outputs? | Identify which one failed and why; fix the prompt or replace the agent |
| Are Tournament Pass conversions on the weekly KPI track? | If not, decide what to A/B test next week (or pause a test that isn't converging) |
| Is the Scout Pass ledger updating within SLA? | If not, prioritize ops engineering over content this week |
| Did I take Saturday off? | If not, schedule the next Saturday off and protect it ruthlessly |
| Did I sleep 7+ hours every night? | This is non-negotiable for a 67-day sprint. If no, restructure starting Monday. |

---

## 10. The "one thing" daily anchor

Every morning, after the 30-min intake but before opening anything else, write **one sentence** in TASKS.md:

> Today's single most important thing is: ___________

It's not the agent queue. It's the one thing that *only you* can do that day — an outreach you need to make personally, a copy decision you need to land, an editorial call that defines the next week.

Some days the answer is "approve the Daily Briefing and stay out of the way." That's a valid answer. Write it down anyway.

When you look back at the campaign in 70 days, this one-sentence-per-day log is the most useful artifact you'll have. It tells you which days mattered and which days were noise.

---

## 11. What this SOP optimizes for

- **Voice consistency** over speed. One human reviewing every editorial touchpoint = the brand stays coherent. Two humans review = drift. Zero human review = generic agent prose.
- **Sustainability over heroics.** A 67-day sprint at 12 hours/day fails on Day 35. At 30 min/day with one human + 10 agents, it ships through Day 67.
- **Decision-quality over decision-quantity.** You make ~5 meaningful decisions per day (which content ships, which pitch goes out, what tomorrow looks like). Make them well; let the agents handle the other 95.
- **Asymmetric attention to high-LTV moments.** Knockout days warrant extra time. Group-stage rest days don't. The phase-aware structure makes that explicit.

---

## 12. The cold-start: Day 1 of using this SOP

If you're starting today (Day −22), the first three mornings are heavier than the steady state — you have to actually set up the agents and the verify scripts.

**Day 1 (today):** 90-minute setup window
- Stand up the 10 agent roles (prompt templates + dispatch order)
- Wire the 4-number analytics auto-DM
- Bring up `scripts/seo-verify.sh` from the SEO quickwins doc
- Tomorrow morning, the 30-min envelope starts

**Day 2:** First real 30-min envelope; expect to overrun by 15-30 min as you learn the rhythm

**Day 3:** Should be at or near 30 min

**Day 4:** Steady state — if you're still overrunning, it's a queue-management problem, not an effort problem. Triage the queue, not your effort.

---

## 13. What changes during a crisis (incident, viral moment, model whiff)

The SOP defers to incident protocol. Three tiers:

- **Tier 3 (minor):** angry DM, single negative review, agent failure on one piece. Handle in next morning's intake.
- **Tier 2 (moderate):** Stripe outage, refund spike, model-vs-market clearly broken on a marquee match. 90-min response window; ship a fix or a public statement within 4 hours.
- **Tier 1 (severe):** /scout/roi page down for >30 min during tournament, Stripe down, model has a public Twitter pile-on. Full attention until resolved; cancel the day's editorial slot.

Most days will be Tier 3 or no incident at all. Plan for that as the base case.

---

## 14. Why this exists

You designed a dual-funnel campaign that touches PSEO, paid search, newsletters, outreach, podcast guesting, daily editorial, in-tournament lifecycle, sharp-bettor signal push, and a public ROI ledger — all of which compound from showing up *every day*.

You can't show up every day at 8 hours/day for 67 days. You can show up at 30 minutes/day, with discipline, indefinitely. The SOP is the discipline.

It's worth re-reading once a week. Update it when the rhythm breaks. Honor it when the rhythm holds.
