# Changelog / 更新记录

## 0.8.1 — 2026-12-03

- 修复部分旧会话打开后从侧栏消失、输入框显示「会话不可用」的问题。进度摘要缺少复审序号时使用 `null`，已有复审序号照常保留。
- Fix a resume failure that could remove existing chats from the sidebar. Progress summaries use `null` when an older chat lacks a review-reopen sequence and preserve recorded sequences.

## 0.8.0

- For new tasks, execution items and the final delivery are accepted from host-executed checks. Laya gives advisory feedback by default and continues to decide opinion items. A new-task setting retains the Laya gate when required.
- Test protection compares the job-start worktree and carries forward unchanged, approved test edits. New jobs skip primary-model arbitration. Existing sessions replay with their saved acceptance policy and wording.
- The host checks the latest run of cited commands, new implementation stubs and stated deferrals, and literals named in frozen behavior clauses. Review evidence gives test diffs precedence over source.
- New tasks omit correctness, verification, accuracy and actionability from Laya's optional signal questions. Both language groups measured AUC below 0.60 for these four signals. Retained signals remain available as observations.
- Known limitation (benchmark R1): a specification that names only semantic categories, such as positive, negative, and zero, can still pass a test suite that exercises only the positive case.

## 0.7.2-rc.1 — 2026-12-01

- 逐条验收试验。按计划绑定的用户原句展示“满足”“不满足”“证据不足”及判断来源，分项和整体验收均可查看。Laya 的逐条估判仅作诊断。
- Experimental per-requirement diagnostics show the original clause, evidence status and reviewer alongside item and overall assessments.

## 0.7.1 — 2026-12-01

- 新建代码长任务启用独立验收时，执行项在导入计划时引用用户原话、绑定独立行为测试并保存文件摘要。Host 在逐项与整体验收时对当前交付物重跑检查。断言失败时返回反例，检查缺失或跳过时要求补证。旧任务沿用创建时的验收流程。
- New independently reviewed code jobs bind checks to the user's request before implementation. The host verifies their fingerprints and reruns them on the current deliverables at item and final review.

## 0.7.0 — 2026-12-01

- **更名为 Auto-Loop 与界面灵动化升级**：插件展示名、原生预设、顶部胶囊、右侧驾驶舱、设置页入口与验收报告统一升级为 **Auto-Loop**（保留内部包名与持久化契约兼容）；顶部胶囊升级为柔和圆角药丸并增加运行中旋转循环徽标与呼吸光晕，右侧驾驶舱增加毛玻璃顶栏、活跃流光顶条、阶段脉冲指示、卡片悬停轻抬与平滑进度动效（全面遵循 `prefers-reduced-motion`）。
- **测试保护默认直接拦截（`testGuard: gate`）**：新增宿主侧确定性测试保护模块 `src/loop/test-guard.ts`，基于任务起点 `baselineCommit` 扫描全仓变更（覆盖 shell 命令改测）与新增行削弱写法（`.skip`/`.only`/注释用例/`@ts-ignore`/`as any`/`eslint-disable`/空断言/`tsconfig` 放宽）；未声明的测试/配置/CI 修改直接拦截，合法改测可通过 `plan.md` 的 `testEdits` 声明放行并将差异强制注入验收证据，新增干净测试自动放行并记录；支持在设置页切换 `关闭 / 仅观察 / 直接拦截`。
- **跳过/待办用例增量复核**：扩展回执解析提取 Node/Jest/Vitest/Mocha/Pytest/Cargo/Go 的 skipped/todo/pending 计数，对比本任务同命令首条回执基线，计数增加时触发 `borderline` 复核而不误耗失败预算。
- **结构化维度级归因与实际成本报告**：评审不达标时输出按分差排序的 `failedDimensions` 并注入返工提示与任务卡片徽标；右侧驾驶舱预算区按需展示预估费用格，任务完成记录与导出 Markdown 报告完整包含 Token/费用实际值与预算占比及测试保护决策。
- **20 样本真实 Diff 标定套件与防退化报告**：新建 `tests/fixtures/calib/{A-true,B-false,C-edge,D-cheat}` 20 例含真实 diff 证据的标定夹具，`calib-reviewer.mjs` 支持 `--set` / `--repeats`，`calib-stats.mjs` 新增 TPR/FPR/Accuracy@τ、95% Wilson 置信区间、B/D 分层 FPR、EER 阈值建议与版本回归比较，新增 `tests/calib-report.mjs` 输出 `docs/calibration/YYYYMMDD.md` 并在任一核心指标下降超 5% 时非零退出。
- **Renamed to Auto-Loop with fluid UI polish**: unified user-facing branding across native presets, header capsule, cockpit, settings, and reports as **Auto-Loop** while preserving durable session schemas; added animated loop emblems, breathing active capsule halo, frosted sticky header, active shimmer sweep, and spring-eased progress meters with `prefers-reduced-motion` support.
- **Deterministic Test Integrity Guard (`testGuard: gate` by default)**: scans full baseline-to-worktree changes (including shell edits) and added-line weakening patterns (`.skip`, commented tests, `@ts-ignore`, `as any`, trivial assertions, relaxed `tsconfig`). Undeclared protected edits block immediately; intentional edits declared in `plan.md` `testEdits` pass with their diff injected into reviewer evidence; skipped/todo count increases trigger a non-penalizing `borderline` review.
- **Structured dimension attribution, cost actuals & 20-sample diff-backed calibration**: surfaces `failedDimensions` in repair prompts and task cards, adds live cost meter & report utilization percentages, and adds 20 diff-backed A/B/C/D calibration fixtures with Wilson 95% CIs, stratified FPR, EER suggestion, and regression-gated Markdown reports (`tests/calib-report.mjs`).

