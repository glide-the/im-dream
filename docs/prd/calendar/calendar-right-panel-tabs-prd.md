<!-- [Sync] 2026-12-19: 区分首次进入和卡片维护后的空目录，明确角色偏好到达顺序的影响。 -->
<!-- [Sync] 2026-12-19: 说明月历和页签保留范围、换账户关闭以及角色来源。 -->
<!-- [Sync] 2026-12-19: 保留原日期和日记页签，跨记录拒绝旧详情，退出后不沿用原账户。 -->
<!-- [Sync] 2026-12-18: 日历读取与选择，补充桌面与窄屏操作。 -->
<!-- [Sync] 2026-11-25: 文章确认提示支持改选和取消。 -->
<!-- [Sync] 2026-11-25: 日历文章条目的插入操作使用即时浮动提示。 -->
<!-- [Sync] 2026-10-07: current backend uses pinned Admin sync-run request/claim/renew/finish and accepted-version cache; technical71/11/overview1 and backend lanes passed, normal cap/claims/drain remain unproven; pre-status full history preserved. -->
<!-- [Sync] 2026-10-07: 前端新增9及完整63技术旅程、freshbuild/tsc/focusedESLint实际通过；正常新UIharness限制与后端独立门禁保留，当前文档/清理待回执。 -->
<!-- [Sync] 2026-10-07: 同步发现/简约文案独立评审通过且前端源码冻结待新63实际验证；浮空冻结副本54通过，完整历史不变。 -->
<!-- [Sync] 2026-10-07: 独立评审修正一次total、updatedAt强上下文失效及observed/loaded/verification分别去重；最新background成功事实同步，仍待复核。 -->
<!-- [Input] 当前连接器同步策略、公开 DTO、Calendar 快照读取与2026-10-07正常服务观察。 -->
<!-- [Output] Calendar页面骨架、可见版本读取与后端接受快照/正常发布门禁的现行产品合同。 -->
<!-- [Pos] Calendar 同步发现增量设计证据；正文合同归现行 PRD/正式稿。 -->
<!-- [Sync] 2026-10-07: 仅设计与源码诊断，尚未实施或验收；浮空修复另行执行。 -->
<!-- [Input] 现行 Calendar/索引合同、UI Design v2.pdf 第5页及用户2026-10-07外层浮空纸片与内部留白修正。 -->
<!-- [Output] 互斥页签、日期快照及右侧圆角浮空外壳/内部留白/自然高度的产品合同与正文骨架。 -->
<!-- [Pos] calendar 业务现行 PRD；正式业务图归交互设计所有。 -->
<!-- [Sync] 2026-10-06: 用连接器当前索引取代每次 Search；保留此前正文历史。 -->
<!-- [Sync] 2026-10-06: 明确数据库内 page 候选和旧索引显式同步恢复。 -->
<!-- [Sync] 2026-10-06: 右侧改为轻纸底、无装饰边框和卡片阴影，以留白和文字层级分区；改动前全文另存历史。 -->
<!-- [Sync] 2026-10-06: 连续 opaque paper、1024 原堆叠与窄屏外层滚动已按独立评审落地；实际验证及收口回执归本轮 exec。 -->
<!-- [Sync] 2026-10-06: 长日记标题不能挤压删除标签；保留单行操作、原字号及命中区。 -->
<!-- [Sync] 2026-10-07: 保留右侧唯一圆角浮空外壳，内部无卡片；左右不强制等高，完整前文另存历史，新设计待独立评审。 -->
<!-- [Sync] 2026-10-07: 本轮独立评审通过且CSS源码落地；实际高度/menu/全旅程及收口等待Luna回执。 -->
# 日历右侧页签与 Notion 日期文档 PRD

