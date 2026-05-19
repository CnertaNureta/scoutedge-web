# Marketing Drafts — Ready-to-Paste Copy

Everything in this folder is shippable copy + checklists. Each file is owned by the human (you) for execution, not by the codebase.

| File | What it is | Where to paste it |
|---|---|---|
| [welcome-email-sequence.md](./welcome-email-sequence.md) | 5-email Beehiiv drip after signup | Beehiiv → Automations → Welcome sequence |
| [outreach-templates.md](./outreach-templates.md) | YouTube DM, podcast pitch, local-media pitch, Reddit AMA mod outreach + OP | Gmail / Twitter DM / LinkedIn DM |
| [reddit-ama-prep.md](./reddit-ama-prep.md) | 15 likely AMA questions with tight answers | Read before the AMA; do not paste |
| [social-templates.md](./social-templates.md) | X match preview/recap, TikTok recap scripts, posting cadence | X scheduler / TikTok caption box |
| [instrumentation-checklist.md](./instrumentation-checklist.md) | GA4 / GSC / Otterly setup + what's blocked on you | GA4 + GSC + Peec.ai dashboards |

## Execution order this week

1. **Today**: paste the 5 welcome emails into Beehiiv, schedule the drip.
2. **Today**: post the r/soccer launch piece from `../launch-promo-playbook.md`. The copy there is more thoroughly stress-tested than anything here.
3. **Today or tomorrow**: send 10 YouTube creator DMs using `outreach-templates.md` §1.
4. **By Friday**: send 5 podcast pitches using `outreach-templates.md` §2.
5. **By Friday**: send 10 local-media pitches using `outreach-templates.md` §3.
6. **By Monday May 25**: DM r/soccer mods to schedule the May 28 AMA.
7. **By kickoff (Jun 11)**: load the social templates into your scheduler. The X automation can wait until match-thread cadence — match-day automation in `social-templates.md` §"posting cadence" assumes you have a working scheduler.

## What's running on autopilot

- **Daily briefing MDX**: GitHub Action at `.github/workflows/daily-briefing.yml` runs at 05:00 UTC daily, calls Claude, writes the file, commits, triggers Vercel rebuild. Needs `ANTHROPIC_API_KEY` secret (already exists).
- **Exit-intent popup**: ships with the next deploy (`src/components/monetization/ExitIntentPopup.tsx`). Fires on mouse-leave-top, idle 45s, or scroll-up >300px. Suppressed for 7 days after dismissal.
- **Push opt-in banner**: ships with the next deploy (`src/components/pwa/PushOptInBanner.tsx`). Engagement-gated to 25s after page load.