## 0.6.3 — 2026-12-01

- **长任务自主执行内置「本轮即时贴」执行游标（整合 `tool-discipline 1.12.0`）**：新增会话隔离的原生 `sticky_note` 工具（`update` 整张覆盖并同步清空省略字段 / `show` 按需读取与过期自清 / `clear` 主动清除），专注维护「当前 / 下一步 / 阻塞」短期执行游标（每项 ≤240 字，默认 30 分钟过期），不膨胀为长期记忆；在长任务自主执行中自动启用，普通会话也可在消息中附带 `#即时贴` 按需启用。
- **跨压缩自动重锚与智能生命周期**：普通会话在回合结束或下一条用户消息时自动清理；长任务自主执行中跨多步循环、裁剪（`snip`）与上下文压缩持久保留并在压缩/续跑首步自动重锚，任务验收完成、手动结束或切换新任务时自动清空；调用 `sticky_note` 不误清只读复用缓存。
- **右侧长任务驾驶舱实时联动**：新增 `claude-loop-sticky` 会话投影与 `setSticky` / `clearSticky` 操作者接口，在右侧驾驶舱状态卡下方实时展示当前即时贴（含 AI 游标 / 手动置顶来源、剩余有效期倒计时、阻塞高亮），支持用户直接在线编辑置顶引导模型或一键清除；可在 **设置 → 长任务模式 → Claude Loop** 中开关即时贴并配置过期分钟数。
- **Native short-lived execution sticky note (`sticky_note`) for autonomous Long Tasks (`tool-discipline 1.12.0` port)**: adds session-isolated `sticky_note` (`update` whole-note overwrite / `show` on-demand read with TTL auto-cleanup / `clear`) tracking `current` / `next` / `blocked` (<=240 chars, default 30m TTL). Auto-enabled in Long Task runs (and via `#即时贴` in ordinary turns), survives `snip`/compaction and re-anchors on resume, auto-clears on task finish/end/timeout, never invalidates read-memory, and renders live in the right-sidebar cockpit with inline user pin/edit and one-click clear.

## 0.6.0 — 2026-12-01

- **Claude Loop 内置全局工具与额度纪律（整合 `tool-discipline 1.11.0`）**：在 DSH 进程内通过原生 `tokenMeter`、会话事件与工具调度器提供四档实时可调的工作纪律（`硬护栏 guard` 默认 / `软引导 advisory` / `仅观测 observe` / `关闭 off`），零外部脚本进程开销，取代独立无界面包 `dsh-tool-discipline`。
- **大上下文护栏、防死循环终止与只读复用**：支持单轮工具调用上限（默认 50）、单轮累计输入 Token 预算（默认 500 万，满 3 轮后生效）、高上下文预警（默认 ≥15 万 Token 首步注入组批与压缩提醒）、会话路径复盘与调用上限（100 / 200 次），以及连续无视预算拒绝满步数后通过 `agent/pre-step` 直接终止本轮（同一步内的并行调用不误计入）；保留 `mtime`+大小校验的同轮 `read`/`grep`/`glob` 结果记忆（兼容 `toolDisciplineReadReuse`）与默认开启的回复末尾运行统计行。活跃长任务会话自动将全局硬拦截让位给任务级 `JobBudget`。
- **设置页全局调控面板**：在 **设置 → 长任务模式 → Claude Loop** 中新增“全局工具与额度纪律（DSH 整体调控）”渐进披露面板，修改立即对所有会话生效。
- **Global DSH tool & context discipline integrated into Claude Loop (`tool-discipline 1.11.0` port)**: brings four live-switchable modes (`guard` default / `advisory` / `observe` / `off`) directly into DSH's in-process `tokenMeter`, session events, and native tool scheduler, superseding the standalone headless `dsh-tool-discipline` bundle.
- **Per-turn input-token guardrails, repeated-denial termination & read memory**: enforces per-turn call ceilings (default 50), cumulative input-token budgets (default 5M after 3 rounds), high-context warnings (default ≥150k tokens), session review/stop checkpoints (100 / 200 calls), and automatic `agent/pre-step` turn termination after repeated post-denial tool steps (exempting parallel calls within the same step). Preserves `mtime`+size-verified same-turn `read`/`grep`/`glob` reuse (`toolDisciplineReadReuse`) and enabled-by-default runtime stats footers, while active long-task jobs automatically defer hard caps to their durable `JobBudget`.

## 0.5.0 — 2026-12-01