当前状态：页签、浮空内部留白、快照版本发现及Settings恢复叶子已实现，完整四spec71、受影响Scheduled11与旧Settings overview1隔离技术旅程已通过。后端Admin四精确operation与接受缓存源码、Dream83/3/52及Admin消费者6/公开worker2技术验证已通过；**当前正常能力目录仍缺新四operation/schema，正常发布、旧writer drain与claims切换未验证**。这些结果不声明正常自动恢复已启用；回执分别见[前端§14.5](../../exec/notion-calendar-sync-refresh-20261007.md#145-r2-完整旅程最终实际回执)及[后端§13](../../exec/notion-sync-ownership-dream-integration-20261007.md#13-本仓后端实际复测与范围)。本次状态同步前[完整PRD](./calendar-right-panel-tabs-prd-pre-backend-status-20261007-history.md)保留原文；下列旧Sync注释为各阶段历史时点。

点 Notion 文章旁的“插入日记”，按钮侧边显示所点标题、“取消”和“确认插入”。点另一篇文章可直接改选，取消保留原日记。确认后将所选文章追加为当前日记的独立一行。浏览日期只筛选列表。保存完成、地址已有和保存失败各有反馈，失败可重新确认并重试。[写作需求与页面骨架](../notes/notion-article-links.md)

## 1. 背景与问题

右侧采用定时任务、日记、Notion 互斥栏目。此前 Notion 每次打开或刷新都遍历 Search，未使用连接器已存在的索引快照，等待长且限制只能今天。用户明确要求：只有当天更新的文档远程校验，其它从连接器快照获取。此要求取代原 Search 范围及非今天禁读规则。[此前完整正文](./calendar-right-panel-tabs-prd-pre-snapshot-20261006-history.md)保留原文；[首次评审](../../exec/calendar-right-panel-tabs-design-review-20261004.md)为历史证据。

用户先要求右侧符合 [Ink & Memory UI Design v2.pdf](../Ink%20%26%20Memory%20UI%20Design%20v2.pdf) 第5页 §5.4 的简约留白。2026-10-06 将整块右侧做成无圆角/阴影的平面，2026-10-07 用户明确修正：**左右不一定等高，右侧外层仍是圆角浮空纸片，只有容器内部简约留白。** 因此 `calendar-popup__workspace` 保留一层完整纸片，页签/栏目/普通条目不再各套卡片；无装饰边框要求针对内部内容。此次不追加 PDF 通用页面虚线。修正前[完整 PRD](./calendar-right-panel-tabs-prd-pre-floating-20261007-history.md)保存原文；[2026-10-06 无边框调整前全文](./calendar-right-panel-tabs-prd-pre-borderless-20261006-history.md)和既有执行记录不覆盖。

## 2. 目标与边界

保留左月历、原初始日期、三个互斥页签及既有任务、日记、Chat 导航。Notion 从当前 actor、当前连接器已同步索引与当前选择的交集读取。历史日期展示该日创建的文档；今天展示今天创建或最近编辑的文档。快照立即返回并显示，然后仅对快照中上游最近编辑时间在今天区间的页面读取远程元数据校验。日历不运行 Search、同步、选择、正文读取、导入或配置写入。

这不承诺工作区全部、授权全集或 Search 全集。新文档及快照尚未记录的变化由既有连接器手动/自动同步发现。历史日期不展示历史编辑事件：Notion 最新编辑时间不能证明历史某日曾编辑。没有快照或旧索引缺创建时间时明确提示前往连接器同步，不用同步时间、本地 updatedAt 或现在补值。无 schema 变更；复用现有 JSON 索引字段和 Provider。

2026-10-07浮空阶段只修正现有右侧外壳和高度：workspace 唯一持有纸底、圆角与浮空阴影，内部标题/行/RESULT 延续留白，右侧随当前可见内容自然增高，桌面超过可用高度时由原 active section 滚动。左月历沿用原尺寸，不以伸展右侧或缩小左侧实现等高。复用 DOM、状态 owner、图标、Tokens 和断点；原任务编辑/历史 Modal、Notion 权限/日期/快照/校验、文案/API/配置不变。短高最后行菜单的呈现需同步解决：本轮独立评审批准仅在原 menu 打开时使其参与同任务行下方布局，不新增菜单状态、Portal 或测量 JS；CSS已落实，冻结副本完整54旅程已通过；新Notion增量另阶段验证。

## 3. 概念与规则

- 身份认证、Admin 归属校验、Notion 授权、资源选择、索引同步、日历命中分别判断。授权失效、登出、归属/凭证变化清除旧结果。
- 当前索引由 facade 的 `_accepted_snapshot` 解析Admin当前完整接受identity，使用 `NotionSnapshotStore.load_accepted` 读取严格匹配版本缓存；缺失/损坏时走既有Admin `snapshot.current` 只读恢复并经 `cache_accepted` 保存。`filter_snapshot_for_connector` 与最新选择求交；提交前重查updatedAt、范围、凭证与接受identity。只读日历不提交sync-run或发布索引，背景同步仍为写入owner；私有文件不是当前接受事实。
- 同步保留上游 `created_time`、`last_edited_time`。选中独立页面通过元数据 GET 更新索引；数据库行来自既有分页 query。索引保持 `pages={}`，不下载正文。
- 服务端使用 actor Admin 偏好的 IANA 时区。所选日零点及次日零点分别转 UTC，采用半开区间，不假定一天恒为 24 小时。非法日期、时区失败，不静默替代。
- 今天按创建优先分组；双命中显示两标识、只计一次。历史只按创建筛选。按对应上游时间降序，再按规范化资源身份稳定排序。缺标题显示“未命名文档”；非法/缺失字段使结果为部分结果，不能伪造正常空清单。
- 初次 GET 返回快照列表、快照版本/同步时间、实际唯一计数和是否需要校验。列表显示后再 GET 校验；服务端从同版本索引决定待校验 ID，客户端不能提供额外资源 ID。只在所选日等于服务端今天时校验 `last_edited_time` 位于今天的记录。历史请求即使带校验参数也不得远程读取。
- 校验沿用明确的服务器 Notion API 日期合同，不依赖浏览器或路径推断；配置缺失使依赖远程元数据的同步和校验 fail closed，快照读取仍可用。API 日期已由 ntn 0.15.1 实际请求头核对为 2026-03-11，部署须采用该配置。
- 校验使用 metadata-only GET，拒绝返回资源 ID 不匹配，删除/归档/403/404 的页面从本次结果移除。401 清除整个旧列表；临时失败/限流保留同上下文快照并标记校验未完成，尊重 Retry-After，不自动重试。
- 请求取消与提交检查同时绑定 actor、connector updated_at、凭证文件身份、日期/时区、索引版本及请求代号。整次校验复用现有 operation timeout 预算，429 停止后续调用。归属/选择/凭证冲突清空旧列表，索引版本冲突停止校验并提示刷新，午夜/时区冲突重新投影所选日期；初次 partial 可同时 pending 并展示已知行。校验期间快照变化返回冲突，不能覆盖新列表；换日、换身份、关闭后的旧响应丢弃。
- 显式刷新重新读取快照，必要时再校验当天更新项。可见面板发现后台快照版本变化的增量规则见§3.1（独立评审通过，源码已实施；实际完整71、受影响11和旧overview1技术旅程见执行记录§14.5）；隐藏时不启动版本检查、快照读取或第二阶段校验，已有读取可结束并保存仍有效上下文结果。切走返回先检查连接状态/版本，完全相同不重复读取文档。
- 跨午夜保留所选日、重新按历史创建规则读取快照，不显示旧今日编辑组。时区变化清空旧上下文并重新读取。
- 外链使用服务器配置的 HTTPS host 白名单，禁止用户信息、异常端口/协议；直接新标签打开，沿用 noreferrer/noopener，无正文编辑器或打开前权限预检。

### 3.1 后台同步发现与简约文案（源码及完整71技术旅程已通过）

正常服务最初观察到自动同步开启而持久化状态停留在昨天的`syncing`；公开立即同步首次返回502。随后既有后台重试于本地今05:48成功，成功版本推进，正常Calendar已显示今日文档；首次失败仍保留；当前归属源码/技术合同已完成，正常cap发布、drain与claims切换仍未闭合。详情及安全证据见[本次影响与门禁](../../exec/notion-calendar-sync-refresh-20261007.md)。初次调查时日历每分钟定时器仅判断日期且后台成功不发送浏览器事件；此问题已由独立评审后的可见连接器版本检查实现修复，不依赖新增同步事件。历史旧服务的syncing跳过事实不能当作当前源码规则。

1. 复用公开`GET /api/connectors`已有`current_snapshot_version`、授权、选择和sync_policy字段，前端严格保留为`currentSnapshotVersion: string | null`，缺字段不伪造版本。版本是opaque identity，不比较字符串大小、不用last_synced_at替代。
2. 仅Notion active、已登录且页面可见时，复用当前60秒日期检查周期作轻量连接器检查；进入/恢复可见即检查一次。每轮完成后才安排下一次，不并发堆积，不新增调度器、写入或远程发现。该既有技术检查周期不是自动同步频率；用户同步频率继续由服务器effective策略所有。
3. context包含actor/connector/日期/时区/授权/选择/updatedAt，不能仅凭同snapshotVersion推断许可。任何updatedAt变化都是unknown context（包括sync patch），必须取消旧请求、清空旧数据并重新读取；缺少独立授权/范围revision时不得放宽。只有完整context相同、成功loaded版本也相同且没有待读取失败/409，才不重读documents、不远程校验并保留数据/scroll。版本变化但完整context相同才允许保留同上下文列表后台重读；不承诺同步状态变化必保旧列表。updatedAt不是版本或上游时间。
4. 检查、读取、校验均绑定context、generation及版本。probe的observed与documents成功提交的loaded分别记录；只接受成功响应后推进loaded，observed不能阻止失败版本重读。读取失败/409设置待读取标记，下一正常60秒检查周期或显式刷新重读，即使observed未变；失败/409不推进loaded、不永久dedupe、不busy loop。校验的in-flight去重与已成功完成键独立于loaded/observed，失败不标完成且不立即重试；临时校验失败按原Refresh恢复，版本409按上述下周期重读。显式refresh代号独立允许重新校验今天更新项。实际documents版本与probe竞争时以已检查提交的响应为准。关闭/登出/上下文变化丢弃迟到响应；隐藏停止新检查并取消probe，原局部数据/scroll只在完整同ctx下保留。
5. 临时检查失败保留允许展示的同上下文列表，简短提示和刷新入口；401/授权撤销/归属错误清除旧数据。遵守Retry-After，冷却期间不检查、不重读或校验，到期再检查，不把failed/partial已知0显示成正常空结果。
6. 标题旁保留一次真实短total“2篇”，partial改为“已知0篇”等实际已知数量；分组不再计数。正常正文仅刷新、非空日期组、文档标题及上游时间，移除重复数量、同步全时间、技术coverage、空组和重复“打开”链接。标题仍是唯一新标签链接，完整可访问名称含文档名和新标签说明；缺URL保留反馈。双命中标识和时间保留，partial已知0不能显示为正常空结果。
7. 缺快照/字段、同步error/disabled、未完成syncing导致结果未更新时，只给一条原因和既有管理连接器入口；不把syncing当作进程仍在运行的证明，不增加Calendar立即同步或改策略操作。正常成功清单不展示技术状态。错误、连接恢复和限流反馈保持可操作。
8. **源码归属与正常发布分开**：当前Dream同步不再用进程内锁或persisted syncing裁决接管，也不回退旧snapshot.save/started/terminal patch。手动及非空范围首同步用精确 `notion.sync-run.request`，后台候选用 `notion.sync-run.claim`；Admin按DB时钟、最新effective/due与有效lease裁决claimed/busy/not_due。claimed后必须 `notion.sync-run.renew` 确认，按服务器execution_policy串行续租，最后一次 `notion.sync-run.finish` 原子接受snapshot/current identity才缓存。拒绝、未知或超预算停止自建扫描并等待原有限请求，不按age/PID/no-local-lock接管；迟到writer由Admin owner/fence拒绝。当前普通read未公开auth/scope revision，仍保留updatedAt保守上下文。源码与隔离技术合同已通过，具体规则由[Notion正式稿§6](../../design/notion-session/connector-interaction.md#6-同步归属与接受快照增量2026-10-07)所有；**正常capability目录新四operation/schema仍缺失，claims开放、旧writer/旧Admin ingress drain与切换未证明**，新写缺cap fail closed，不在Dream补schema或回退旧同步。首次手动502与随后旧服务后台成功/今日命中仍是当次历史事实，不能证明当前新合同已正常发布。

[本次修改前完整PRD](./calendar-right-panel-tabs-prd-pre-sync-20261007-history.md)保存原文；正式稿直接交付新的正常/异常/状态图。旧历史、评审、浮空流程保留。

## 4. 页面骨架

### 4.1 桌面骨架

```text
透明 Calendar 画布                                           [关闭]
╭ 左月历纸片（尺寸/操作不变） ╮    ╭ 右侧唯一浮空 workspace ───────╮
│ 月份导航、日期格、原标记   │    │ [◷ 定时任务]   ▤   N         │
│                          │    │ 栏目标题 / 数量        原操作 │
│                          │    │ 唯一 active section：         │
│                          │    │ 任务 LIST / RESULT、安排输入   │
│                          │    │ 或日记 / Notion 非空日期组    │
│                          │    │ 透明内容行、留白，无标题横线   │
│                          │    ╰──────────────────────────────╯
│                          │       ↑短/空内容自然结束、保留阴影
╰──────────────────────────╯       不拉满到左月历底边
长内容：右纸片到可用高度上限，tabs留在上方，只有active section滚动。
RESULT精确消息原内层滚动保留；不新增外壳scroll owner。
菜单打开：原task下方右对齐功能menu参与高度；原焦点/操作owner不变。
编辑/历史独立Modal覆盖Calendar，关闭恢复原入口焦点。
```

### 4.2 窄屏骨架（1024 / 430 / 390px）

```text
原Calendar视口与整体滚动                                  [关闭]
╭ 左月历纸片 ─────────────────────────────────────────────╮
│ 保留原窄屏尺寸、月份/日期操作                            │
╰────────────────────────────────────────────────────────╯
                   原两区之间留白
╭ 右侧同一workspace浮空纸片 ───────────────────────────────╮
│ [◷]  ▤  [N Notion]   ← 原sticky tabs，有opaque纸底和顶角 │
│ Notion 文档  2篇                                    刷新│
│ 创建组（今天另有编辑组）                               │
│ 非空组 / 标题链接 / 上游时间；必要时一条恢复提示         │
╰────────────────────────────────────────────────────────╯
       ↓外壳底角与阴影；原Calendar滚动区末尾有安全留白
短内容自然结束；长内容整体滚动至底部，section不增加独立滚动。
tooltip不因外壳圆角被裁切；功能菜单/原Modal仍可键盘与点击操作。
```

### 4.3 层级与弹窗关系、页签及既有业务

P01 现有日历 Modal 持有月历和右侧栏目；P02 左月历、P03 右侧 workspace 内页签、P04 唯一可见栏目属于同一弹窗；workspace 是唯一右侧浮空外壳，不按栏目增加纸片。任务编辑/历史 Modal 覆盖 P01，保持原 owner、焦点陷阱和关闭后的焦点恢复；Notion 设置入口关闭 Calendar 后进入既有连接器设置页面。

登录首次默认定时任务，未登录默认日记；弹窗中登录保留当前栏目。关闭重开恢复 App 原初始日期及默认栏目。同日切换保留滚动、安排输入、任务 LIST/RESULT 和已读取结果；换日保持栏目、任务回 LIST，原安排草稿保留。隐藏面板不可聚焦、不可读出、不留可见 Portal。编辑/历史 Modal 保留原焦点陷阱与 owner；取消沿用现状，不增加确认。

选中项圆角背景、图标和名称，未选中项图标和完整 accessible name；tooltip 支持鼠标/键盘。tablist/tab/tabpanel 关联、aria-selected、方向键/Home/End 移动焦点，Enter/Space 手动激活。使用项目既有主题、字体、Tokens、图标及窄屏断点。

任务安排和未发送 Chat 草稿、列表、编辑成功/失败/冲突、运行、历史分页、精确结果、Thread、暂停/恢复、删除/撤销由[任务 PRD](../claude-agent/scheduled-task-diary-page-prd.md)保持。日记打开、返回、当前标记、既有删除保持。

### 4.4 右侧浮空外壳、内部留白与高度条件

| 部位/呈现条件 | 呈现规则 | 保留行为与验收 |
| --- | --- | --- |
| workspace 外壳 | 一层 opaque `--color-bg-paper`、原paper圆角与soft/medium双层阴影；border=0、gap=0、overflow visible | tabs和唯一active section属于同一外壳；不新增外壳状态或滚动 |
| tabs / section | 无独立border/shadow；tabs顶角与section底角顺接外壳，其余接缝为直角且无间隔；sticky tabs使用同色opaque纸底 | 未选透明tab有确定纸底；不通过外壳overflow hidden裁切focus/tooltip/menu |
| 短/空/加载/错误内容 | 右侧高度为实际tabs+当前栏目内容，不设置固定大min-height，不拉满左月历 | loading→结果/空/失败、刷新和切栏后高度重新自然排版；恢复动作仍可达 |
| 桌面长内容 | 右侧上限为原Calendar可用内容高度，左月历不动；tabs外置，active section可缩小并滚动 | hidden/inert面板display none，不参与高度，不新增查询或轮询；原滚动refs保留 |
| 任务RESULT | 精确消息原内层scroll及header/footer动作保留，不加装饰分隔线或固定外壳高度 | LIST↔RESULT、同日往返和关闭重开仍由原owner处理 |
| 已打开任务menu | 同一task下方右对齐、参与实际高度，关闭不预留空间；原功能菜单border/shadow保留 | 已通过独立裁决的in-flow呈现；more命中区、DOM/ref、tab顺序、原键盘/关闭/操作及最后项实际点击保持 |
| 标题 / 状态 / 普通条目 | 无标题线、条目框或静态阴影；用原标题字重/字号及间距区分，日记当前项轻active及原文字标记 | 任务/日记数量和原恢复入口不变；Notion极简正文按§3.1，删除标签不换行、不缩小字号/命中区 |
| 页签normal/hover/selected/focus | 未选透明图标，hover轻底；selected active浅底圆角图标文字；visible outline和鼠标/键盘tooltip保持 | tablist/tab/tabpanel、手动激活、日记键盘焦点优先tooltip保留；对比按actual纸底合成 |
| 功能输入 / 按钮 / 浮层 | 原主次/危险/禁用/提交边界保留；不把输入/menu/Modal outline统一清零 | 原任务编辑/历史Modal、focus陷阱/恢复和Portal owner不变 |

1440px 沿用两列及左月历的既有确定高度；右 workspace top对齐、height auto、仅max-height受可用高度约束。CSS通过可收缩的workspace-scroll/active section传递上限，不使用内容测量JS或固定菜单预留高度。<=64rem（1024px已堆叠）保留Calendar整体滚动、workspace/section自然高度和tabs sticky；右外壳在所有断点仍存在。<=40rem（430/390px）保留原宽度及左月历，只沿用1rem内部水平padding。桌面保持2.25rem侧边、3.5rem底部原画布留白；<=64rem原画布底部增加2.25rem，<=40rem增加1.75rem，供右外壳底角/阴影在滚动末尾完整显示。取消workspace-scroll旧尾部垫片，留白属于外壳外的Calendar画布。section末尾内距仍保护按钮/焦点。

主题复用 `--color-bg-paper`、hover/active/text/focus及soft/medium shadow Tokens；不新增固定主题色、字体或图标。正式稿 §4.1–4.4 直接给出CSS、圆角接缝和验收。本轮是2026-10-07增量设计，[独立评审已通过](../../exec/calendar-floating-workspace-design-review-20261007.md)，CSS源码已按规则落实，**浮空冻结副本54/54与静态/build已实际通过；现行四spec完整71、受影响Scheduled11/旧overview1和freshbuild/tsc/focusedESLint已实际通过；本轮自建资源已按回执清理，当前文档4图仍待本次实际检查**；2026-10-06已执行结果不能证明新外壳/高度方案通过。

## 5. 完整流程与失败恢复

打开日历 → 原默认栏目/日期 → Notion → 登录/连接/归属 → 读取当前选中范围快照 → 所选时区日期筛选、去重计数 → 立即显示清单 → 今天且有更新项时读取元数据校验 → 更新同上下文列表 → 直接打开 Notion → 显式刷新、可见版本检查或切走返回。正常只展示非空组与文档标题/上游时间；后台版本变化按§3.1更新列表。

未连接/授权未完成/失效进入 Settings；未选择或无快照/字段缺失提示前往同步。临时校验失败保留允许展示的同上下文快照；校验拒绝访问的资源移除，授权失效清空。冲突提示刷新；没有查询次数或分页实时进度伪装。部分结果的已知 0 不能显示为正常“无文档”。

选择数据库类型时，日期文档的候选是该已选数据库内已同步的 page 行；不要求逐页手动选择。同步把这些页面写入轻量 `index`，`database_pages` 记录页面与已选数据库的关系，日历按当前选择过滤后再按上游时间筛选。旧索引缺少时间字段时，重启服务不会重建索引；在连接器“管理已挂载来源 → 立即同步”后返回日历刷新。同步只更新元数据，不批量读取正文。

## 6. 需求追踪与验收

| 需求 | 设计/实现边界 | 必须验证 |
| --- | --- | --- |
| 互斥页签及业务保留 | CalendarPopup / 原任务日记 owner | 打开/切栏/换日/重开；完整任务/日记旅程、焦点/键盘/tooltip/明暗/窄屏 |
| 唯一右侧圆角浮空外壳 / 内部留白 | workspace拥有paper/radius/shadow，tabs/section无独立卡片；左月历/原Modal不改 | 三栏目×390/430/1024/1440×明暗及系统主题；真实wrapper外壳圆角、阴影、接缝、内行透明和实际alpha对比；左右不强制等高 |
| 自然高度 / 长内容上限 / 切栏换日 | 原CSS flex/grid与active section owner；hidden面板无高度 | 短/空/加载/错误、短→长→短、LIST/RESULT、同日与换日动态高度；长section到上限后只原owner滚动、草稿/结果/焦点恢复 |
| 短高与最后行菜单可达 | 原moreOpen/DOM/ref/keyboard，CSS in-flow方案已通过独立评审，浮空54为旧阶段；现行完整71与受影响11/旧overview1已通过 | 命中区和tab顺序、实际支持的键盘导航/关闭、点击菜单最后项、编辑/历史返回、滚动到最后行的菜单状态截图；不以几何/截图代真实点击 |
| 阴影安全区与滚动底部 | 原Calendar画布包围calendar/workspace；harness测真实外壳 | 桌面side36/bottom56px，1024 side20/bottom36px，430/390 side16/bottom28px（16px root）；真实computed内距与外壳边界，expected必须实际比较而非void |
| 快照优先与历史创建 | facade / snapshot_store / today.py / API / CalendarNotionPanel | 无远程历史读取；今天快照先显示；缺创建字段明确 partial |
| 今天更新项校验 | operations metadata-only / facade | 只查询快照当天更新 ID；不 Search/select/sync/body/write；旧快照与新响应一致性 |
| 上游时间与当前选择 | sync / filter_snapshot_for_connector | 半开边界、DST 23/25h、双命中、去重稳定排序、取消选择不泄漏 |
| 数据库内页面与旧索引恢复 | 公开 resources/select、sync → 实际 builder → SnapshotStore → documents | 分页数据库行保留原始时间；选择数据库即可进入日历候选；旧索引 partial 经显式同步恢复 |
| 失败与并发 | actor/credential/revision guards | 401/403/404/429/网络、刷新旧结果、A→B→A、关闭/登出/午夜/隐藏 |
| 可见版本发现 / 并发 | 既有connector DTO/60秒检查、context/version/generation；已过独立评审并实施，完整71技术旅程通过 | 后台同步后同日更新；完整ctx/loaded未变且无needsRead时零documents/remote；hidden/document hidden零新查询；恢复可见、A→B→A/登出/取消、429/版本竞争；同日scroll与安排输入不变 |
| 极简正文 / 同步恢复 | 非空组/标题链接/时间/Refresh；必要错误/partial0和管理入口 | 标题仅一次真实total；正常无技术coverage/全同步时间/分组重复计数/空组/重复Open；双命中/可访问外链/URL失败保持；syncing不能伪装运行证明；首次502与随后后台成功事实分别保留 |
| 跨进程自动同步恢复 | 当前源码使用Admin精确request/claim/renew/finish及接受版本缓存；技术合同已通过 | 正常新cap/schema仍缺、claims/drain/发布切换未证实；新写fail closed，禁止age/no-local-lock接管；技术证据不证明正常生效 |
| 文档与技术回执 | 正式设计、exec 记录 | Markdown 清单/引用、Mermaid、diff check；命令/退出码，隔离清理 |

[正式交互设计](../../design/claude-agent/calendar-right-panel-tabs-ui-design.md)直接交付正常、异常和状态图。[本轮影响、评审和验证回执](../../exec/notion-calendar-snapshot-repair-20261006.md)区分设计可实施与实际测试完成，不以文档检查替代功能或真实业务验收。

[2026-10-07影响评估与门禁](../../exec/calendar-floating-workspace-20261007.md)和[四阶段增量证据](../../design/claude-agent/calendar-floating-workspace-workflow-20261007/README.md)对应本次修正；PRD正文仍直接交付骨架，正式交互稿直接交付业务图。此前[2026-10-06执行记录](../../exec/calendar-borderless-ui-20261006.md)、[独立评审](../../exec/calendar-borderless-ui-design-review-20261006.md)与所有历史保留，只证明其当时范围；本次[独立评审](../../exec/calendar-floating-workspace-design-review-20261007.md)已通过且CSS源码完成；浮空54与相关静态/build已实际通过；现行四spec完整71及受影响11/旧overview1、静态/build已实际通过；R2隔离55175/55176和自建副本清理已实际记录，用户5173保留。本次新文档/4图仍待重新检查。

本轮同步发现/简约正文已通过[独立评审](../../exec/notion-calendar-sync-refresh-design-review-20261007.md)并完成前端源码，实际完整71与受影响11/旧overview1见执行记录§14.5，正常Chrome复核限制见[执行记录§10](../../exec/notion-calendar-sync-refresh-20261007.md)。浮空旧54不证明新版通过，全部历史保留。

## 日历读取与选择（v3.1）

```text
桌面　写作 → 日历日期区 ｜ 日记、任务和文章栏目 → 选中记录后回写作
窄屏　日历标题、关闭 → 日期和栏目 → 内容纵滚 → 操作与键盘上沿
```

登录后读取失败留在当前账户。同范围刷新失败保留可用内容，权限失效清除旧记录。删除成功后刷新失败仍移除已删记录。连续选择只接收当前日历最后一次选择。文章仍在明确确认后插入。任务原模型不可用时保持原值标记，选择有效模型后保存。

[交互关系与验收条件](../../design/multi-platform/ui-guidelines-interaction.md)

### 删除当前日记和退出账户

```text
桌面　写作 → 日历 [标题、关闭] → 月历与选中日期 ｜ 日记页签 [列表纵滚、删除、重试]
窄屏　安全区 → 日历标题与关闭 → 日期 → 固定页签 → 日记列表随日历纵滚
　　　删除确认沿用原弹窗。确认后键盘保持收起，关闭日历回到正文编辑区。
两端　退出或换账户 → 关闭日历与原账户的文章选择 → 登录后由用户重新打开
```

同一账户删除正在编辑的日记后，编辑器切换到空白记录。删除其他日记时保留当前正文。两种操作均保留日历所选月份、日期和日记页签。已删除条目即时移除，刷新失败时保留其余记录和重试入口，重试只读取列表。刷新成功后显示实际数量或空态。换篇后，旧日记详情和旧文章插入结果不改变当前记录。

退出时关闭日历并回到登录页。换账户后清空原列表和角色，旧读取结果不再生效。未归属账户的本地角色仅经用户选择导入后使用。

| 当前账户的角色目录 | 写作时可用的角色 |
| --- | --- |
| 首次进入，目录有可用角色 | 使用目录中的角色。稍后读到的偏好不改变列表。 |
| 首次进入，目录为空 | 优先采用本账户的非空偏好。暂无偏好时显示默认角色，稍后读到非空偏好时切换到该偏好。 |
| 维护卡片后成功刷新目录 | 使用刷新结果。若已停用全部角色，列表保持为空，迟到的偏好和默认角色不会恢复旧选择。 |
| 维护后刷新失败 | 保留本账户已有角色，等待下次成功刷新。 |

详见[交互与恢复](../../design/multi-platform/ui-guidelines-interaction.md#日历与账户切换)。
