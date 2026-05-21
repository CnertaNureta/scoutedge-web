# Engineering lessons (ScoutEdge)

这个文件是这个项目踩过坑总结的「必须遵守」。**不是风格偏好** — 每一条都对应过一次生产事故或差点炸的边界情况。改之前先 grep 验证你不是在重复历史 bug。

每条都钉了具体文件作为「抄这个文件做模板」的入口。

---

## 1. Stripe webhook 必须 fail loud（`assertOk` 模式）

**模板文件**：`src/app/api/webhooks/stripe/route.ts`
**事故来源**：`docs/runbooks/2026-05-19-entitlements-p0-recovery.md`

### 问题

`supabase-js` 返回 `{ data, error }` 而**不抛异常**。不检查 `error` 的代码会静默吞掉 PGRST205、FK violation、RLS reject 等致命错误。结果：用户付了钱、Stripe 收到 200、但 `user_entitlements` 没写入。比 outage 更难发现——监控不报警，用户回来投诉「我买了，凭啥用不了」。

### 规则

Post-payment fulfillment 路径里每一个 DB 调用都要用 `assertOk()` 包：

```ts
const existing = assertOk(
  await admin.from('user_entitlements').select('id').eq(...).maybeSingle(),
  { op: 'fulfillPassPurchase.idempotency_check', sessionId, userId },
)
```

抛 → 外层 catch → 500 → Stripe 自动重试 → 日志 alert 触发。

### 禁忌

**不许**写成：
```ts
const { data, error } = await admin.from('user_entitlements').insert(...)
if (error) console.warn('insert failed', error)
// 继续往下走
```
这种「软失败」会让付款成功但 entitlement 缺失，且不报警。

---

## 2. Supabase JS 在 1000 行处静默截断

**模板文件**：`scripts/pricing-v2-readiness.mjs` 里的 `flagTruncation()` 助手

### 问题

`supabase.from(...).select(...)` 没有 `.range()` 时默认返回前 **1000 行**——不警告、不报错、不抛异常。

统计 cohort 大小、聚合金额、迁移影响面的脚本会**少算**。在 cutover 前一晚跑 readiness check 看到「Tournament Pass 持有者：800 人」，第二天真跑 migration 时实际是 3500 人——少发了 2700 个 coupon。

### 规则

任何聚合或计数查询必须显式：

```ts
const MAX_ROWS = 10000
const result = await supabase
  .from('user_entitlements')
  .select('user_id, amount_paid_cents', { count: 'exact' })
  .eq(...)
  .range(0, MAX_ROWS - 1)

if (result.count > result.data.length) {
  warnings.push(`true count ${result.count} exceeds sample ${result.data.length}`)
}
```

`{ count: 'exact' }` 给出**真实总数**（不受 range 影响）；`.range()` 决定实际拉多少行。两个一起用，加上对比，才能知道是不是被截了。

### 仅算个数时

用 `{ count: 'exact', head: true }` 不拉 rows，只回总数，更便宜：

```ts
const { count } = await supabase.from('foo').select('id', { count: 'exact', head: true }).eq(...)
```

---

## 3. 日期门控的双轨灰度（不引入 feature flag 平台）

**模板文件**：`src/lib/pricing-config.ts`

### 适用场景

任何「配置先上、UI 后切换」的功能 — 新 pricing、年度大改版、合规切换、数据源迁移。

### 模式

```ts
export const X_V2_ACTIVATION = new Date('YYYY-MM-DDTHH:MM:SSZ')

export type Ladder = 'v1' | 'v2'

export function whichLadder(now: Date = new Date()): Ladder {
  // 1. URL query 覆盖（QA + Playwright 用）
  if (typeof window !== 'undefined') {
    const q = new URLSearchParams(window.location.search).get('ladder')
    if (q === 'v1' || q === 'v2') return q
  }
  // 2. env 覆盖（preview 环境用）
  const override = process.env.NEXT_PUBLIC_X_LADDER as Ladder | undefined
  if (override === 'v1' || override === 'v2') return override
  // 3. 默认走日期
  return now < X_V2_ACTIVATION ? 'v1' : 'v2'
}
```

三层覆盖优先级：**URL query > env > 日期**。

### 禁忌

**不要**为这种一次性切换引入 GrowthBook / Statsig / LaunchDarkly。维护成本高、依赖外部 SaaS、QA 还得在仪表盘里翻。日期 + 三层覆盖能解决 90% 的灰度需求。

### Playwright 怎么用

```ts
await page.goto('/en/pricing?ladder=v2')  // 强制走新 ladder，不管今天几号
```

---

## 4. Ops 脚本必须 dry-run by default

**模板文件**：`scripts/migrate-pricing-v2.mjs`

### 规则清单

任何写库或发 Stripe / 邮件 / 任何对外 API 的运维脚本，必须满足：

