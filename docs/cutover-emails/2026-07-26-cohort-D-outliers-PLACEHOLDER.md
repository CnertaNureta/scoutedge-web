---
cohort: D — Outlier / long-tail Tournament Pass holders (异常)
status: BLOCKED — awaiting product policy sign-off
do_not_send: true
---

# Cohort D — Outliers (PLACEHOLDER, no email drafted)

## Cohort definition

Any `user_entitlements` row where:
- `entitlement_type = 'tournament_pass'`, AND
- `valid_until > 2026-09-24` (i.e., later than 60 days after the cutover date)

Tournament Pass is sold with a hardcoded 60-day duration (`PASS_SKUS.tournament_pass.durationDays = 60` in `src/lib/entitlements/pricing.ts`). Anything dated past 2026-09-24 is therefore one of:

1. **Manual grants** — comp passes issued by support/marketing (e.g., creator partnerships, press accounts, influencer comps).
2. **Anomalously long passes** — passes accidentally created with a custom duration, or restored from a refund-then-regrant flow with a fresh 60-day clock.
3. **Data corruption** — unlikely but possible; should be surfaced and corrected if found.

Runbook §"Inconsistencies and Flags" item 3 explicitly flags this cohort as **requiring product sign-off** before any outbound communication.

## Why it's blocked

We don't know what the user was promised when their pass was granted. A press account expecting a year of comp access should not receive a "your pass is expiring, upgrade now" email — that would be a credibility hit with someone on a relationship deal. A bug-restored pass with an unusually long expiry should probably be silently corrected, not migrated.

**Sending a generic migration email to this cohort risks:**
- Burning relationships with comped partners.
- Looking sloppy by emailing accounts that were specifically promised special terms.
- Triggering support tickets we don't have a script for ("you said I had this for a year, why are you trying to charge me?").

## Recommended options to surface to product

Product needs to pick one (or some mix) of:

| Option | What it means | When to choose |
|---|---|---|
| **A. Whitelist** | Build a tag/flag (e.g., `user_metadata.comp_partner = true`) on each known comp account; exclude all flagged accounts from all migration comms; honor existing `valid_until` indefinitely or to a documented date. | If the majority of cohort D is intentional press/creator comps. |
| **B. Manual outreach** | Hand-write individual emails from a real person (founder, head of partnerships) acknowledging the existing arrangement and proposing a continuation path. | If cohort size is small (<50) and relationships matter. |
| **C. Auto-extend to Season Pass** | Grant each cohort D user a comp `season_pass` entitlement matching or exceeding their remaining Tournament Pass duration; close out the Tournament Pass cleanly. | If product wants relationship continuity without per-user negotiation. |
| **D. Do nothing** | Let existing entitlements run out at their natural `valid_until`; do not migrate, do not email. | Only acceptable if cohort is small and product is comfortable with silent expiry. |
| **E. Investigate first** | Treat the entire cohort as suspect data; run a deep audit (who granted each pass, when, why) before any policy decision. | If cohort size is unexpectedly large or includes unrecognizable patterns. |

Recommended starting point: **E → then A/B/C based on findings**. Don't decide policy on a cohort you haven't characterized.

## Identification query

Once policy is decided, identify the cohort with:

```sql
SELECT
  ue.user_id,
  u.email,
  ue.granted_at,
  ue.valid_until,
  ue.amount_paid_cents,
  ue.granted_by,           -- if this column exists; otherwise infer from grant source
  u.raw_user_meta_data->>'comp_partner' AS comp_partner_flag,
  u.raw_user_meta_data->>'partnership_tier' AS partnership_tier
FROM user_entitlements ue
JOIN auth.users u ON u.id = ue.user_id
WHERE
  ue.entitlement_type = 'tournament_pass'
  AND ue.valid_until > '2026-09-24T00:00:00Z'
ORDER BY ue.valid_until DESC;
```

Grep equivalent for ad-hoc inspection of a recent export:

```sh
# Assumes a CSV dump with columns: user_id, entitlement_type, valid_until, amount_paid_cents
awk -F',' 'NR==1 || ($2 == "tournament_pass" && $3 > "2026-09-24")' user_entitlements.csv
```

## Action items (for product)

- [ ] Confirm cohort size by running the SQL above against production (read-only, safe).
- [ ] Classify each user: `comp_partner`, `creator`, `press`, `bug`, `unknown`.
- [ ] Pick policy (A / B / C / D / E) per classification.
- [ ] If A or C is chosen, file a follow-up to extend `scripts/migrate-pricing-v2.mjs` with the new offer type.
- [ ] If B is chosen, hand the list to the partnerships owner.
- [ ] **Until policy is signed off, exclude this cohort from all automated migration comms.**

## Cross-reference

- Runbook: `docs/runbooks/2026-07-26-pricing-v2-cutover.md` §"Inconsistencies and Flags" item 3
- SKU definition: `src/lib/entitlements/pricing.ts` (`PASS_SKUS.tournament_pass.durationDays = 60 × DAY`)
- Sibling cohort emails: `docs/cutover-emails/2026-07-18-cohort-B-finals-buyer.md`, `docs/cutover-emails/2026-07-26-cohort-C-final-day-impulse.md`
