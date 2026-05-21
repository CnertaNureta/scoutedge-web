<!--
   把下面这段 APPEND 到你 repo 根目录已有的 CLAUDE.md。
   不要替换整个 CLAUDE.md——只加这一段。
   关键原则：这里不重复写验收"内容"，只指向 verify.sh。
-->

## UI Migration (active sprint)

正在把 Claude Design 导出的新 UI 迁移到 ScoutEdge 现有组件。

### Acceptance criteria

**真相来源：`scripts/verify.sh`**

- "DONE" 的定义 = 该脚本 `exit 0`
- 不要重新解释或绕过这些标准——直接 `bash scripts/verify.sh` 跑
- 改标准请修改 verify.sh 本身，不要在这里加 prose 说明
- Stop hook 会在你想 stop 时自动跑 verify.sh

### Workflow routing

- 迁移进度状态：`.claude/plans/migration-plan.md`
- 迁移规则（不许改什么、Server vs Client 决策树）：同上文件的 Rules 部分
- 单个组件的迁移：delegate 到 `migration-implementer` subagent
- 验收：delegate 到 `qa-verifier` subagent（在 forked context 跑，不污染主对话）

### 关键禁忌

- ❌ 不要在 main / master branch 上跑迁移 loop
- ❌ 不要改 Supabase queries / TypeScript 类型 / props 接口
- ❌ 没写完 Playwright 测试前不要跑 `scripts/migrate-loop.sh`（会生成假成功）
- ❌ 不要在 CLAUDE.md 里复制验收清单——verify.sh 是单一来源

### 怎么跑

```bash
# 1. 切到 feature branch
git checkout -b ui-migration-loop

# 2. 确认 Playwright 测试覆盖关键路径
ls tests/e2e/

# 3. 在 tmux 里启动 loop
tmux new -s migrate
bash scripts/migrate-loop.sh

# 4. detach（Ctrl-b d）做别的事，每 30 min 回来 check
tmux attach -t migrate
```

## Compliance terminology

运营方在中国和新加坡，**用户是全球**。监管面只针对**中文文案**里的一个具体词。

### 单一禁词

- ❌ **"博彩"** — 任何用户可见的中文 surface（locale JSON、组件文案、营销页、邮件模板）都不许出现

### 明确允许（不要自作主张去掉）

下列词都是产品方向的一部分，针对全球受众，**不需要替换**：
- `Edge` / `edge engine` / `战术 Edge`
- `庄家赔率` / `bookmaker odds`
- `ROI` / `signal push` / `信号推送`
- `serious bettors` / `tipsters`
- `盘口` / `盘面`（已用作"博彩"的合规替代词）

### 改动 scope 原则

合规修改 = 只动**用户明说**的词。
- 用户说"X 不要出现" → 只 grep 并替换 X，不连带替换语义相邻词
- 替换前先 `grep -rn "<词>" messages src docs tests` 报数，让用户确认 scope
- 替换词优先选**项目里已存在的同义术语**（如 `盘口` 在 `marketModelSpread.title` 里已用，所以是天然首选）

## Engineering lessons

写新代码 / 新脚本前，先扫一遍 [`learning.md`](./learning.md) — 里面是这个项目踩过坑总结的「必须遵守」（webhook fail-loud、Supabase 1000 行截断、日期门控、ops 脚本约定等）。每条都钉了具体文件作为模板。
