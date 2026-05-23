# LEARNINGS — feedback loop

Every skill reads its section here **before** executing. When the user corrects a result, append
a dated entry under the relevant skill so the mistake is not repeated.

Entry format:

```
### YYYY-MM-DD — short title
**Problem**: what went wrong.
**Fix**: the workaround / corrected approach now in force.
```

---

## market-research
_No entries yet._

## keyword-research
_No entries yet._

## blog-writer
_No entries yet._

## email-sequence
_No entries yet._

## social-content
_No entries yet._

## social-creative
_No entries yet._

## landing-page
_No entries yet._

## campaign-report
_No entries yet._

## data-dashboard
_No entries yet._

## campaign-brief
_No entries yet._

## seo-schema-audit
_No entries yet._

## outreach-pitch
_No entries yet._

---

## Cross-cutting (applies to all skills)

### 2026-05-21 — compliance: `博彩` is a hard-banned term
**Problem**: KickOracle ships a `zh` locale; the operator is regulated on one Chinese word.
**Fix**: never emit `博彩` in any user-visible Chinese surface. Use `盘口` / `盘面` instead.
Grep every Chinese deliverable before marking it done. See `CLAUDE.md` §5.
