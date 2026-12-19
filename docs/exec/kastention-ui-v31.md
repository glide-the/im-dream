<!-- [Sync] 2026-12-19: 登记 V47 原生手势的影响范围、独立评审和用例源码。 -->
<!-- [Sync] 2026-12-19: 登记 V46 四个 GitHub 入口和失败恢复的影响范围。 -->
<!-- [Sync] 2026-12-19: 登记 V45 项目定位、评审和待验收用例。 -->
<!-- [Sync] 2026-12-19: 登记 V44 的开发时间线、独立评审、窗口尺寸和滚动范围。 -->
<!-- [Sync] 2026-12-19: 登记关于页署名 V43 的设计评审、两端实现和待验收用例。 -->
<!-- [Sync] 2026-12-19: 补充 V42 原生卡片结构首页、跨层标题审查、窄屏和 iOS 验收入口。 -->
<!-- [Sync] 2026-12-18: 登记 V34–V41、独立评审、补充影响范围和用户接管的验证。 -->
<!-- [Sync] 2026-12-18: 增补 V24–V33、共享调用与写作保存的影响评估，验收状态保留未验证。 -->
<!-- [Input] UI v3.1 出版稿、专项业务、入口与引用盘点、独立评审和前置交付记录。 -->
<!-- [Output] 分支、任务、差异、影响范围与待验收证据索引。 -->
<!-- [Pos] Dream 项目执行记录。产品规则与交互图归业务文档。 -->
<!-- [Sync] 2026-12-18: 登记独立分支实施、八处布局反馈和验证交接。 -->

# Kastention UI v3.1 全应用规范统一与完整业务回归验收

**阶段为等待用户验证。** 用户暂停 luna-test-stage 并接手验证。本轮已开展静态盘点、交互设计、独立评审、实现与用例编写。未运行应用、测试或构建。V42 的修改前截图由用户提供，修改后渲染待核对。总目标已阻塞，等待用户验证。本文的差异状态描述基线和设计依据，修正结果须按矩阵实测。

## 交付范围和依赖

