# ScoutEdge

Football intelligence platform: match projections, player ratings, big-game footprint, chemistry web, pressure index, and AI-assisted scouting briefs for the 2026 World Cup window.

## Stack

- Next.js 15 (App Router) + React + TypeScript
- Tailwind CSS, Server Components
- Supabase (Postgres + Auth + Storage)
- `scoutedge_intelligence/` — Python 3.11 data pipelines (Polymarket snapshots, ELO seeding, weekly reports)
- Vercel (production hosting)
- GitLab CI/CD (`.gitlab-ci.yml`) for lint / typecheck / test / build + 6 scheduled cron pipelines

## Repository

- Hosting: <https://gitlab.com/zerozone-group1/scoutedge>
- Production branch: `migration-main`
- Production URL: deployed via Vercel

## Development

```bash
npm install
cp .env.local.example .env.local
# fill in Supabase, Stripe, API keys (see .env.local.example)
npm run dev
```

Local checks:

```bash
npm run lint
npm run typecheck
npm run test
npm run build
```

## CI/CD

GitLab CI runs lint / typecheck / test / build on every push and merge request to `migration-main`.

Scheduled pipelines (configured in **GitLab → Settings → CI/CD → Schedules**) run the `scoutedge_intelligence/` Python jobs:

| Job | Cron | `JOB_NAME` variable |
|---|---|---|
| poly_snapshot | `0 * * * *` | `poly_snapshot` |
| attribution | `*/30 * * * *` | `attribution` |
| precompute | `0 */6 * * *` | `precompute` |
| weekly_report | `0 23 * * 0` | `weekly_report` |
| backfill_results | `0 3 * * *` | `backfill_results` |
| seed_elo | `0 4 * * *` | `seed_elo` |

Required CI/CD variables (set in **Settings → CI/CD → Variables**):

- Build secrets: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`
- Cron secrets: `ANTHROPIC_API_KEY`, `API_FOOTBALL_KEY`, `DATABASE_URL`, `ODDS_API_KEY`, `SCOUTEDGE_WEEKLY_WEBHOOK`

## Migration history

This branch (`migration-main`) is a fresh-root commit created during the 2026-05 GitHub → GitLab migration. The original repository's full history (450 commits across 129 branches) is preserved locally; see `~/scoutedge-migration-backup/` and the local tag `pre-migration-main` for the original `feat/phase2-batch1` tip.

## License

Proprietary — all rights reserved.
