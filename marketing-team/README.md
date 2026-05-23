# KickOracle Marketing Team

A self-contained **AI marketing team** for **KickOracle** (kickoracle.com) — the World Cup 2026
prediction product built on the ScoutEdge platform.

Five specialist agents, twelve skills, a shared brand brain, and a session Heartbeat that keeps
it on-context. Built with Claude Code, following the **Marketing Team 4-step framework** and the
**Agentic OS** methodology.

## How it was built

| Step | What it means here |
|---|---|
| **1. Map the marketing function** | The repeatable weekly work — research, blogs, email, social, creatives, pages, reports, audits, outreach. |
| **2. Turn each task into a skill** | 12 skills in `.claude/skills/`, one workflow each. |
| **3. Group skills into agent roles** | 5 non-overlapping agents in `.claude/agents/`. |
| **4. Connect them as a team** | `CLAUDE.md` wires routing, the Heartbeat, brand context, and the learnings loop. |

## Quick start

```bash
cd marketing-team
claude                       # CLAUDE.md becomes the project playbook; agents + skills go live
```

The first thing Claude does is run the **Heartbeat** (`CLAUDE.md` §0): load identity + memory,
open today's log, check brand freshness, reconcile the skill catalog. Then it asks what to work on.

Optional — enable image generation for `social-creative`:

```bash
cp .mcp.json.example .mcp.json   # add a Gemini API key, then restart Claude Code, run /mcp
```

## The team

| Agent | Thinks in | Skills |
|---|---|---|
| `@market-researcher` | evidence, segments, search demand | `market-research`, `keyword-research` |
| `@content-creator` | stories, hooks, headlines | `blog-writer`, `email-sequence`, `social-content`, `outreach-pitch` |
| `@creative-designer` | layout, color, hierarchy | `social-creative`, `landing-page` |
| `@data-analyst` | numbers, charts, patterns | `campaign-report`, `data-dashboard` |
| `@campaign-strategist` | sequencing, leverage, the calendar | `campaign-brief`, `seo-schema-audit` |

## Directory structure

```text
marketing-team/
├── CLAUDE.md                 # Heartbeat protocol, agent routing, compliance, GSD framework
├── README.md                 # this file
├── .mcp.json.example          # MCP image-gen config template (copy → .mcp.json)
├── .claude/
│   ├── settings.json          # workspace permissions
│   ├── agents/                # 5 sub-agent definitions
│   └── skills/                # 12 skills, one workflow each (SKILL.md)
├── _catalog/
│   └── catalog.json           # registry of every skill + agent
├── context/                   # the agent's identity & memory
│   ├── SOUL.md                # behavioral guardrails
│   ├── USER.md                # operator profile
│   ├── MEMORY.md              # long-term business context
│   ├── learnings.md           # self-improvement feedback loop
│   └── memory/                # dated session logs
├── brand-context/             # the shared brand brain (loaded by every content skill)
│   ├── voice-profile.md       # how KickOracle sounds (+ machine-readable JSON)
│   ├── positioning.md         # Path A, ICP segments, funnel, differentiators
│   ├── competitors.md         # competitive landscape, threats, battle-card
│   ├── samples.md             # golden-standard copy
│   ├── assets.md              # tagline, visual identity, channels, URLs
│   └── schemas/               # JSON schema for the voice profile
├── sop/                       # standard operating procedures
│   ├── weekly-cadence.md
│   └── campaign-launch.md
├── templates/                 # reference assets (style inspiration, inputs only)
│   └── social-creatives/
└── output/                    # every deliverable lands here (gitignored contents)
    ├── research/  content/  social/  ads/  pages/  reports/  presentations/
```

## How to use it

**Tag an agent** for a focused task:

> `@data-analyst` take the campaign data in `output/research/squad-announcements/` and build a
> performance report and an interactive dashboard.

**Invoke a skill directly** for straightforward execution:

> Use the `social-content` skill: three X match-preview posts for this weekend's fixtures,
> rotate variants A/B/C.

**Hand the root session a complex campaign** — it becomes the project manager, runs the GSD
plan→execute→verify cycle, and delegates per `CLAUDE.md` §2 (see `sop/campaign-launch.md`):

> We're launching a Squad-Announcement Coverage campaign. Build the full package: rival
> research, a campaign brief, a templated social post + carousel per team, a landing page for
> the squad hub, and a tracking report. Follow brand guidelines.

## The Agentic OS layer

This isn't just folders — it's a system that stays on-context:

- **Heartbeat** — every session loads identity + memory before doing work (`CLAUDE.md` §0).
- **Shared brand context** — `brand-context/` is loaded by every content skill, so output is
  on-brand without re-briefing.
- **SOUL guardrails** — `context/SOUL.md` keeps the team opinionated, resourceful, no-fluff.
- **Learnings loop** — corrections are written to `context/learnings.md`; skills read it before
  running, so mistakes aren't repeated.
- **Skill catalog** — `_catalog/catalog.json` registers every skill; the Heartbeat reconciles it.
- **Predictable output** — everything lands in `output/`, dated, nested by campaign.

## Compliance (non-negotiable)

KickOracle ships a `zh` locale. The Chinese word **「博彩」** must never appear in any
user-visible Chinese surface — use `盘口` / `盘面`. Every skill greps for it before "done".
See `CLAUDE.md` §5.

## Working with real teammates

- **Shared task board** — point Claude at a Notion/Linear board: *"scan the pending tasks,
  assign each to the right agent, execute by priority, write outputs to `output/`, mark done
  with the file paths."*
- **Remote control** — run `/remote-control` in the session to dispatch tasks from the Claude
  mobile app while the work executes on this machine.

## Extending the team

New repeatable workflow → new skill: add `.claude/skills/<name>/SKILL.md` (keep it under ~200
lines, load brand-context + learnings first), register it in `_catalog/catalog.json`, and add it
to an agent's `owns` list. Assign it to an existing agent or create a new one in `.claude/agents/`.