1. **默认 dry-run**：只读、只打印「would do X」，不实际写
2. **必须显式 `--apply` 才写**：`if (process.argv.includes('--apply')) { ... }`
3. **幂等性靠 DB 层**：`UNIQUE` 约束、`ON CONFLICT DO NOTHING`、`INSERT ... WHERE NOT EXISTS`
   - 不靠脚本里的 in-memory check（脚本可能被重启、被并发跑）
4. **CI cron 切换通过 schedule variable**：例如 `MIGRATION_APPLY=true` 设在 GitLab Schedule 上，不 hardcode 在 job yaml 里
5. **artifact log**：写到 `artifacts/<script-name>.log` 并保留 90 天，cutover 复盘要用

### 模板结构

```js
const APPLY = process.argv.includes('--apply')
console.log(`[migrate] ${APPLY ? 'APPLY' : 'DRY-RUN'}`)

for (const row of cohort) {
  if (!APPLY) {
    console.log(`  would migrate user=${row.user_id}`)
    continue
  }
  // 真实操作（带 try/catch 单行不破坏整批）
}
```

### 配套：readiness check 脚本

任何 ops migration 应配一个**只读** readiness script（参考 `scripts/pricing-v2-readiness.mjs`），cutover 前先跑它看 cohort 大小 + 配置完整性。Exit code 约定：

- `0` ready
- `1` blocker（配置缺、schema 没迁）
- `2` warning（cohort 空、coupon 过期）

---

## 5. Stripe 调用要区分 transient 和 misconfigured

**模板文件**：`scripts/pricing-v2-readiness.mjs:isTransientStripeError()`

### 问题

Audit / readiness 脚本 catch Stripe 错误时，**不能把所有 error 都当 "Price ID missing"**。
- 429 / 5xx / network timeout 是 transient → warn + 重试提示
- 404 / `invalid_request` 才是真的配置缺失 → blocker

混在一起会让生产 cutover 当天因为 Stripe 短暂抖动而被误报 blocker，运维半夜被叫起来追一个根本不存在的配置问题。

### 助手

```ts
function isTransientStripeError(err) {
  const status = err?.statusCode ?? err?.raw?.statusCode
  if (status === 429) return true
  if (typeof status === 'number' && status >= 500 && status < 600) return true
  if (err?.type === 'StripeConnectionError') return true
  if (err?.code === 'ETIMEDOUT' || err?.code === 'ECONNRESET' || err?.code === 'ENOTFOUND') return true
  return false
}
```

用法：
```ts
try {
  await stripe.prices.retrieve(id)
} catch (err) {
  if (isTransientStripeError(err)) {
    warnings.push(`${envVar}: Stripe ${err.statusCode ?? 'transient'} — retry`)
  } else {
    blockers.push(`${envVar}: ${err.message}`)
  }
}
```

任何新写的 Stripe 调用 audit 脚本照抄这个助手。

---

## 6. `loadEnvLocal()` 必须 trim inline comment

**模板文件**：`scripts/*.mjs` 任何一个的 `loadEnvLocal()`

### 问题

`.env.local` 里这一行：
```
STRIPE_KEY=sk_live_abc123  # live key, rotated 2026-04
```

天真的 parser：
```js
process.env[k] = v.replace(/^["']|["']$/g, '')
```

会把 `STRIPE_KEY` 设成 `sk_live_abc123  # live key, rotated 2026-04`（带 inline comment 和空格）。所有 Stripe call 失败但错误信息看起来像 auth bug，debug 时间从 5 分钟变成 50 分钟。

这个 bug 在 readiness / migrate / check-stripe 三个脚本里都犯过。

### 正确写法

```js
function loadEnvLocal() {
  const path = resolve(__dirname, '../.env.local')
  if (!existsSync(path)) return
  const content = readFileSync(path, 'utf-8')
  for (const line of content.split('\n')) {
    const m = line.match(/^([A-Z0-9_]+)=(.*)$/)
    if (!m) continue
    const [, k, v] = m
    if (process.env[k]) continue
    // Strip inline ` # comment`, surrounding quotes, then trim.
    process.env[k] = v.replace(/\s+#.*$/, '').replace(/^["']|["']$/g, '').trim()
  }
}
```

三步顺序不能换：先剥 comment，再剥引号，再 trim。

### 替代方案

如果脚本可以接受额外依赖，用 `dotenv` 包或者 Node 24 内置的 `--env-file=.env.local` 标志，两者都正确处理 inline comments。手写 parser 只在需要零依赖时用。

---

## 维护这个文件

新坑写进来之前，先问自己：

1. **是不是项目特有的？** 通用 best practice 放进 `~/.claude/rules/`，不放这里。
2. **有没有「事故链接」或「文件锚点」？** 没有就不写，避免变成 prose 垃圾。
3. **有没有「替代方案被否决」的理由？** 「为什么不用 X」往往比「用 Y」更有信息量。

合并冲突最难调的代码、半夜被叫起来 debug 的 outage、cutover 前一晚发现的 silent bug — 这些是这个文件该写的内容。日常 lint 警告不是。