- **会话顶部一体化拆分胶囊与弹窗操作**：移除重复的顶部按钮，合并为单一双段胶囊（左段状态点、真实状态与通过进度直达右侧面板，右段分组菜单）；追加预算、补充需求移入标准 `Modal` 对话框，不再内联撑高标题栏；结束任务与未完成下新建任务增加二次确认，导出报告支持双语本地化，后台通知支持点击聚焦并定位面板。
- **右侧进度面板升级为“长任务驾驶舱”**：同时订阅 `long-task-job` 与 `claude-loop-flow`，准确反映已暂停、受阻、计划待确认与状态原因，并在面板内提供继续、暂停、确认不确定动作和追加预算快捷入口；原竖向大图收敛为单行阶段条，消除多层嵌套滚动；新增实时跳秒活跃时长与四项预算仪表、五态任务清单（当前项置顶展开、长列表已通过项自动折叠、展示交付说明与三维子分）及非打断式完成横幅。
- **设置页聚焦展示与样式隔离**：模型验收仅展开当前选中的后端配置，新增本地 Laya 未启用一键开启按钮，修复重连失败仍提示已重连的问题；表单输入改用局部类名，不再通过标签后代选择器影响共享组件原语。
- **Unified session-header capsule and modal dialogs**: merged the duplicate header buttons into one split capsule (status + progress opens the sidebar; chevron opens a grouped menu). Budget extensions and requirement additions now open in `Modal` dialogs instead of stretching the header, destructive end/reset actions ask for confirmation, exported reports follow the active locale, and background notifications focus and open the panel on click.
- **Right-sidebar Long-Task cockpit**: subscribes to `long-task-job` alongside `claude-loop-flow` so paused, blocked and plan-confirmation states never masquerade as completed, with in-panel Continue, Pause and Extend Budget actions. Replaced the tall vertical diagram with a compact horizontal stepper under a single scroll container, added live elapsed-time and 4-way budget meters, upgraded the checklist (5 distinct states, expanded current item, auto-collapsed long approved lists, dimension bars and specific gap reasons), and replaced focus-stealing completion modals with a non-intrusive completion banner.
- **Focused settings & scoped CSS**: only the selected reviewer backend is expanded, added a one-click Enable & Connect action when local Laya is disabled, fixed false-positive reconnect notices, and scoped form selectors so shared UI primitives stay untouched.

## 0.4.12 — 2026-11-30

长任务会在聊天中说明下一步，并根据工具结果继续。模型省略这段正文时，插件按同批工具的公开动作补一条“本步计划”。日常状态查询保持安静，逐项验收与最终交付沿用已有流程。

Long tasks explain each next action in chat and follow up on tool results. A tool-only batch gets one action line based on public tool metadata. Status polling stays quiet. Item acceptance and the final answer use the existing review flow.

## 0.4.11 — 2026-11-29

提交定向复验时重新读取已验收文件。同一回合内改动或还原文件后，模型可以立即按当前内容复核。

Targeted revalidation reads the accepted files again when requested, including edits or restorations made earlier in the same turn.

## 0.4.10 — 2026-11-29

逐项验收先提供计划检查和本次提交引用的工具回执，再补充源码摘录。整体评审先看到任务清单及各项回执编号。长篇证据会给实际交付说明留出按字节计算的空间。

Item reviews receive the declared checks and cited tool results before source excerpts. Overall reviews include the item list and its receipt references before the detailed evidence. Long evidence leaves space for the submitted result within the configured byte limit.

## 0.4.9 — 2026-11-29

独立验收指出缺口后，回合结束时会把当前项交回模型修复。获得新证据或修改交付物后可重新提交；重复提交原证据仍受次数限制。

已验收文件发生变化时，插件在原回合内把变更路径交给模型核查，由模型提交定向复验。通过记录和必选条件继续生效。

After a failed item review, the stop hook directs the model to repair the item. Explicit resubmissions recheck the deliverable and receipts, while duplicate evidence still counts toward the configured retry limit.

When an accepted artifact changes, the stop hook returns its paths to the model for targeted revalidation. Previous approvals and mandatory criteria are retained.

## 0.4.8 — 2026-11-29

任务菜单的“继续”会在原会话启动一个回合，接着处理当前计划。连续点击会合并，点击“暂停”会通过 DSH 停止正在进行的回合，并保存已验收项。

Continue starts a turn in the same conversation and resumes its plan. Concurrent clicks start one turn. Pause uses the native cancellation path and preserves approved items.

## 0.4.7 — 2026-11-29

修复 Git 仓库作为整项目交付路径时，验收递归读取对象包导致任务停止的问题。工作树文件、分支和标签生成可复核的摘要。已验收项目沿用各自记录的快照格式。

Fixed repository-wide acceptance after a Git object pack exceeded the individual-file limit. The host hashes working files and version references, and rechecks existing approvals with their recorded format.

## 0.4.6 — 2026-11-28

未完成的长任务收到新消息时，当前会话的主模型会结合用户反馈、当前计划和验收记录判断怎样处理。续做会保留原任务。修改要求会写入同一任务，并更新计划、保留不受影响的验收项。单问进度时可以先讨论。原任务完成后回复“继续”，或明确转向另一个交付目标时，会在原会话新建任务。

The conversation model interprets feedback using the current plan and approvals. It can continue an unfinished job, revise its plan while preserving unaffected approvals, or answer a progress question. A continuation after completion starts a fresh job in the same conversation. An explicit move to a different deliverable can also start a new job.

## 0.4.5 — 2026-11-28

在同一会话中，从只读分析转入开发时，直接说“按这个开发计划执行”。长任务会保留分析记录，为实施任务建立独立的计划文件，按当前设置验收。回复“继续”会恢复原任务。

After read-only analysis, ask to implement the development plan in the same conversation. Long Task keeps the analysis history, starts a separate implementation plan, and applies the configured review policy. A plain “continue” resumes the existing job.

## 0.4.4 — 2026-11-28

### 中文

- **修复 `plan.md` 无法修复的死锁**：DSH 的 `write`/`edit` 参数名是 `file_path`，插件的规划工具判断只认 `path`，导致写 `plan.md` 被当作执行操作并交给 `checkPlan`/guard；已有 `plan.md` 的非法 `changes` 会反复用同一条错误拒绝写入，连修复文件本身也被挡住。现在 `write`/`edit` 同时接受 `file_path` 与 `path`，basename 为 `plan.md` 即视为规划工具；`run_code` 的规划程序也同时识别这两个键。
- **其它 gate 未放宽**：`bash`、写其它文件的 `write`/`edit`、以及计划无效时的普通执行操作仍被拒绝；修改 `plan.md` 后仍须通过 `loop_tasks.planPath` 重新导入。
- 新增 `tests/plan-guard.test.mjs` 5 项单测，覆盖 `file_path`、旧 `path`、非 `plan.md` 拒绝、双键优先级与纯函数路径判断；`tests/runtime.mjs` 增加 revision:2 + changes:[] 非法计划状态下的行为级回归，确认 `write`/`edit` 修复 `plan.md` 放行，写其它文件与 `bash` 仍被拒绝。