| 项目 | 交付与依赖 | 原任务结果和限制 |
| --- | --- | --- |
| Dream A | [进程恢复任务](codex://threads/01a21875-0fe4-7850-9b3f-41a9ed8e892c) 收到提醒，回合 `01a289c9-8055-7ea3-a987-1fabcaa856a3` 已结束。[PR #128](https://github.com/glide-the/im-dream/pull/128) 从 `codex/ios-chat-recovery-delivery` 到 `develop`。提交 `db4c83397906bffe6c133227171b132c2c758821`，父提交 `2b8a3bd6`，由原任务在单独授权下合并为 `3d7f7d0b`。 | [原任务记录](ios-chat-recovery-20261126.md) 登记 pytest 分组 260 与 61 项、Playwright 56 项及两项 CI 通过。隔离 iPhone 16 Pro 模拟器 iOS 18.6 覆盖前后台、主动停止、结束后重开和同一对话续发，4 次发送对应 4 次执行。扩大范围的历史基线有 7 项失败。真机系统回收时机和真实模型未验收。 |
| Admin B | [运维任务](codex://threads/01a1c589-b735-7782-9bf0-974c722a5b85) 收到提醒，回合 `01a289c3-12d0-7220-a349-eb5edb776382` 已结束。[PR #60](https://github.com/glide-the/dream-im-platform/pull/60) 从 `codex/admin-observability-release-contract-20261218` 到 `main`，提交 `ed7184bb71320edd4eba5862267a2a379109df70`，父提交 `9f94209e`，登记时开放。仅变更目录清单和监控发布要求，无共享结构和界面依赖。 | 原任务在 Node 20 报告 2669 项通过、37 项跳过、2 项 Playwright 通过，类型、lint 和发布接收方 22 项通过。`pnpm test:config` 退出 1，35/36，子进程超时。拓扑未跑。原任务的交付范围为监控要求文档。 |

原始回执在原任务本机目录。A 为 `/Users/dmeck/project/.codex-worktrees/ink-dream-ios-process-recovery/frontend/ios/build/ios-process-recovery/reopen-20261218/clean/summary.json`。B 为 `/Users/dmeck/.codex/visualizations/2026/12/18/admin-monitoring-cost/pr-delivery/verification.json`。两项结果只描述各自提交。

主目录依据单独授权提交 47 个工作区文件的磁盘版本，排除 3 个仅有旧暂存版本的文件。[97f5a1e1](https://github.com/glide-the/im-dream/commit/97f5a1e160db75054d69aeb8b7d583ae635dcdab) 已直推 `develop`，父提交为 #128 合并点。原暂存区和工作区差异单独保存在本机 `dream-before-develop-20261218`。本次界面分支 `codex/kastention-ui-guidelines-v3-1` 独立工作树同步至该提交，保留锁屏、短回复、写作会话和重开恢复。界面改动仅本地交付，无远端 PR、发布或部署。用 `git log --oneline 97f5a1e1..codex/kastention-ui-guidelines-v3-1` 定位实施提交。

## 入口与消费者清单

[基线逐文件索引](kastention-ui-v31-inventory.json) 按 `frontend/` 相对路径给出 606 个文件，含 255 个 TSX、938 处操作候选、94 处浮层或面板候选、176 个使用语义颜色的文件和 554 个带反向引用的目标。行号属于 97f5a1e1。候选包含条件渲染、历史代码和平台同名实现。运行时生成条目、平台桥接、系统菜单与权限提示需另测。按 `importedBy` 逐次上溯到各入口，一处改动要覆盖每条可达路径。新增文件见各目录清单。

| 入口 | 包含页面及子入口 | 对应任务 |
| --- | --- | --- |
| `app/[[...path]]/page.tsx` 与 [Web 入口](../../frontend/app/client-shell.tsx) | client-shell → App.web → DreamRoot → App → StoryWorkspaceRouter。根入口登录后转对话，登录、注册、首登导入、清空、重新认证、授权回调、设备验证和错误页独立核对。 | 01、02、10 |
| [19 个静态路径与 3 个参数路径](../../frontend/app/_dream/router/storyWorkspacePath.ts) | 前缀 `/story-workspace/`。主页面为 chat、decks、writing、timeline、analysis。工作台为 dream、stories、characters、scenes、creation-guide。订阅为 subscription。设置为 settings 及下属 work、resources、plugins、external-links、behavior、model、about。动态路径为 episodes/:storyWorkspaceEpisodeId/review、runs/:storyWorkspaceRunId/execution、runs/:storyWorkspaceRunId。 | 02–09、11–13 |
| 导航之外 | 账户菜单、更多、日期、任务、角色和模型选择、权限、工具结果、侧会话、历史、草稿、附件、草图、图表、日记引用、Notion 预览、报告详情、版本差异、资源授权和插件维护。深链包括 run、episode、deck、agent、task_thread、section 和 tab，保留各自的读取与消费边界。 | 03–09、11–13 |
| 对外和内嵌文档 | `/share/[token]` 和 `/share/notes/[token]`，含失效页面。原生宿主使用 `/native/` 下 composer、writing、sketch、mermaid、tool-result、chat-export。授权入口 `/oauth/callback` 与 `/oauth/device/verify`。另列受限 mcp-apps-sandbox、退役 410 页面及静态 privacy-policy、ai-usage、subscription-and-usage 文档。 | 02、03、04、10、12 |
| 原生 | index.native.js → src/App.tsx → SessionGate → Business。对话、卡片结构、更多及其下级页面，启动、诊断、屏保、锁屏状态、原生权限和系统返回。Android 的 InkRuntimePackage 在不具备运行能力时返回 CAPABILITY_UNAVAILABLE，保留该边界。 | 01–10、12–14 |

原生诊断包含三条入口。`SessionGate.native.tsx` 管理登录前和恢复过程中的诊断层，设置的 `AboutView.native.tsx` 可以进入开发者控制页。`index.native.js` 另注册 `InkRuntimeDiagnostics`，由 iOS `InkMemoryApp.swift` 使用同一桥接实例打开独立窗口。分别记录进入、离开与原页面恢复。

静态可达候选 247 个 TSX。另列未从入口连接的 AppLayout、FriendsView、chat/CollapsibleSection、ConnectorLandingPanel、dashboard/QuickActionCard、Sidebar、VerticalNav、src/platform/SessionGate.tsx，保留文件，不将其计为已运行页面。

共享重点为 tokens.css、inkColors、useInkColors、InkLabel、ScreenFrame、Modal、ChatPanel 和主题读写。基线 useInkColors 与 InkLabel 分别有 64 和 54 处消费者候选。ChatPanel 需沿 ChatView、TaskSessionSidebar 和 StoryWorkspaceDreamThreadChat 核对。Modal 的原有入口为 CalendarPopup、MermaidBlock、NotionWorkspacePreview、SketchInputDialog、WorkspaceFileReference、ClaudeMcpResourceSection、StoryWorkspaceSidebar、NoteNotionArticleReader、ExternalShareSettingsDialog，本次增加 CollectionsView 图片查看。更多菜单的局部规则仅作用于对应容器。新增 moveTabFocus、connectorReturn 和 useAppearancePreference 分别覆盖页签、资源返回与两端常规设置。

## 规范清单

[PDF](../prd/Kastention-App-UI-Guidelines-v3.1.pdf)、[源文件包](../prd/Kastention-UI-v3.1-Editable-Sources.zip)、[现行规则](../prd/mobile-app/ui-guidelines/README.md)、[出版记录](ui-guidelines-review-20261102.md)、[色彩](../prd/color_system/README.md)、[产品骨架](../prd/mobile-app/mobile-app.md)和[交互与业务图](../design/multi-platform/ui-guidelines-interaction.md)共同定位。出版稿 19 页与 17 幅图已读取，原始出版文件保留。示意图给出层级，间距建议按具体布局评审。业务状态、写作专项、角色时钟 v4.2 与宿主恢复约束分别沿所属设计。

| 编号 | 页码 | 主题 | 待核对内容 |
| --- | --- | --- | --- |
| G01 | 1–2 | 适用范围与来源 | 保留平台与专项业务约束，区分现行规则、示意、建议和待测项 |
| G02 | 3 | 内容和分区 | 正文占主要区域。连接器和卡片结构使用轻纸面，更多保留卡片，输入保留独立容器 |
| G03 | 4 | 主题 | 明暗及系统各按两种系统外观切换，核对画布、纸面、文字、操作、边界及本地偏好 |
| G04 | 5 | 排版 | 功能文字可辨，手写字体回退，长名称完整读出，正文和编辑换行、重排保留光标与滚动 |
| G05 | 6 | 空间 | 核对宽度、留白、横竖屏、键盘、安全区、固定头尾和独立滚动。间距序列仅作建议 |
| G06 | 7 | 图标与容器 | 核对名称、视觉中心、选中标记、图形和有效点击区域，保留不同组件的圆角职责 |
| G07 | 8 | 操作和输入 | 按下、键盘聚焦、禁用及原因，运行、停止收尾和待核实，保留附件、快捷键与队列 |
| G08 | 9 | 列表和结果 | 右侧对勾、空内容入口、首读、刷新保留、保存和重试、局部反馈及本地化 |
| G09 | 10 | 层级与返回 | 正文纵滚，操作可见，关闭和系统返回恢复来源与焦点，保留既有确认和草稿边界 |
| G10 | 11 | 对话 | 新建与历史、增量、权限、活动、侧聊、文件、停止收尾、重读和恢复 |
| G11 | 12 | 写作 | 桌面分栏和窄屏页头、日期标签、工具、心情、同值重试、建议和关联会话 |
| G12 | 13 | 回顾 | 统计、历史、阅读返回、详情拖动、分析范围、停止、恢复和仅重试保存 |
| G13 | 14 | 更多与设置 | 五个同层入口、用途、当前外观、切换留页、设置分类与保存失败 |
| G14 | 15 | 状态核对 | 区分受理、等待、已保存和未知。恢复只读取，写入由用户动作触发 |
| G15 | 16 | 无障碍 | 合成背景和前景、交互状态、操作尺寸及间距、读屏、缩放、键盘、减少动态效果 |
| G16 | 17–19 | 术语及依据 | 视觉尺寸与点击区域区分，定义状态和恢复，保留来源、历史和验证边界 |

## 任务、负责人和评审

一级 40% 负责共享外观、布局和平台规则。二级 30% 负责核心写作、对话、报告，以及可能影响全局会话的 10 和涉及运行、产物权限的 11。三级 20% 负责其余业务与资源。四级 10% 负责局部图形。12 的公开授权、13 的操作幂等和所有模块的数据、权限、恢复要求均为强制条件。

| 任务编号 | 所属项目 | 业务模块 | 任务等级 | 负责人 | 前置依赖 | 当前阶段 | 代码状态 | 测试状态 | 阻塞事项 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| A | Dream | iOS 会话、任务卡和重开恢复 | 二 | 01a21875-0fe4-7850-9b3f-41a9ed8e892c | 无 | 已完成 | #128 已合并 | 原任务回执见上 | 无界面依赖阻塞 |
| B | Admin | 监控发布要求 | 四 | 01a1c589-b735-7782-9bf0-974c722a5b85 | 无 | 已完成 | #60 已提交 | 原任务回执见上 | 无界面依赖阻塞 |
| 01 | Dream | 全局设计系统 | 一 | 总负责人 | A、B | 等待依赖 | 已编写 | 用户接手，未执行 | 待用户验证 |
| 02 | Dream | 应用框架与导航 | 一 | ui02_07_08 | A、B | 等待依赖 | 已编写 | 用户接手，未执行 | 待用户验证 |
| 03 | Dream | Chat 对话及侧会话 | 二 | ui03_09_12 | A、B、01、02 | 等待依赖 | 已编写 | 用户接手，未执行 | 待用户验证 |
| 04 | Dream | 写作与编辑器 | 二 | 总负责人 | A、B、01、02 | 等待依赖 | 已编写 | 用户接手，未执行 | 待用户验证 |
| 05 | Dream | 时间线、日历与记录 | 三 | ui05_06_13 | A、B、01、02 | 等待依赖 | 已编写 | 用户接手，未执行 | 待用户验证 |
| 06 | Dream | 回顾与分析 | 二 | ui05_06_13 | A、B、01、02 | 等待依赖 | 已编写 | 用户接手，未执行 | 待用户验证 |
| 07 | Dream | Kastention 卡片结构 | 三 | ui02_07_08 | A、B、01、02 | 等待依赖 | 已编写 | 用户接手，未执行 | 待用户验证 |
| 08 | Dream | 更多、主题与设置 | 三 | ui02_07_08 | A、B、01、02 | 等待依赖 | 已编写 | 用户接手，未执行 | 待用户验证 |
| 09 | Dream | 文件、资源及工作区 | 三 | ui03_09_12 | A、B、01、02 | 等待依赖 | 已编写 | 用户接手，未执行 | 待用户验证 |
| 10 | Dream | 登录、启动与系统状态 | 二 | 总负责人 | A、B、01、02 | 等待依赖 | 已编写 | 用户接手，未执行 | 待用户验证 |
| 11 | Dream | Dream 项目、分集和执行审核 | 二 | 总负责人 | A、B、01、02 | 等待依赖 | 已编写 | 用户接手，未执行 | 待用户验证 |
| 12 | Dream | 分享与外部访问 | 三 | ui03_09_12 | A、B、01、02 | 等待依赖 | 已编写 | 用户接手，未执行 | 待用户验证 |
| 13 | Dream | 定时任务与活动 | 三 | ui05_06_13 | A、B、01、02 | 等待依赖 | 已编写 | 用户接手，未执行 | 待用户验证 |
| V47 | Dream | 原生页面返回 | 一 | 总负责人、gesture_settings、gesture_pages、gesture_chat | 02、原生页面层级 | 等待依赖 | 已编写 | 用例已补充，未执行 | 待用户验证 |
| 14 | Dream | 角色时钟、屏保与开发者入口 | 四 | 总负责人 | A、B、01、02 | 等待依赖 | 保留手势，更新配色 | 用户接手，未执行 | 待用户验证 |

总负责人负责共享 App、文案、颜色、目录文档与集成。entry_inventory、shared_inventory、coverage_inventory 独立读取路由、引用和业务资料。ui01_04_10_11_14_cases 负责专项场景设计与用例源码。分组子任务使用上表编号为独立交付单元，按下方矩阵确定各自验收条件。第二轮由 ui03_09_12 接管已完成首轮修改的 07 版本弹窗，交接后由总负责人收口焦点处理。

| 评审 | 结论 | 处置和边界 |
| --- | --- | --- |
| design_review 初审 | 01、03–06、09–11、13 通过，14 保留现有实现。02、07、08、12 修改后重新评审 | 限定返回来源及账户、区分 Dream 试用路径、明确偏好写入顺序、按记录核对外链。 |
| design_review 复审 | 02、07、08、12 通过 | 保留既有保存、权限、任务和草稿协议。时钟沿原手势和时间规则，仅分开图形与文字颜色。 |
| 八处用户反馈追加设计 | ui05_06_13 交叉评审 03、04、07、08，ui02_07_08 交叉评审 06 通过 | 采用可用列宽、单一标题、独立滚动、状态和返回焦点。对应 V03–V06、V09–V12。 |
| integration_review 源码审阅 | 修改后复审通过 | 处理跨账户旧回执、删除后刷新失败、外链来源覆盖、版本预览 Esc 和 Dream 选择。复审提出预览提交成功或冲突时恢复可用焦点，已补历史入口兜底及用例，独立审阅通过。实际行为待验证。 |
| integration_review 补充设计 | 通过 | 覆盖终端、附件、外链、导航、写作和运行版本。确认区分已失效选项、提交与刷新，保留匿名读取权限和旧地址规则。 |
| source_review 追加审阅 | 新建前保存方案通过，指出四项风险 | 移动横屏入口、仅含用户组件的日记、运行与内容版本弹层并发、公开首屏语言已据此修改。改动后运行表现待用户验收。 |
| handoff_design 补充设计 | 03、04、06、07、10、12 通过 | 明确未接收与已接收的发送结果、原生初始定位、逐层返回与关联列表。已补时序、异常恢复和状态图。 |
| reading_supplement 设计复审 | 06 通过 | 保留原生三档和桌面分栏，相关笔记保留占位说明，移除模拟加载条，核对中英文末项。 |
| handoff_source_review 独立源码审阅 | 提出四项记录归属与编辑风险 | 处理输入法合成、工具回读、跨日心情和旧日记编号。实际结果待验证。 |
| gesture_ios_arch 原生返回设计 | 02 通过 | gesture_more_inventory 和 gesture_chat_inventory 盘点来源与覆盖关系，采用局部左缘手势、系统返回及原页面操作。 |
| gesture_native_read 实现审查 | 02 已调整 | 识别横拖时取消同次按压，原生组件按平台读取，侧聊下拉交给当前子层。gesture_ios_cases 和 gesture_android_cases 补充用例源码，待执行。 |
| about_links_review 仓库导航 | 08 通过 | 共用有序清单，选定仓库直接打开。原生端独立处理失败与重试。about_repo_tests 补充网页、原生组件和 iOS 交接用例。 |
| about_position_review 项目定位 | 08 通过 | 采用同一份双语正文，按应用语言完整显示三段，以规划表述多智能体协作。保留页首摘要与后续内容。 |
| timeline_design_review 开发时间线 | 08 通过 | about_scroll_structure 调查实际设置窗口和内容列。仅约束网页时间线列表高度，保留滚动传递、可见焦点、后续链接和原生单层滚动。timeline_regression_source 负责双端用例。 |
| about_credit_review 署名评审 | 08 通过 | 共享单份姓名与角色，移除成员简介，保留现有项目内容、导航、诊断与外链。 |
| ios_title_review 原生首页设计 | 02、07 通过 | ios_deck_entry 追踪外壳、页面与诊断入口。采用单一标题和可换行操作组。创建中保留短标签及固定图标位置，读屏提供完整状态。iOS 沿用宿主的键盘避让。 |

补充调查由 feedback_review、semantic_review、public_review 分别检查用户标出的页面、语义配色和公开访问。compact_layout 接管 02、03、06 的跨尺寸增量，chat_feedback 负责 01、03、09、12 的复制和消息呈现，version_and_entry 接管 07 和现行入口用例。总负责人维护写作、Web 会话夹具、公开反馈及共享文档。

handoff_controls 与 handoff_scope 补充调查入口和跨页面操作。finish_chat 负责首页首发和历史删除，finish_deck 负责编辑和关联对话，finish_native_reading 负责原生登录与回顾。总负责人接收阅读文件后统一占位说明，处理写作、外链、共享文案、目录文档和本地集成。上述增量按原任务等级与依赖执行，状态为等待依赖，代码与用例已编写，验证由用户接管。

## 差异追踪

| 问题编号 | 模块 | 页面或组件 | 规范页码 | 当前表现 | 预期表现 | 根本原因 | 影响范围 | 优先级 | 负责人 | 验收方式 | 基线状态 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| V01 | 01 | tokens.css、inkColors | 4、16 | 弱文字、链接和按钮使用同一类前景，手动暗色受系统覆盖 | 按前景职责配色，手动外观稳定 | 对比度取样风险、媒体选择器覆盖 | 全部使用方 | P1 | 总负责人 | 矩阵 01 | 确认不符合 |
| V02 | 02 | StoryWorkspaceRouter | 6、10 | 离开设置丢失来源和已选卡片 | 同账户返回稳定页面和业务定位 | 固定跳转与参数丢失 | 设置、工作台、写作 | P1 | ui02_07_08 | 矩阵 02 | 确认不符合 |
| V03 | 03 | AIInputDock | 8、11 | 分栏后工具和发送行拥挤 | 按容器宽度排列并保留输入纸面 | 仅按窗口断点处理 | 主聊、侧聊、写作 | P1 | ui03_09_12 | 矩阵 03 | 确认不符合 |
| V04 | 03 | ActivitySidebar | 6、11 | 标题、筛选、活动正文挤占窄列 | 可用宽度不足时改覆盖，正文独立滚动 | 列宽和滚动边界未分离 | 主聊、活动、定时 | P1 | ui03_09_12 | 矩阵 03 | 确认不符合 |
| V05 | 03 | ChatViewContent 历史与 Dream | 9、11 | 短屏检索与列表层级不清，删除依赖悬停 | 同列对齐、可切换页签，保留触摸及键盘删除 | 分栏布局、隐藏操作 | 对话首页与分页 | P1 | ui03_09_12 | 矩阵 03 | 确认不符合 |
| V06 | 04 | writing-page-header | 6、12 | 两侧文字不等长时标题偏移 | 等宽两侧、长名称保留朗读、返回与心情可达 | 页头按内容分配宽度 | 窄屏写作 | P1 | 总负责人 | 矩阵 04 | 确认不符合 |
| V07 | 04 | CommentGroupCard | 5、8 | 正文固定深色，图标缺少名称 | 主题正文、声部点缀和明确反馈 | 局部颜色和图标交互 | 评论、关联回复 | P1 | 总负责人 | 矩阵 04 | 确认不符合 |
| V08 | 05 | TimelineCard、CalendarPopup | 9、10、15 | 图片仅点击可达，旧回执可能覆盖新选择 | 键盘查看，弹层和账户分别判断 | 缺少交互语义和请求归属 | 时间线、写作、日历 | P1 | ui05_06_13 | 矩阵 05 | 确认不符合 |
| V09 | 06 | ReflectionBlogPage | 6、13 | 页头厚重，章节小点承担点击 | 简化页头，标记和命中区分开 | 视觉尺寸直接用作控件尺寸 | 报告与时间线 | P1 | ui05_06_13 | 矩阵 06 | 确认不符合 |
| V10 | 07 | DeckLaunchPanel | 3、7、9 | 同名标签与标题重复，预览朗读指向编辑 | 单一标题、用途与准确预览入口 | 身份与操作命名重复 | 宽窄首页、原生列表 | P1 | ui02_07_08 | 矩阵 07 | 确认不符合 |
| V11 | 07 | DeckEditorModal | 6、8、10 | 窄屏提交状态不清，Esc 可能关闭外层 | 身份和操作分行，先关闭版本预览并恢复焦点 | 状态表达和键盘监听跨层 | 设置、草稿和版本 | P1 | ui02_07_08 | 矩阵 07 | 确认不符合 |
| V12 | 08 | StoryWorkspaceSidebar 的更多弹窗 | 6、10、14 | 短屏卡片和账户使用空间不足 | 固定关闭区，五项用途和账户连续滚动 | 滚动层和收缩规则冲突 | 窄屏导航 | P1 | ui02_07_08 | 矩阵 08 | 确认不符合 |
| V13 | 08 | 常规、工作台和资源详情 | 9、14 | 偏好失败无反馈，页签和详情返回焦点丢失 | 按序写入与重试，恢复原入口 | 异步写入与详情卸载 | 设置、主题和资源 | P1 | ui02_07_08 | 矩阵 08 | 确认不符合 |
| V14 | 09 | FileSidebar | 7、9、15 | 目录重开、读取失败与空列表混在一起 | 保留当前快照，撤权隐藏，删除成功移除对应子树 | 按需挂载和过期读请求 | 工作区、附件 | P1 | ui03_09_12 | 矩阵 09 | 确认不符合 |
| V15 | 10 | AuthEntry、App | 6、8、10 | 短屏表单易裁切，标记失败重试可能重复导入 | 可滚动表单，同一弹窗内导入与状态确认分开 | 固定布局和连续写入 | 登录、存储清理 | P1 | 总负责人 | 矩阵 10 | 确认不符合 |
| V16 | 11 | StoryWorkspaceDreamPage | 4、8 | 错误边框引用失效，焦点不清 | 采用现有错误色与焦点边界 | 变量未定义 | 工作台执行及重入 | P2 | 总负责人 | 矩阵 11 | 确认不符合 |
| V17 | 12 | ExternalLinksSettings | 5、9、15 | 长地址溢出、其他链接状态受刷新影响 | 允许换行，同账户按条核对 | 单行约束和共享清理 | 分享和来源 | P1 | ui03_09_12 | 矩阵 12 | 确认不符合 |
| V18 | 13 | ScheduledTaskDetailSidebar、CalendarPopup | 8、9、15 | 缺失模型被替换，详情可能串用旧数据 | 显式重选，按任务与规则时区显示 | 默认回退和异步归属 | 定时和活动 | P1 | ui05_06_13 | 矩阵 13 | 确认不符合 |
| V19 | 14 | 角色时钟及屏保 | 16、专项 | 示例点脸交互与整屏关闭路径不同 | 保留应用整屏关闭及专项目标 | 原型和宿主职责不同 | 启动、锁屏、诊断 | P2 | 总负责人 | 矩阵 14 | 存在规范冲突 |
| V20 | 04 | 写作纸面 | 12 | 示意图横线与现行纯色纸面不同 | 按现行写作专项保留纯色 | 出版时点不同 | 两种宽度写作 | P2 | 总负责人 | 矩阵 04 | 存在规范冲突 |
| V21 | 08 | 更多五个同层入口 | 14 | 已有五项用途和当前外观说明 | 保留卡片和同层操作 | 既有信息架构 | 更多 | P2 | ui02_07_08 | 矩阵 08 | 已符合 |
| V22 | 01 | 屏幕实色与操作尺寸 | 16 | 现有出版测量早于本次变更 | 按真实渲染合成颜色并逐控件测量 | 缺少当前运行证据 | 全应用 | P1 | 总负责人 | 矩阵 01 | 需要进一步测量 |
| V23 | 11 | 原生 Dream 工作台 | 17–19 | 原生宿主未提供该工作台入口 | 维持现有平台范围 | 宿主能力边界 | 原生 | P2 | 总负责人 | 矩阵 11 | 当前平台不适用 |
| V24 | 02 | StoryWorkspaceLayout | 6、14 | 折叠宽度可能压缩底栏 | 桌面沿折叠偏好，窄屏全宽 | 折叠规则超出适用范围 | 四项底栏 | P1 | compact_layout | 矩阵 02 | 确认不符合 |
| V25 | 03 | ActivitySidebar | 6、10、11 | 全屏活动末项可能被底栏挡住 | 活动独占前景，关闭恢复底栏 | 停用区域仍绘制 | 活动、搜索、定时 | P1 | compact_layout | 矩阵 03、13 | 确认不符合 |
| V26 | 02、04、08 | 写作返回更多 | 10、12、14 | 从设置返回重放打开请求，横屏按钮可见却被宽度条件拦截 | 每次请求打开一次，重挂后直接可编辑 | 请求消费未区分挂载与点击，移动判断不一致 | 更多、写作、设置 | P1 | compact_layout、总负责人 | 矩阵 02、04、08 | 确认不符合 |
| V27 | 04 | App、useSessionLifecycle | 8、9、12、15 | 保存失败后继续新建，旧回执可能重设当前记录 | 正文或组件保存失败留在原页，重试后仅切换原稿 | 写入完成时未区分账户、日记和内容 | 自动及手动保存、新建、关联对话、分享 | P1 | 总负责人 | 矩阵 04、05、12 | 确认不符合 |
| V28 | 04 | 写作保存及语音登录提示 | 4、8、16 | 文案和前景随页面分别定义 | 主题反馈，成功及失败按状态朗读 | 独立创建提示元素 | 桌面工具栏 | P2 | 总负责人 | 矩阵 01、04 | 确认不符合 |
| V29 | 06 | 回顾详情 | 6、13 | 短屏低档时说明和条目各占半高 | 固定手柄和关闭，正文连续滚动 | 按桌面分栏限制手机高度 | 报告、关联笔记 | P1 | compact_layout | 矩阵 06 | 确认不符合 |
| V30 | 07 | DeckPluginVersionPicker | 8、10、16 | 选择与记录共用按键，写后重读时可重入 | 仅最上层响应，冲突保留可用项，完成重读再解锁 | 只按单次接口状态禁用 | 运行版本、内容版本、草稿 | P1 | version_and_entry | 矩阵 07 | 确认不符合 |
| V31 | 12 | 公开阅读不可用页 | 4、9、15、16 | 失败页未初始化本机外观，旧地址缺少同层反馈 | 失效与暂时失败分开，沿匿名访问权限 | 错误分支未走阅读页主题 | 笔记与聊天外链、旧地址 | P1 | 总负责人 | 矩阵 01、12 | 确认不符合 |
| V32 | 03、12 | 主聊、工具、图表、插件摘要、公开消息 | 8、9、15、16 | 拒绝写入时缺少可读反馈，语言首屏可能不一致 | 显式操作、原位重试、最新结果与当前语言 | 各入口自行处理剪贴板状态和初次渲染 | Web、原生和嵌入文档 | P1 | chat_feedback | 矩阵 03、12 | 确认不符合 |
| V33 | 01、03、09 | 终端、附件、图片导出 | 4、7、16 | 固定深底跟随外层文字，长文件信息可能撑宽 | 深底使用独立前景，附件按主题约束在消息宽度内 | 前景和所在纸面不匹配 | 聊天、导出与原生工具 | P1 | chat_feedback | 矩阵 01、03、09 | 确认不符合 |
| V34 | 03 | 首页输入与 Dream 发起 | 8、11、15 | 建立失败后可能丢失首条输入或预览，已接收的任务打开失败时缺少返回路径 | 拒绝保留输入与附件，已接收的任务提供原入口 | 提交与接收共用清理时机，预览按数组变化释放 | 主页、附件、首发和排队 | P1 | finish_chat | 矩阵 03、09 | 确认不符合 |
| V35 | 03 | 活动和历史删除 | 9、11、15 | 旧删除结果可清空后来打开的对话 | 更新原账户目标行，保留当前消息与输入 | 删除回执使用发起时的活动记录 | 活动、历史、搜索 | P1 | finish_chat | 矩阵 03 | 确认不符合 |
| V36 | 07 | 编辑和版本层 | 8、10、16 | 背景控件可获得键盘焦点，层级返回不稳定 | 操作限于最上层，退出回原入口 | 外层只声明角色，缺少浏览器模态处理 | 创建、预览、编辑、提交 | P1 | finish_deck | 矩阵 07 | 确认不符合 |
| V37 | 07 | 关联对话和行菜单 | 9、10、15 | 先前分页与删除结果可写入另一列表 | 每次打开独立读取，归属异常时锁定删除并重试 | 按页面复用请求结果、菜单外部判断范围偏大 | 工作管理与对话 | P1 | finish_deck | 矩阵 07、03 | 确认不符合 |
| V38 | 04、12 | 写作定位与查看原内容 | 10、12、15 | 初始化、列表切换或编辑后旧请求仍可替换日记 | 等待初始读取，核对来源、记录与当前编辑，合成中保留输入 | 定位先于初始化，目标读取缺少失效条件 | 分享、写作、关联对话 | P1 | 总负责人 | 矩阵 04、12 | 确认不符合 |
| V39 | 10 | SessionGate | 6、8、15、16 | 原生登录及恢复失败页在短屏放大后操作可能超出视口 | 安全区内可滚至登录、重试与诊断 | 固定居中布局缺少纵向滚动 | 登录、重认证、诊断 | P1 | finish_native_reading | 矩阵 10、14 | 确认不符合 |
| V40 | 06 | 回顾详情 | 9、13、16 | 特质依据重复，相关笔记固定英文和灰条，原生最低档正文空间不足 | 保留一次依据、本地化说明与置信度，短屏可读至末行 | 重复绑定、静态加载外观和固定比例未考虑控件高度 | 网页与原生报告 | P2 | finish_native_reading、总负责人 | 矩阵 06 | 确认不符合 |
| V41 | 04 | 心情、初始化与工具更新 | 12、15 | 跨日结果可写入新选择的日记，嵌套旧编号影响保存目标，工具回读可覆盖新输入 | 写入当前有效记录，同篇继续编辑时保留原稿 | 回执缺少账户、原稿与最新选择校验 | 日历、编辑器、心情、工具结果 | P1 | 总负责人 | 矩阵 04、03 | 确认不符合 |
| V47 | 02 | 原生页面与侧聊窗口 | 用户反馈，第 6、10、15、16 页 | iOS 缺少统一手势，Android 监听分散 | 前台页面每次只返回一层，保留输入和在途任务 | 多个页面同时保留，弹窗单独接收系统返回 | 03 至 10、13、14 | P1 | 总负责人 | 矩阵 V47 | 确认不符合 |
| V46 | 08 | 关于页 Links | 用户指定四个地址，第 8、9、16 页 | 单个通用入口指向旧仓库 | 按给定顺序展示四个具名链接，长名称完整换行 | 共享内容仅保存一个地址，原生失败状态归整个页面 | 网页、原生关于页和外部浏览器 | P2 | 总负责人 | 矩阵 08，补充 V46 | 确认不符合 |
| V45 | 08 | About the Project | 用户指定项目定位 | 原介绍仅说明写作角色评论 | 说明思维模式、卡片结构与工具组合，并明确工作台和多智能体规划 | 原静态文案与固定两段展示 | 设置关于页 | P2 | 总负责人 | 矩阵 08，补充 V45 | 确认不符合 |
| V44 | 08 | 关于页开发时间线 | 用户指定内容及窗口约束，第 6、9、16 页 | 仅有原四条版本记录，长列表会持续增加正文高度 | 在现有窗口内阅读已完成分支及早期记录，保留原版本 | 固定四项数据与无高度约束的列表 | 设置关于页、原生关于页 | P2 | 总负责人 | 矩阵 08，补充 V44 | 确认不符合 |
| V43 | 08 | 关于页署名 | 用户指定署名 | 原列表含三位成员，glide-the 角色为 Contributor | 仅显示 glide-the 和 Creator & Developer | 共用静态成员列表 | 网页和原生设置 | P2 | 总负责人 | 矩阵 08，补充 V43 | 确认不符合 |
| V42 | 02、07 | Business、DeckLaunchScreen.native | 3、5–9、16 | iOS 首页连续出现品牌、栏目名和大标题，说明靠近诊断入口，搜索下移 | 一个本地化页头，右侧刷新与创建，设置邻近已安装 | 外壳与栏目重复承担标题，首页沿用预览封面留白 | 主栏目、卡片结构、预览、工作管理、对话与侧聊 | P1 | 总负责人 | 矩阵 02、07，补充 V42 | 确认不符合 |

## 测试影响矩阵

本表为首轮影响分析。每次执行和复测前须按提交差异增补直接文件、间接引用、读写与返回路径、跨账户场景、前置恢复逻辑和平台条件。逐页覆盖浅色、深色和系统跟随，桌面宽列和窄分栏、320 和 390 宽度、短屏、横屏、长文本、空数据、加载、禁用、慢请求、失败与显式恢复。独立确认触摸、键盘、焦点、系统文字缩放、屏幕阅读器和减少动态效果。关闭再打开后核对真正保存的值。

| 编号 | 修改项 | 直接影响 | 间接影响 | 涉及业务流程 | 平台 | 测试类型 | 测试用例或专项 | 预期结果 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 01 | 纸面、正文、操作、状态与焦点 | 全局 CSS、inkColors、图形色和输入控件 | 导出、图表、启动、锁屏与阅读 | 亮暗各切三模式 → 刷新 → 重开 → 操作禁用与恢复 | Web、原生 | 颜色合同、实色、读屏 | ui-guidelines-v31、auth-entry-recovery、native-appearance | 显式模式稳定，系统模式实时切换，实际合成色可辨 |
| 02 | 应用框架与来源 | StoryWorkspaceRouter、ScreenFrame | 所有站内入口与深链 | 业务页 → 设置子页 → 返回 → 退出、换号 → 直达 | Web、原生 | 路由、键盘、旋转 | calendar-right-panel-tabs、more-navigation、story-workspace-default-entry | 保留当前账户的稳定定位，操作参数不重放，直达沿默认 |
| 03 | 聊天面板 | 输入、历史、活动、插件回执 | 写作、Dream、侧会话、任务卡与恢复 | 新建或打开 → 草稿及附件 → 增量、工具确认 → 停止或完成 → 断网、后台、进程重开 → 检查历史后续发 | Web、iOS、原生组件 | 组件、端到端、进程恢复 | chat-tools、chat-first-deck-defaults、plugin-receipt-badge、ActivitySidebar.browser、iOS 恢复专项 | 同一对话，无重复或丢失，收尾可辨，草稿保留，权限不扩大 |
| 04 | 写作与评论 | 页头、纸面、心情、评论和回复 | 日历、关联对话、引用与分享 | 更多 → 选日 → 编辑长文 → 心情与工具 → 保存失败再试 → 关联对话 → 返回重开 | Web、内嵌写作、iOS | 编辑器、键盘、保存 | writing-mobile-layout、writing-document、ui-guidelines-v31 | 光标、正文、心情和阅读位置正确，输入法组合不提交，反馈只发一次 |
| 05 | 时间线与日历 | 历史图片、清单、日记和删除 | 编辑器、报告、Notion、任务 | 切日筛选 → 查看长图或报告 → 返回 → 日记重读或确认删除 → 关闭后核对编辑器 | Web、原生 | 键盘、并发、鉴权 | native-timeline、calendar-right-panel-tabs、calendar-auth-context | 空态与失败可辨，旧请求不回填，跨账户隔离，同记录删除后解除关联 |
| 06 | 回顾 | 统计、历史阅读、详情手柄与章节 | 时间线、分析任务与保存 | 统计 → 阅读返回 → 选范围 → 生成、停止与恢复 → 保存失败再试 → 历史重开及重分析 | Web、原生 | 操作、拖动、恢复 | reflections-analysis-content、native-reflections、ReflectionHistory | 三档可达，完成章节保留，重试保存沿同一结果 |
| 07 | 卡片结构 | 启动列表、筛选、预览、编辑与版本 | 设置、对话草稿、Dream、插件 | 查找 → 预览返回 → 试用 → 维护 → 差异取消 → 确认或冲突 → 重入核对 | Web、原生 | 焦点、响应式、版本合同 | deck-presentation、chat-first-deck-defaults、deck-workflow-settings、native-deck-management | 单一标题，位置和焦点恢复，系统项只读，原会话不自动升级 |
| 08 | 更多与设置 | 五项、偏好、资源、插件、模型、记忆、订阅、关于 | 用户菜单、连接器与页面主题 | 更多 → 本机切换 → 常规连改 → 保存失败重试 → 资源详情返回 → 原页重开 | Web、原生 | 写入顺序、返回与焦点 | more-navigation、settings-language-persistence、native-appearance、claude-mcp-resources、notion-settings-save-recovery | 本机与账户状态明确，按用户顺序保存，失败不冒充成功，返回原项 |
| 09 | 文件树 | 目录读取、下载、上传与删除 | 聊天附件、工作区预览与复用 | 打开目录 → 上传 → 预览与下载 → 引用 → 删除 → 刷新失败 → 重试及切换会话 | Web、原生消费者 | 读取、权限、并发 | workspace-file-sidebar、native-workspace-files、WorkspaceUriPreview | 长名可读，旧树不覆盖新树，撤权清空，已删子树保持移除 |
| 10 | 账户与启动 | 表单、导入、清空提示 | 重启、会话恢复和本机存储 | 登录或取消 → 导入或跳过 → 标记失败再试 → 退出换号 → 重开或重新认证 | Web、iOS | 表单、失败注入、跨会话 | auth-entry-recovery、settings-language-persistence、native-session-gate | 短屏可完成，旧回执不清新值，同一弹窗内仅重试完成标记 |
| 11 | Dream 工作台 | 历史、项目、分集、角色、场景、剧本、执行与审核 | 对话、卡片结构和产物权限 | 搜索或失败重读 → 打开执行 → 审核 → 离开设置返回 → 重入 | Web | 入口、权限、只读恢复 | ui-guidelines-v31、story-workspace-default-entry、工作台业务专项 | 失效定位可降级，焦点明确，保留对话及运行归属 |
| 12 | 外部分享 | 链接弹窗、列表行、来源及公开阅读 | 日记、对话、权限和撤销 | 预览复制 → 外链打开 → 核对来源 → 撤销结果未知 → 筛选及单条刷新 → 重开 | Web、原生 | 链接、跨行状态、访问控制 | external-links、native-share、chat-image-share | 地址完整，待核对按行保留，授权受限，旧来源不覆盖新稿 |
| 13 | 定时与活动 | 任务编辑、模型、详情与执行历史 | 聊天活动、日历和时区 | 选择日程 → 模型失效重选 → 保存或冲突重读 → 触发 → 详情 → 原对话及返回 | Web、原生 | 并发、时区、读写 | scheduled-task-calendar、ScheduledTaskActivity.browser、native-activity | 任务、版本、时区与回执对应，未知请求不重复发起 |
| 14 | 时钟与诊断 | StartupArtwork、性能图与独立强调色 | 启动、屏保、回前台、锁屏任务卡 | 启动 → 空闲 → 关闭 → 后台、前台 → 打开任务卡 → 阅读诊断 | 原生、iOS | 图形、动态与设备 | ui-guidelines-v31、启动与恢复专项 | 离散跳针与整屏退出保留，减少动态、对时与同会话返回符合专项 |

### 补充影响范围

补充项归入原 14 组业务。以下表格细化直接调用、异常分支和结果核对。首轮代码版本为 `5e7b1484`，第二轮为 `2e614f1c`，第三轮为 `ed1148a9`，原生首页修订为 `f089ab8e`，关于页署名为 `2dc400f3`，开发时间线为 `27f6cc93`，项目介绍为 `e29e7747`，仓库导航为 `35fb897b`。本轮与本记录同一提交，使用 `git log --oneline 97f5a1e1..HEAD` 识别独立分支交付版本。新增的共享文件须与基线索引一起查看。

| 修改项 | 直接影响 | 间接影响 | 涉及业务流程 | 平台 | 测试类型 | 测试用例 | 预期结果 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| V24–V26 | 布局、侧栏、App | 活动、搜索、心情、设置 | 折叠 → 320 窄屏 → 活动末项 → 写作 → 更多 → 设置 → 返回 → 横屏 | 桌面、移动 Web | 键盘、尺寸、路由 | more-navigation、ActivitySidebar.browser、writing-mobile-layout | 底栏完整，弹层不穿透，原文可编辑，横屏入口打开一次 |
| V27、V28 | 写作持久化、语音、Toast | 自动保存、日历选日、内嵌文档、关联聊天、外链 | 编辑 → 手动保存与新建 → 失败、重试、继续编辑、切日或换号 → 重开核对 | Web、内嵌写作 | 请求时序、反馈、数据归属 | writing-mobile-layout、writing-document、ToolConfirmationRecovery | 原稿失败保留，组件笔记同样保护，旧回执不改新日记，未登录按原权限提示 |
| V29 | AnalysisView | 报告、关联笔记、播放 | 打开长描述 → 三档拖动 → 放大至双倍 → 读至末项 → 换结果 → 关闭 | Web | 滚动、焦点、拖动 | reflections-analysis-content | 窄屏内容连续，宽屏各栏独立，返回原位 |
| V30 | 版本面板、运行版本选择和编辑器 | 内容版本预览、列表、设置、对话 | 预览 → 取消 → 运行版本 → 冲突重读或成功 → 关闭返回 → 下次运行 | Web | 按键、并发、写入与重读 | chat-first-deck-defaults、DeckManagerSharingPolicy | 版本层互斥，系统只读，写入成功后刷新失败单独提示，旧对话版本保持 |
| V31 | ShareUnavailable、规范及旧地址 | 公开阅读、外观、匿名访问 | 打开缺失、已撤销及合法旧地址 → 暂时失败 → 重开 | Web | 服务端读取、匿名授权、主题 | note-share-boundaries | 错误页无快照内容和凭证，合法地址按原跳转，恢复后只读 |
| V32 | useCopyState、useCopy、CopyFeedback | 主聊、侧聊、工具、Mermaid、插件、分享 | 中文首屏 → 复制 → 权限拒绝 → 重试 → 切换图表及语言 | Web、原生、嵌入文档 | 异步、无障碍、平台边界 | chat-share-layout、plugin-receipt-badge、mermaid-document、native-messages、native-tool-results | 最后一次操作决定提示，明确失败，原内容与权限不变 |
| V33 | tokens、inkColors、FileMessagePart、ThreadImageCard | 消息、终端与图片导出 | 上传长名 → 下载 → 工具成功和失败 → 外观切换 → 导出 | Web、原生组件 | 实色、溢出、图像 | chat-share-layout、chat-image-share、native-tool-results | 文件可读、可操作，终端状态与所在背景匹配 |
| Web 登录夹具 | webSession、calendarHarness | 对话、卡片结构、工作台、Notion 和 MCP | 表单登录或恢复 → 业务写入 → 回调 → 重新进入 | Next Web | 隔离 HTTP 合同 | story-workspace-default-entry、chat-first-deck-defaults、chat-dream-agent-refactor、notion-settings-save-recovery、claude-mcp-resources | 校验同源 Bearer 和当前用户，保留各入口的操作、请求体与结果断言 |
| V34、V35 | ChatView、AIInputDock、useComposerDraft | 主对话、侧对话、任务会话、原生输入与恢复 | 附件首发 → 明确拒绝 → 修正重试 → 队列交接或已接收任务打开 → 删除旧记录时切换 → 续发 | Web、原生边界 | 交互、并发、网络 | composer-draft、chat-tools、chat-dream-agent-refactor、ChatDreamDeckMode、ActivitySidebar.browser | 保留未接收的输入，已接收的任务不重复发起，删除只影响目标 |
| V36、V37 | DeckManagerDialog、DeckManager、DeckManagerPanels、DeckEditorModal | 设置工作管理、预览、版本、历史对话 | 创建或编辑 → 版本层 → 逐层 Esc → 打开关联对话 → 延迟分页、错卡、重开时删除失败 → 返回原行 | 桌面与窄屏 Web | 键盘、短屏、权限、并发 | DeckManagerSharingPolicy、chat-first-deck-defaults、deck-presentation | 最上层持有焦点，错卡或未读完不可删除卡片结构，保留原确认 |
| V38 | App、useExternalLinks、StoryWorkspaceSettingsPage、ExternalLinksSettings | 外链、原生写作宿主、关联聊天 | 查看原文 → 切换列表或账户 → 再选 → 冷启动 → 快速换篇、选字或返回 → 失败后重开 | Web、内嵌写作、原生设置 | 导航、焦点、请求乱序 | external-links、writing-document、StoryWorkspaceSidebarR2Layout | 仅最近有效请求可跳转，旧结果不覆盖当前输入或夺取焦点 |
| V39 | SessionGate | 应用启动、诊断、任务卡、登录与注销 | 短横屏及大字 → 读取失败 → 重试 → 重新登录、取消或诊断 → 恢复原页 | 原生组件、iOS、Android 适用处 | 安全区、滚动、读屏 | native-session-gate、进程恢复原旅程 | 可滚至所有可用操作，回到原账户，保留原会话校验 |
| V40 | AnalysisView、ReflectionBlogPage、i18n | 历史报告、生成结果、相关笔记 | 选择特质 → 逐档调整 → 放大及旋转 → 阅读末行 → 切换结果 → 返回 | Web、原生 | 布局、拖动、语言、缩放 | native-reflections、reflections-analysis-content | 依据只出现一次，刻度有文字，相关笔记占位清晰，三档正文均可阅读 |
| V41 | useSessionLifecycle、App | 工具事件、日历、偏好与自动保存 | 旧编号日记 → 编辑保存 → 跨日选择心情后换篇 → 工具回读时继续编辑 → 重开核对 | Web、内嵌写作 | 回执时序、持久化、输入法 | writing-mobile-layout、writing-document、ToolConfirmationRecovery | 按已核对记录保存，旧选择不写入当前日记，继续输入的内容保留 |
| V47 | NativeBackView、InkEdgeBack、App、SessionGate | 更多、设置、资源、启动、诊断、屏保 | 更多 → 设置 → 关于 → 诊断 → 短拖及纵滚 → 逐级返回 → 再进资源详情 → 切换栏目与恢复 | iOS、Android | 手势、隐藏页、热切换、读屏、横屏、软键盘 | NotionLinksUITests、native-settings-categories、设备手势 | 一次退出一层，隐藏与卸载后释放监听，原草稿保留 |
| V47 | 对话、活动、文件、定时详情、侧聊与分享预览 | 附件、草图、历史、权限、任务恢复 | 输入草稿 → 活动搜索 → 返回 → 目录与预览 → 侧聊编辑 → 收回手势 → 关闭子层 → 继续发送 | iOS、Android | 纵滚、横滚、选择、下载、下拉、离开前台 | 矩阵 03、09、13，设备手势待验 | 保留文件路径层级、笔画、原会话及任务，不触发同一行按钮或权限确认 |
| V47 | MoreNavigator、时间线、回顾、卡片结构 | 写作、报告、版本与草稿 | 编辑 → 返回重入 → 打开报告再回来源 → 预览卡片 → 改字段 → 保存失败 → 重试 → 逐级关闭 | iOS、Android | 编辑保护、长页、滚动定位和重入 | 矩阵 04 至 07，设备手势待验 | 在途及失败编辑受保护，报告和预览回原列表，重新进入后结果正确 |
| V46 | aboutPresentation、两端 AboutView、AboutView.css | 设置导航、原生系统浏览器 | 设置 → 关于 → 滚过时间线 → 逐个访问仓库 → 原生打开失败 → 另一行打开 → 原行重试 → 返回 | Web、原生、iOS | 地址、顺序、键盘、换行、触摸、外链 | native-settings-categories、NotionLinksUITests | 四行对应指定地址，网页新标签页访问，原生系统交接与错误相互独立，原窗口尺寸保留 |
| V45 | aboutPresentation、两端 AboutView、AboutView.css | 设置语言、主题、署名与时间线 | 设置语言 → 阅读关于页三段 → 滚动至署名和时间线 → 返回 | Web、原生 | 本地化、阅读、主题与滚动 | native-settings-categories | 个人思维模式、现有工具与规划完整。正文颜色随主题，后续区域按原顺序可达 |
| V44 | aboutPresentation、AboutView、AboutView.css | 设置内容列、原生诊断和链接 | 打开关于 → 定位开发时间线 → 触摸、滚轮或键盘浏览至末条并返回 → 仓库链接 → 返回设置 | Web、原生 | 布局、中英文、主题、键盘、滚动 | native-settings-categories、verify_story_workspace_settings.py | 文字换行，列表首尾可达，窗口尺寸稳定。原生整页滚动可达仓库链接 |
| V43 | aboutPresentation、AboutView 网页及原生页 | 设置、原生诊断与链接返回 | 设置 → 关于 → 阅读署名 → 原生诊断返回 → 打开项目链接或失败后重试 | Web、原生 | 文案、滚动、导航、外链 | native-settings-categories、native-session-gate | 署名唯一，姓名角色完整，项目介绍、时间线、链接和返回可用 |
| V42 | src/App.tsx、DeckLaunchScreen.native、Icons.native、i18n | 原生外壳与底栏、预览、工作管理、编辑器、对话与侧聊 | 栏目切换 → 搜索筛选 → 预览返回 → 刷新失败重试 → 创建被拒绝后重试 → 编辑关闭 → 设置查找草稿 → 返回 | RN Web 组件、iOS、受支持的 Android 界面 | 中英文、主题、触摸、大字、横屏、键盘、读屏、失败恢复 | deck-presentation、native-deck-management、DeckScrollUITests/testLauncherHeaderAndTabsReadOnly | 页头无重复，操作不遮挡。预览返回保留条件与位置。读取失败保留列表，拒绝后重试只生成一条草稿。对话、侧聊关闭和底栏保持可用 |

### 执行与证据边界

V42 基线为本轮会话中用户标红的 iOS 18.6 模拟器截图（状态栏 07:38）。独立评审覆盖[首页骨架](../prd/kastention/kastention.md)及[正常、异常和状态图](../design/multi-platform/ui-guidelines-interaction.md#原生首页的标题与操作)。由总负责人修改应用外壳与首页，ios_title_cases 编写管理和重试用例，ios_title_xctest 编写整页只读用例，均待用户执行。组件夹具覆盖中英文、窄屏、操作反馈与标题换行。iOS 用例使用 `INK_IOS_UI_TARGET_BUNDLE_ID` 指定已安装的登录应用，起始条件为默认字号、底栏可见、首页位于顶部、键盘关闭。实际键盘、系统大字、诊断入口拖动和原生读屏另行验收。

以下为待运行入口。工作目录为本分支 `frontend`。先确认当前分支、本机 Chrome、独立报告路径以及 `E2E_WEB_BASE` 指向的本轮 Next 前端。项目配置的默认输出目录可能有历史证据，需按轮次区分。集成前分别补单元、组件、端到端、文档清单与图示、相关后端合同和设备范围。独立组件的 RN Web 边界只提供技术证据。

```sh
pnpm exec tsc --noEmit
pnpm native:typecheck
pnpm native:check-ui
pnpm exec playwright test --config=e2e/web-rnw-regression.config.ts
pnpm exec playwright test --config=e2e/external-share.config.ts
pnpm exec playwright test --workers=1 app/_dream/components/__tests__/DeckManagerSharingPolicy.test.ts app/_dream/components/chat/__tests__/ChatDreamDeckMode.test.ts app/_dream/components/story-workspace/layout/__tests__/StoryWorkspaceSidebarR2Layout.test.ts
pnpm exec playwright test --workers=1 e2e/calendar-auth-context.spec.ts e2e/deck-workflow-settings.spec.ts
pnpm exec playwright test --workers=1 e2e/story-workspace-default-entry.spec.ts e2e/chat-first-deck-defaults.spec.ts e2e/chat-dream-agent-refactor.spec.ts e2e/claude-mcp-resources.spec.ts e2e/notion-settings-save-recovery.spec.ts
pnpm exec playwright test --workers=1 e2e/writing-mobile-layout.spec.ts e2e/settings-language-persistence.spec.ts e2e/calendar-right-panel-tabs.spec.ts e2e/scheduled-task-calendar.spec.ts
```

新增和变更的用例入口在 [e2e 清单](../../frontend/e2e/.folder.md) 与 [聊天组件清单](../../frontend/app/_dream/components/chat/__tests__/.folder.md)。上述命令为已有入口示例，实际执行范围以逐行矩阵和反向引用为准。改动前截图应来自同一设备、字体、语言和数据的 97f5a1e1 隔离副本。改动后截图应来自本分支最终提交。第 16 页按前景和各层背景的实际透明度与合成色计算，分别采集弱文字、链接、主操作和正文，记录字号、字重、交互状态及目标尺寸。另列图标名称、缩放、键盘与焦点、触摸、原生读屏。

隔离技术场景限于可删除并核实身份的隔离库或拦截公开协议的夹具。真实业务使用用户指定账户和既有对象，从正常入口经过 Dream、Admin、Gateway、PostgreSQL 核对持久化和账本。真实模型需指定模型和调用上限。验收记录避免包含正文、凭证和私人链接。原生组件、模拟器、真机和真实业务分别记录。

### 修正与复测记录

| 发现来源 | 修正 | 待核对结果 |
| --- | --- | --- |
| 用户指出八处布局 | 调整输入、活动、历史、启动与编辑、更多、写作和阅读层级 | 宽窄对照、系统字体、键盘和回到原位置 |
| 独立源码审阅 | 账户归属、导入回执、日记删除与旧请求、目录删除与刷新、分享来源、版本预览及路由定位 | 迟到请求、冲突、关闭和切换账户后核对数据、焦点和幂等 |
| 主题用例编写 | 系统深色选择器仅匹配无显式外观的页面，源码合同保留色值和图形断言 | 三种模式与两种系统外观交叉，刷新和前后台复核 |
| 测试夹具源码审阅 | 日历与语言设置采用 Web OAuth 交接和当前 profile，隔离退出与在途请求 | 保留原登录、保存、删除与重入断言，核对无真实业务写入 |
| 补充源码审阅 | 移动横屏请求、同一日记保存后新建、公开首屏语言、内容与运行版本互斥 | 检查 V24–V33 和 Web 登录夹具的完整旅程，复核网络失败与原位重试 |
| 焦点与异步操作审阅 | 首发、历史删除、卡片结构、日记打开与心情、登录恢复、报告阅读 | 对照 V34–V41 的延迟回执、权限、失败保留、大字和完整返回路径逐项验收 |
| 原生手势 V47 | 复用页面返回，隔离隐藏页面与侧聊子层，保护未保存内容 | iOS 需重新构建原生包。组件事件、模拟器手势、真机与真实业务均待用户验证 |
| 用户指定四个仓库 V46 | 替换旧链接，更新长列表中的目标定位与外链失败恢复 | 逐个核对名称、地址、导航顺序与系统交接，等待用户验证 |
| 用户指定项目定位 V45 | 取自 Notion《ink-and-memory 项目进度》“项目定位”，按现行命名整理中英文介绍，保留产品内容 | 核对两端三段文案、规划语义、窄屏换行与原页面滚动，等待用户验证 |
| 用户指定项目进度区块 V44 | 取自 Notion《ink-and-memory 项目进度》“已完成分支”至“代办清单”前，整理为 22 项分支记录、23 项早期记录和原有 4 个版本 | 对照中英文顺序、来源范围、原窗口尺寸及连续滚动。用例已编写，等待用户验证 |
| 用户指定关于页署名 V43 | 两端统一为 glide-the 与 Creator & Developer | 设置进入后仅显示一份署名，原生诊断和仓库链接可用。待用户验证 |
| 用户提供原生首页截图 V42 | 移除两层重复标题，缩短说明，归组操作，搜索与标题左边线对齐 | 对照原图核对页头至搜索的高度、操作尺寸和换行，再检查预览、编辑、失败重试和底部栏目 |

本轮 UI 测试命令、退出码、运行输出、失败证据、缺陷复测与最终集成结果均未产生。每轮回执需记录分支提交、环境、命令、退出码、关键输出、证据路径、责任人和复测结果。失败时保留原断言及原图，区分本次缺陷、原有缺陷、规范冲突、脚本问题、环境依赖和不可执行范围。

## 验收统计

按可明确列出的最小清单计数。页面按 19 条静态和 3 条参数路由统计，另需覆盖上列独立页面、嵌入文档、浮层和设备入口。共享检查按 8 组重点组件，业务旅程和跨模块按 14 组矩阵。自动化按本次修改或新增的 40 份 spec/test 文件计数，实际用例数待收集。V42 的 DeckScrollUITests.swift 和 V46、V47 的 NotionLinksUITests.swift 归入原生平台验证。原生分组件、iOS 模拟器、真机、Android 支持边界四组。可访问性按四类配色和五类操作能力计数。未执行的项目归入未验证列。

| 验收项目 | 总数 | 已通过 | 未通过 | 未验证 | 证据位置 |
| --- | ---: | ---: | ---: | ---: | --- |
| 页面布局检查 | 22 | 0 | 0 | 22 | 入口清单，待截图和测量 |
| 共享组件检查 | 8 | 0 | 0 | 8 | 反向引用索引，待逐项回归 |
| 设计规范符合性 | 16 | 0 | 0 | 16 | G01–G16，待运行证据 |
| 完整业务流程 | 14 | 0 | 0 | 14 | 影响矩阵，待业务回执 |
| 自动化测试 | 40 | 0 | 0 | 40 | 用例源码，待运行报告 |
| 跨模块回归 | 14 | 0 | 0 | 14 | 影响矩阵，待集成版本 |
| 原生平台验证 | 4 | 0 | 0 | 4 | 待各平台独立回执 |
| 可访问性检查 | 9 | 0 | 0 | 9 | 第 16 页，待测量与读屏 |

当前无法判定渲染、业务回归、无障碍、真机、真实模型或发布结果。用户接手验证后按问题编号登记后续修复及复测，最终集成需在同一提交重新覆盖受影响业务。
