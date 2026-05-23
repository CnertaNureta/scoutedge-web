---
name: seo-schema-audit
description: Audit and produce fixes for KickOracle technical SEO — schema.org JSON-LD coverage, sitemap/hreflang, breadcrumbs, internal linking, AI-Overview citation readiness. Use for SEO sprints and pre-tournament technical checks. Owned by @campaign-strategist.
---

# Skill: seo-schema-audit

Audits the technical SEO surface and produces implementation-ready fixes. The localized sitemap
and schema coverage are the highest-leverage pre-tournament SEO moves.

## 1. Load context

- `context/MEMORY.md` — 19 locales, key URLs, the tournament calendar.
- `brand-context/positioning.md` — the pages that matter most.
- `context/learnings.md` → `## seo-schema-audit`.
- Source (read-only): `../docs/marketing/schema-audit.md`, `../docs/marketing/internal-linking.md`,
  `../kickoracle-seo-audit.md`, `../kickoracle-hreflang-implementation.md`. Extend this work —
  do not duplicate it.

## 2. Establish format

Confirm: scope (full audit / one route type / schema only). Default deliverable:

1. **Summary** — the P0/P1/P2 issues, ranked by traffic impact × effort.
2. **Schema coverage table** — route → schema types present → types missing → fix.
3. **Sitemap / hreflang** — locale coverage, indexability gaps, `hreflang` correctness.
4. **Breadcrumbs + internal linking** — `BreadcrumbList` JSON-LD, hub-and-spoke gaps, orphans.
5. **AI-Overview readiness** — where structured data + fresh stats lift citation odds.
6. **Fix snippets** — copy-paste JSON-LD / config, with the target file path in the parent repo.

## 3. Execute

- Audit only — read the parent repo (`../src/app/`, `../src/lib/`) to assess; **write nothing
  into it**. The parent repo is mid-migration with its own rules. Deliver fixes as snippets.
- Rank by the calendar: schema must be indexed *before* kickoff to earn tournament rich results.
  Flag anything that needs to ship by a specific date.
- Use real schema.org types (Article, FAQPage, SportsEvent, Person, SoftwareApplication,
  BreadcrumbList). Validate the JSON-LD shape.
- Note where AI Overviews can eat clicks and how to be the cited source instead.

## 4. Wrap up

- Write to `output/reports/{YYYY-MM-DD}-seo-audit-{slug}.md` — audit + ready-to-apply snippets.
- Hand to the operator (engineer) to implement in the parent repo.
- Append corrections to `context/learnings.md` → `## seo-schema-audit`.

## Done

Issues ranked P0–P2 by impact×effort · schema table · sitemap/hreflang checked · fix snippets
with file paths · calendar deadlines flagged · audit-only (no parent-repo writes) · file in
`output/reports/`.