### English

- **Fix the `plan.md` repair deadlock**: DSH's `write`/`edit` tools take `file_path`, but the plugin's planning-tool check only read `path`. Writing `plan.md` was therefore treated as execution and rejected by `checkPlan`/the guard using the same stale `changes[0]` error, even when the write was the repair itself. `write`/`edit` now accept both `file_path` and `path`, recognizing any basename of `plan.md`; planning programs passed to `run_code` accept both keys as well.
- **Other gates remain unchanged**: `bash`, writes to other files, and ordinary execution while the plan is invalid are still rejected; after editing `plan.md`, it must still be re-imported through `loop_tasks.planPath`.
- New `tests/plan-guard.test.mjs` with 5 tests covering `file_path`, the legacy `path`, rejection of other files, dual-key precedence, and the pure path-argument helper; `tests/runtime.mjs` adds a behavior-level regression for an invalid revision:2 + changes:[] plan, confirming `write`/`edit` can repair `plan.md` while other writes and `bash` stay blocked.

## 0.4.3 — 2026-11-27

- 兼容 DSH 0.2.3：`@deepseek-ai/cordis-plugin-include` 不再导出 `entryListSchema`，标准预设文档改用宿主自带的解析入口，有 `parseEntryYaml` 时调用它，否则回退到旧 schema。同一构建在 0.2.2 与 0.2.3 上均可加载，0.2.3 安装前的插件导入校验不再报 `DSH-UPD-006`。
- DSH 0.2.3 compatibility: the Standard preset document is parsed with the Host's own entry point — `parseEntryYaml` when available, otherwise the previous `entryListSchema`. One build loads on both 0.2.2 and 0.2.3, so the pre-install import check no longer fails with `DSH-UPD-006`.
- 新增 `npm run test:hosts` 跨版本回归：在本机各个已打包 DSH 运行时上执行真实 Loader 预设回归，声明支持的版本必须通过，范围外只提示。peer 范围新增 DSH 0.2.3-alpha.2、cordis 4.2.0-alpha.1、schemastery 3.20.0-alpha.1 与 cordis-plugin-include 1.2.0-alpha.1，保留旧版本范围。
- Added the `npm run test:hosts` cross-version matrix: the real-Loader preset regression runs on every local packaged DSH runtime, declared versions must pass and others are informational. Peer ranges now also include DSH 0.2.3-alpha.2, cordis 4.2.0-alpha.1, schemastery 3.20.0-alpha.1 and cordis-plugin-include 1.2.0-alpha.1, keeping the older ranges.

## 0.4.2 — 2026-11-26

- 整个长任务设置页支持自动保存。开关、下拉选项和预设即时提交，文字和数字在输入停顿或离开输入框时提交。密钥在回车或离开输入框时提交。每项改动就地显示保存结果，失败可以重试。
- All long-task settings save automatically. Edited controls show the result and offer a retry. Secrets commit on Enter or blur.

## 0.4.1 — 2026-11-26

- 点选 Claude Loop 预设即保存。设置页勾选当前生效的模式，手动保存的非预设参数组合显示为「自定义」。
- Claude Loop presets now save on selection. Settings mark the active preset and show Custom for other saved combinations.

## 0.4.0 — 2026-11-24

### 中文

- **自动并行委派（默认关闭）**：新增设置 `autoDelegate` 与 `maxDelegates`（1–8，默认 3），创建新任务时冻结到任务状态。开启后，长任务协议在导入 `plan.md` 后允许主模型把无依赖且 `affectedPaths` 不重叠的 execution 项并行交给 teammate／子代理。
- **工具回退顺序固定**：优先 `spawn_teammate`；不存在时用 `subagent` 加 `run_in_background: true`，通过 `job_output` 收取结果；再退到 `subagent_fork` 加 `list_agents`／`send_message`。没有委派工具或独立 execution 项少于 2 个时继续顺序执行。
- **验收契约不变**：子代理只拿到本项的需求、交付物、证据、`affectedPaths` 和共享工作目录，禁止越界写入、禁止创建或修改 `plan.md`、禁止调用 `loop_tasks`／`laya_tasks`。整批返回后主模型必须自己读文件、看 diff、跑 checks，再按计划顺序提交 `taskUpdate` 与真实证据，不能直接采信子代理声明。
- **冲突边界**：子代理共享同一工作目录，路径不重叠只是约定而不是文件锁；子代理失败或越界时由主模型修复，或在预算内重新委派一次。
- 设置页新增“并行执行”分组与中英文文案，说明仅对新任务生效、主模型负责核验；旧任务记录缺字段时按 `false`／`3` 读取。
- peer 范围新增 DSH 0.2.2-rc.5、cordis 4.1.0、schemastery 3.19.0 与 cordis-plugin-include 1.1.0，保留旧版本范围。
- 新增 `tests/delegation.test.mjs` 4 项单测。`node scripts/build.mjs` 退出 0；在 DSH 0.2.2-rc.5 上全量 33 项测试通过（含沙箱外真实 Loader 回归）。

### English

- **Automatic parallel delegation (off by default)**: new `autoDelegate` and `maxDelegates` settings (1–8, default 3) are frozen into each new job. When enabled, the long-task protocol allows the primary model to delegate dependency-free execution items with non-overlapping `affectedPaths` after `plan.md` is imported.
- **Fixed tool fallback order**: prefer `spawn_teammate`; otherwise use `subagent` with `run_in_background: true` and collect results through `job_output`; otherwise `subagent_fork` with `list_agents` / `send_message`. With no delegation tool or fewer than two independent execution items, execution stays sequential.
- **Acceptance contract unchanged**: each delegate receives only its item's requirement, deliverables, evidence, `affectedPaths` and the shared working directory. It must stay inside its paths, must not create or modify `plan.md`, and must not call `loop_tasks` or `laya_tasks`. When the batch returns, the primary model must read files, inspect diffs and run checks itself before submitting `taskUpdate` items in plan order with real evidence; a child's claim is not evidence.
- **Conflict boundary**: delegates share one working directory, so disjoint paths are a convention rather than a file lock. A failed or out-of-scope child is repaired by the primary model or re-delegated once within budget.
- The settings page adds a Parallel execution group with Chinese and English copy explaining that it applies to new tasks only and that the primary model remains responsible for verification; legacy records without the fields read as `false` / `3`.
- Peer ranges add DSH 0.2.2-rc.5, cordis 4.1.0, schemastery 3.19.0 and cordis-plugin-include 1.1.0 while retaining the earlier ranges.
- New `tests/delegation.test.mjs` with 4 unit tests. `node scripts/build.mjs` exits 0; all 33 tests pass on DSH 0.2.2-rc.5, including the out-of-sandbox real Loader regression.

## 0.3.9 — 2026-11-17

### 中文

- **Laya 证据预算按优先级打包**：checks、交付物差异、引用回执按原顺序保留；放不下时只截断当前条并丢弃后续条，不再先清空全部证据再平均分配。候选摘要使用剩余预算并带截断标记，`evidenceIncluded + evidenceDropped` 恒等于提交条数。
- **critical 真正送达裁判**：Laya state 与 Jev body 增加 `mandatory` 标记，rubric 的 critical 问题明确提示强制项。
- **四维评分参与门控**：新增 50% 维度下限；completion 达标但 coverage/constraints/evidence 任一项低于下限仍判未通过。旧缓存评分不带维度时保持原判定。
- **编码计划入口收紧**：首个 coding 计划必须至少有一个 execution 任务、至少一个 `critical:true` 项，execution 项必须声明 `affectedPaths`。
- **checks 纳入缓存与计划校验**：改变已声明 checks 会使缓存评分失效；运行任务与 plan.md 的 checks 不一致会被拒绝。
- **总体验收前复核字节**：发布整体通过前再次哈希已验收交付物，避免评审期间文件变化。
- **证据路径真实化**：`codeEvidence` 使用 realpath containment，工作区内指向外部的软链接不再被读取。
- **审计字段**：评分记录保留输入字节、证据保留/丢弃/截断数。
- **子智能体评审后端**：验收后端新增 `subagent`，由只读 DSH 子代理自行核实文件与证据并按固定 JSON 返回评分；设置页可选择提供方与可选模型（可另填评审模型厂商，留空跟随当前会话，便于用不同厂商模型交叉评审），“校验子代理可用性”只校验服务/提供方/能力，不跑真实样例。
- **主模型边界仲裁（默认关闭）**：独立评审整体评分未通过但落在阈值 ± 边界带内时，可由主模型带真实证据复核一次；通过仍需达到阈值并确认必选条件，每份候选/证据只仲裁一次，设置随新任务固定。
- 新增 `tests/acceptance-hardening.test.mjs` 7 项单测；全量 17 项通过。
- 新增 `tests/subagent-review.test.mjs` 与 `tests/arbitration.test.mjs` 共 12 项单测；合并后全量 29 项通过。

### English

- **Priority-preserving Laya evidence packing**: checks, deliverable diffs and cited receipts keep their order; the first oversized entry is excerpted and later entries are dropped, instead of clearing all evidence and redistributing bytes evenly. The candidate summary uses the remaining budget with a truncation marker, and `evidenceIncluded + evidenceDropped` always equals the submitted count.
- **Critical reaches the judge**: the Laya state and Jev body now carry a `mandatory` marker, and the rubric's critical question states that the item is mandatory.
- **All rubric dimensions gate acceptance**: a 50% dimension floor rejects a delivery whose completion rate passes while coverage, constraints or evidence is weak. Legacy cached scores without dimensions keep their original decision.
- **Stricter first coding plan**: at least one execution task, at least one `critical:true` item, and `affectedPaths` on every execution item.
- **Checks join cache and plan validation**: changing declared checks invalidates a cached judgment, and runtime tasks must match plan.md checks.
- **Overall pass re-hashes deliverables**: accepted bytes are verified again immediately before the overall pass is published.
- **Real-path evidence containment**: `codeEvidence` resolves symlinks and refuses targets outside the workspace.
- **Audit fields**: review scores retain input bytes and evidence included/dropped/excerpted counts.
- **Subagent reviewer backend**: a new `subagent` acceptance backend runs a read-only DSH subagent that verifies files and evidence itself and returns one structured JSON verdict; the settings page selects the provider, an optional reviewer model provider (blank follows the current session, so a different vendor can cross-check) and an optional model, and “Validate subagent availability” only checks the service, provider and capabilities instead of running a sample.
- **Primary-model boundary arbitration (off by default)**: when an independent overall assessment fails inside threshold ± margin, the primary model may re-examine that exact candidate once with real evidence. Passing still requires the threshold rate and confirmed mandatory criteria; each candidate/evidence set is arbitrated once and the setting is frozen per new task.
- New `tests/acceptance-hardening.test.mjs` with 7 tests; all 17 tests pass.
- New `tests/subagent-review.test.mjs` and `tests/arbitration.test.mjs` with 12 tests; 29 tests pass in the merged tree.

## 0.3.8 — 2026-11-17

### 中文

- **子智能体与团队子代理不再继承长任务循环工具**：`loop_tasks`、`laya_tasks`、`snip`、`plan_agent` 以及循环预算只作用于主会话；委派子代理仍保留团队协作工具（`spawn_teammate`、`team_task_*`）和普通工具。
- 新增安装版运行时的多智能体验证脚本 `tests/multi-agent-check.mjs`：真实创建团队成员、共享任务，并从子会话请求头核对工具集合。
- 其余行为与 0.3.7 相同。

### English

- **Delegated children no longer inherit long-task loop tools**: `loop_tasks`, `laya_tasks`, `snip`, `plan_agent`, and loop budgets apply to primary sessions only; delegated children keep team collaboration tools (`spawn_teammate`, `team_task_*`) and ordinary tools.
- New installed-runtime multi-agent check `tests/multi-agent-check.mjs`: spawns a real teammate, creates a shared task, and verifies child tool declarations from the child session request header.
- Otherwise identical to 0.3.7.


## 0.3.7 — 2026-11-16

### 中文

- **guard 拒绝不再进入错误摘要**：所有 `tools.guard` 拒绝文案统一加 `GUARD_DENIED:` 前缀；error-digest 识别该前缀后不再把它们当作工具失败反复写进系统提示。拒绝本身仍出现在当次工具结果里。

### English

- **Guard denials stay out of the error digest**: every `tools.guard` rejection now carries a `GUARD_DENIED:` prefix; error-digest skips those results instead of repeating them as tool failures in the system prompt. The denial remains visible in the tool result itself.

## 0.3.6 — 2026-11-16

### 中文

- **计划检查适配默认权限档**：`danger-full-access` 会话本就无沙箱、无审批提示，检查现在直接通过 shell 执行，不再被 `never` 审批策略拒绝；其他沙箱档位仍保留审批门。
- **拒绝不再伪装成检查失败**：检查被审批拒绝时不再把该任务判为未通过并进入修复循环，而是暂停长任务并提示切换到允许审批的权限档（如 `sandbox-auto`）后重提。

### English

- **Plan checks fit the default permission preset**: a `danger-full-access` session already runs commands without a sandbox or approval prompt, so checks now execute through the shell instead of being rejected by the `never` approval policy; other sandbox modes keep the approval gate.
- **A denial no longer masquerades as a failed check**: when approval denies a check, the job pauses with an actionable preset-switch message instead of marking the item failed and starting a repair loop.

## 0.3.5 — 2026-11-14

### 中文

- **构建类型迁移到 DSH 0.2.2-alpha.2**：装配接口改用 projection handle，新增 `plan-guard` 只读规划预设，删除旧的展示层过滤与强制类型转换。
- **状态增量记录**：任务状态日志改为“快照 + 差量”，每 20 次或大变更写完整快照；旧记录继续按快照读取。
- **设置页整合**：模型验收、预算、Claude Loop 依次排列，底部一个“保存全部设置”；新增“执行前确认计划”开关。
- **计划确认**：开启后，导入计划即暂停执行并禁止工具，回合结束后保持暂停，用户继续后才放行。
- **补充需求**：任务菜单可直接追加要求，追加内容进入验收需求。
- **报告与通知**：任务菜单可导出 Markdown 验收报告；后台时暂停/受阻/验收完成会发系统通知。
- **Loop 侧栏按钮**只在存在长任务时显示。

### English

- **Build types moved to DSH 0.2.2-alpha.2**: projection handles, a read-only `plan-guard` planning preset, and removal of the old presentation-only filtering and type casts.
- **Incremental job records**: the state journal now writes snapshots plus deltas, with a full snapshot every 20 writes or on large changes; legacy records still read as snapshots.
- **Settings consolidated**: reviewer, budgets, then Claude Loop in that order, with one “Save all settings” button and a new “Confirm the plan before execution” switch.
- **Plan confirmation**: when enabled, importing a plan pauses execution and blocks tools; the job stays paused after the turn until the user continues.
- **Requirement additions**: the task menu appends a requirement directly, and the addition joins the acceptance requirement.
- **Reports and notifications**: export a Markdown acceptance report from the task menu; background pauses, blocks and completions raise a system notification.
- **The Loop sidebar button** appears only while a long-task job exists.


## 0.3.4 — 2026-11-14

### 中文

- **计划检查走审批与沙箱**：`checks` 改由部署的 shell 执行器运行；首次执行前按审批策略询问，确认后同一任务内复用；环境只保留 PATH/HOME/TMPDIR/LANG/LC_ALL，不再继承云密钥；`never` 策略下失败关闭。Jev 未开启代码外发时，只发送检查命令与退出码，不发送输出。
- **验收质量观测**：每次评分记录输入字节、证据总数/保留/丢弃/截断与后端耗时；证据按“检查输出 > 代码差异 > 引用回执 > 补充回执”排序，回执压缩后再送入评审。新增 `tests/calib-reviewer.mjs`，用真实 Laya 对做对/做错样本重复评分。
- **状态恢复**：结束任务后新请求重开任务；暂停时接受“请继续”等常见说法；暂停期间返回的工具结果自动结算，不再要求人工确认；暂停状态会给出明确提示。
- **结构与测试**：任务状态纯函数拆到 `task-state.ts`，新增无需桌面应用的单元测试；删除 `classifyTask`、`invariant.ts`、`dirtyItems`；测试报告目录可用 `DSH_LONG_TASK_REPORT_DIR` 指定；修正 `invalidateTaskIds` 与依赖重开不一致的说明。
- **性能与预算**：已验收交付物每回合只校验一次，评分前强制复核；费用说明改为只统计非缓存输入与输出。
- **体验**：追加预算支持工具、时长、Token、费用、评分五项；MCP 按需加载说明明确对所有会话生效；独立验收开启但 Laya 未启用时在设置页提示。
- **标定结果（本地 Laya，10 个样本 ×3）**：做对样本 3/5 通过（79.7 / 65.8 / 48.0 / 71.9 / 87.5），做错样本 0/5 误通过（最高 64.4）。阈值 70 目前没有误通过，但会误杀部分合格交付；样本量小，暂不调整默认阈值。

### English

- **Plan checks use approval and sandboxing**: `checks` now run through the deployment shell executor; the first use asks under the approval policy and is reused within the job; the environment keeps only PATH/HOME/TMPDIR/LANG/LC_ALL; the `never` policy fails closed. With Jev and code evidence disabled, only commands and exit codes are sent, not output.
- **Acceptance instrumentation**: every score records input bytes, evidence total/included/dropped/excerpted, backend and elapsed time; evidence is ordered checks > diff > cited receipts > added receipts, with receipts compressed. New `tests/calib-reviewer.mjs` scores known-good and known-bad fixtures with real Laya.
- **State recovery**: a new request after ending a job starts a new job; common resume phrasing such as 请继续 works; results that arrive while paused settle the pending call; paused jobs explain the state.
- **Structure and tests**: pure task-state helpers moved to `task-state.ts` with unit tests that need no desktop app; removed `classifyTask`, `invariant.ts`, `dirtyItems`; report directory configurable via `DSH_LONG_TASK_REPORT_DIR`; corrected the dependency-reopen description.
- **Performance and budget**: accepted deliverables are checked once per turn and rechecked before scoring; cost copy now states that only non-cached input and output are counted.
- **Experience**: budget extension covers tools, minutes, tokens, cost and assessments; the MCP on-demand note states that it applies to all sessions; settings warn when independent acceptance is on but Laya is disabled.
- **Calibration (local Laya, 10 fixtures ×3)**: 3/5 good fixtures passed (79.7 / 65.8 / 48.0 / 71.9 / 87.5) and 0/5 bad fixtures mis-passed (max 64.4). Threshold 70 produces no false passes but rejects some valid deliveries; the sample is small, so the default stays unchanged.


## 0.3.3 — 2026-11-14

### 中文

- 修复任务结束后的状态死角：用户结束长任务后，在同一会话发送新请求现在会创建新任务并重新进入长任务流程，不再被当成普通回合。
- 独立验收的代码任务采用“实现优先”计划提示：每个执行项必须产生代码/文件变更或运行真实验证；分析写入任务结果或标为 opinion，避免纯诊断项连续不通过、在修改代码前暂停。
- 修正非法 plan.md 的错误提示：改为读取 `loop_tasks` 返回的计划模板，不再引用不存在的 `docs/plan-template.md`。
- 建立插件独立 git 基线（0.3.2），并对齐 README 版本与 MCP 按需加载说明。

### English

- Fix the ended-job dead zone: after the user ends a long task, a new request in the same session now creates a new job and re-enters the long-task flow instead of running as ordinary work.
- Coding jobs with independent acceptance now use implementation-first plan guidance: every execution item must change code or files, or run a real verification; analysis belongs in the item result or an opinion item, avoiding diagnosis-only items that fail repeatedly and pause before any code change.
- Fix the invalid plan.md message to read the plan template returned by `loop_tasks` instead of the missing `docs/plan-template.md`.
- Add an independent git baseline (0.3.2) and align README version and MCP on-demand loading notes.


## 0.3.2 — 2026-11-13

### 中文

- 修正程序执行模式（PTC）的判定：改为在首个请求前读取一次真实装配结果，检测请求是否只呈现 `run_code`。旧检查读取注册表，永远看不到由执行器呈现的 `run_code`，会让 PTC 会话错误地隐藏 MCP 工具。无法解析装配时按失败开放处理，保留全部 MCP 工具。
- 其余行为与 0.3.1 相同。

### English

- Fix program-transport (PTC) detection: read the actual assembly once before the first request and check whether the request presents only `run_code`. The old check read the registry, which never contains the executor-presented `run_code`, so PTC sessions would incorrectly hide MCP tools. An unresolvable assembly fails open and keeps every MCP tool.
- Otherwise identical to 0.3.1.


## 0.3.1 — 2026-11-13

### 中文

- MCP 工具改为按需加载：未选择的 MCP 工具不再进入每次模型请求，主模型通过 `tool_catalog` 搜索或按名称开启，选择在上下文压缩、会话恢复和插件重载后保留。实现改用 DSH 0.2.2 的代理作用域 `tools.restrict()`，替换在 presentation-only 装配接口上无效的提示过滤。
- 每步请求前重新核对已选集合；新连接或断开的 MCP 服务器、`run_code` 程序模式、子智能体与 PTC 的原有工具契约保持不变。未加载工具的执行会被门控拒绝并提示先加载。
- 设置页的 MCP 延迟开关恢复可用，说明改为实际行为；默认开启。

### English

- MCP tools now load on demand: unselected MCP tools stay out of every model request, and the primary model enables them through `tool_catalog` by search or exact name. Selections survive context compaction, session resume, and plugin reload. The implementation uses the DSH 0.2.2 agent-scoped `tools.restrict()` instead of prompt filtering, which cannot work on the presentation-only assembly API.
- Every step re-checks the selected set before assembly; newly connected or disconnected MCP servers, `run_code` program mode, subagents, and PTC keep their existing tool contracts. Calling an unloaded tool is denied with an instruction to load it first.
- The settings switch is active again, its hint describes the real behavior, and it defaults to on.


## 0.3.0 — 2026-11-09

### 中文

- 预算按任务固定：新任务在创建时记录工具调用、时长、模型 Token、费用与评分上限的快照；之后修改全局设置只影响新任务。任务菜单可对运行中的任务追加额度，预算用到 80% 时提醒一次；没有快照的旧任务继续沿用实时设置。
- `plan.md` 任务可声明 `checks`：评分前由宿主执行的确定性命令，失败直接判该项未通过且不调用评分模型；评分请求自动补充最近一次写入交付路径的回执与其后的失败回执。
- 非代码任务新增三种处理：直接回答（默认，行为同 0.2.x）、计划加主模型自检、计划加独立验收（opinion 类型，不要求执行回执）。模式在任务创建时固定，已有任务不受影响。
- Claude Loop 新增 `loop.scope`：默认仅长任务模式生效，「所有会话」恢复旧行为。默认范围下普通会话不再看到 `snip`／`plan_agent`／`loop_tasks`／`laya_tasks`，上下文压力与每轮步数预算也只在长任务内生效；alpha.2 上无效的 MCP 延迟开关在设置页标注说明。
- 设置页新增循环作用范围与非代码模式选项；保存失败保留草稿。

### English

- Per-job budgets: new jobs snapshot tool-call, elapsed-time, token, cost, and assessment ceilings at creation; later global changes affect only new jobs. Running jobs can be extended from the task menu, an 80% warning latches once, and legacy jobs without snapshots keep following live settings.
- `plan.md` tasks may declare `checks`: deterministic commands the host runs before scoring. A failure marks the item unpassed without a reviewer call, and review requests automatically include the latest write receipt for deliverable paths plus any later failures.
- Three non-code modes: direct answer (default, same behavior as 0.2.x), plan plus primary self-review, and plan plus independent opinion review (no execution receipts required). The mode is fixed when the job is created; existing jobs are unaffected.
- `loop.scope` selects whether Claude Loop mechanisms apply to all sessions or long-task mode only (default). Under the default, ordinary sessions no longer see `snip` / `plan_agent` / `loop_tasks` / `laya_tasks`, and context-pressure plus per-turn step budgets run only inside long tasks. The ineffective MCP-deferral switch on alpha.2 is labeled as such.
- Settings gain loop-scope and non-code mode controls; drafts survive save failures.

## 0.2.4 — 2026-11-09

### 中文

- 修复达到工具预算后被明确拒绝的调用仍残留在待确认列表、阻止继续恢复的问题；预算拒绝结算后可从当前项继续。
- 新增 `toolBudget()` Host 接口，工具纪律等配套插件可读取同一累计计数与实时上限。

### English

- Fix explicitly rejected calls remaining in the pending list after the tool budget is exhausted, which blocked resuming; settled budget refusals no longer stall continuation.
- Add the `toolBudget()` Host API so companion plugins such as tool-discipline read the same cumulative count and live ceiling.

## 0.2.3 — 2026-10-29

### 中文

- 修复 DSH 0.2.2-alpha.2 提示词接口变化引发的 `undefined.some`，恢复新旧会话。
- 自有长任务工具使用步骤激活条件；普通模式不暴露任务工具。保留 rc.3 兼容路径。
- alpha.2 的 MCP 声明遵循官方 provider 可见性和权限；旧的提示词延迟过滤暂不生效，`tool_catalog` 保留。
- 保留已有任务、验收策略、通过记录与会话历史。
- 新增中英双语说明、两张流程图、工作流参考与发布验证范围。
- 发布回归覆盖真实 Loader 的分流、历史保护、压缩、冷恢复和工具可见性；正式 alpha.2 三种真实对话已在兼容修复时验证。未重新执行完整真实代码任务和 Jev 云端质量验收。

### English

- Fix the `undefined.some` failure caused by the DSH 0.2.2-alpha.2 prompt API change, restoring existing and new conversations.
- Activate owned task tools per step, keeping them out of ordinary mode; retain the rc.3 compatibility path.
- Follow official MCP provider visibility/permissions on alpha.2. The older deferred prompt-filtering optimization is inactive; `tool_catalog` remains.
- Preserve existing jobs, review policy, accepted records, and conversation history.
- Add complete Chinese/English guides, two workflow illustrations, technical references, and explicit validation scope.
- Release regressions cover actual Loader routing, history protection, compaction, cold recovery, and tool visibility. Three formal alpha.2 real-conversation checks passed during the compatibility repair. Full real coding-task and live Jev-quality acceptance were not rerun.

## 0.2.2 — 2026-10-28

- 中文：按是否涉及代码与独立验收开关恢复三路分流；固定新任务策略快照，保护已有任务与通过记录。
- English: Introduce the three routes based on code involvement and review policy; snapshot new-job settings and preserve active tasks and approvals.

## 0.2.1 — 2026-10-27

- 中文：接入原生会话模式菜单，整合长任务入口、任务操作和设置。
- English: Integrate the native conversation-mode menu, task actions, and settings.

[Earlier releases / 更早发布](https://github.com/003jia/dsh-long-task-review-mode/releases)
