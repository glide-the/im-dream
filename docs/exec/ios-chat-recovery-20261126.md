<!-- [Sync] 2026-12-18: 登记普通应用恢复、测试包安装隔离和复验范围。 -->
<!-- [Sync] 2026-12-18: 新增中断后原对话继续发送复验，保留 11 月的历史观察。 -->
<!-- [Sync] 2026-11-27: 记录普通安装包重开后配置读取超时的定位、修复和模拟器回归。 -->
<!-- [Input] 原生 Chat 第一阶段恢复设计、当前工作区代码和模拟器回执。 -->
<!-- [Output] 分支改动、执行命令、场景结果与设备边界。 -->
<!-- [Pos] 交付记录。产品规则和技术合同由对应设计稿维护。 -->
<!-- [Sync] 2026-11-27: 补充当前分支的锁屏任务卡、点卡回到原对话和模拟器截图回执。 -->

# iOS Chat 前后台与进程重开验证

## 模拟器安装隔离

2026-12-18，旧测试副本沿用普通应用标识，覆盖安装后在聊天页展示了固定回复。已在原模拟器覆盖安装普通包，保留原容器，经登录页进入聊天首页。普通包检查范围为登录、模型选择器、编辑器和历史列表，未提交消息。

[测试打包脚本](../../frontend/e2e/ios/prepare-chat-recovery-fixture.py)为副本分配 `com.inkmemory.mobile.uitests` 和独立扩展标识，图标名称为 Kastention QA，不注册普通应用的 OAuth 回调。[隔离执行入口](../../backend/tests/ios_chat_recovery_fixture.py)按输入分段输出大写文本。界面测试分别核对正文、任务状态和保存回执。旧版同标识副本与安装脚本已停用。

本次证据在下方复验基准目录的 `clean/`。iPhone 16 Pro、iOS 18.6 临时设备同时安装普通包与测试包。两次 `xcrun simctl install` 均退出 0。普通包脚本和原构建一致，两个应用的容器与扩展标识各自独立，见 `package.log` 和 `isolation.log`。

`xcodebuild build-for-testing`、`xcodebuild test-without-building` 和 `python3 "$R/clean/check.py" clean` 均退出 0。对话界面测试 1 项通过，0 项失败。回主屏后返回仍能看到原回复进度。离开页面再返回后可主动停止。第三轮派发后向已核对的测试进程发送 SIGKILL，重开原对话显示“任务已中断”。发送恢复的草稿后收到完整回复，再次重开保留新回复，未出现重试入口。同一对话共四条输入、四次执行、一次主动停止、零次工具确认提交。结果见 `ui.xcresult`、`run.log` 和 `summary.json`。本次使用隔离数据，未模拟系统回收。共享该副本的锁屏任务卡测试通过编译，未复跑锁屏交互。

## 重开后提示配置读取失败和 Reload models

在原 iPhone 16 Pro 模拟器 `InkDream-Recovery-20261126` 的已登录 Chat 复现。两次 `/auth/session` 均为 200，模型目录也返回 200。两个 `/api/system-config` GET 收到 200 响应头后分别耗时 61.8 和 61.9 秒，以 `NSURLErrorTimedOut` 结束。同一会话直接访问 App 的本机 HTTP 入口可以在约 0.8 秒内读完配置正文。

iOS 原生传输收到首段正文时，若 JS 尚未请求下一段，旧实现会立即暂停 URLSession 任务。短响应的结束标记也可能被挂起。修复后短响应可完整到达缓冲区，积压到 64 KiB 后使用原有流量控制。会话继续由系统 Cookie 和原认证入口管理。

- 普通 Release 包覆盖安装到原模拟器。`xcodebuild test-without-building` 验证已选模型在应用退到后台 65 秒后返回及结束进程重开后均可用，错误提示消失。两次启动的配置读取为 1.31–1.44 秒。原图与测试包分别在本机 `frontend/output/ios-chat-reopen-20261127/` 和 `frontend/ios/build/reopen-20261127/`。
- 从已有历史打开报告问题的那段对话，再次执行后台 65 秒往返与进程重开。原消息、原回复和已选模型均可见。此次界面测试 1 项通过，用时 89.964 秒，回执为 `existing-thread.xcresult`，原图为 `existing-thread.png`。普通包回归使用原账号，全程零消息发送。
- 独立模拟器上用真实分块 HTTP 连接延迟首读，旧实现未在期限内完成短响应的网络读取。修复版收全短响应，也能在延迟读取时完整解码 196 KiB 中文响应，2 项测试通过。底层回归使用隔离数据。

## 11 月 27 日锁屏任务卡

在主仓库的 `codex/ios-process-recovery` 分支构建 Release 模拟器应用。原恢复模拟器覆盖安装常规包。另一个 iPhone 16 Pro 模拟器“Kastention 锁屏任务卡”运行 iOS 18.6，用隔离账号和受控模型响应发起任务。WidgetKit、系统锁屏、Chat 输入与点击路由均使用应用实际实现。

| 操作 | 观察结果 |
| --- | --- |
| 发送“Prepare my morning notes”，收到进行中的回复，进入新的空对话 | 原对话继续处理。退出到主屏并拉下系统通知中心，锁屏布局展示 v4.2 脸型时钟、“正在处理”和最近更新时间。 |
| 在系统首次询问时允许实时活动，点任务卡 | 应用打开原对话，能看到原消息和进行中的回复。再次拉下通知中心可见同一任务卡。 |
| 保持在系统界面，任务退出运行 | 同一张卡更新为“任务已结束”，仍保留原对话入口。 |

`xcodebuild test-without-building` 退出 0，本次 1 项 UI 测试通过，用时 27.962 秒。结果包为 `frontend/ios/build/lock-card-20261127/lock-ui-r2.xcresult`。本机 `frontend/output/ios-lock-card-20261127/` 保留三张 1206 × 2622 原图。XCTest 附件 `lock-screen.png` 和 `returned-chat.png` 记录进行中卡片与点击结果，随后通过 `simctl io screenshot` 取得的 `ended.png` 记录结束状态。等待回答与正在停止的投影由 Factory 测试覆盖。真机锁定、解锁和模型推理仍需独立验收。

## 11 月 26 日前后台与重开

分支为 `codex/ios-process-recovery`。目标设备为独立创建的 iPhone 16 Pro 模拟器，运行 iOS 18.6（22G86）。原始应用构建和隔离验证副本分别保留。隔离副本沿用应用入口、输入框、聊天界面、原生请求所有者、Python Chat 路由与 ThreadFactory。该副本以固定数据和执行回执替换认证与供应方，回执保存在独立模拟器容器中。

- [iOS 架构决策](../design/multi-platform/ios-app-architecture-decision.md)
- [恢复交互](../design/multi-platform/mobile-recovery-interaction.md#2026-11-15-ios第一阶段任务交互)
- [宿主与恢复合同](../design/multi-platform/mobile-background-execution-technical.md#2026-11-15-ios第一阶段宿主与恢复合同)
- [原生请求与后台许可](../../frontend/ios/InkMemory/InkReactNative.swift)
- [运行所有权](../../backend/claude_agent/thread_factory.py) · [提交关联](../../backend/mobile_runtime/ios_chat_submission.py)
- [对话恢复](../../frontend/app/_dream/components/chat/useNativeChatThread.native.ts) · [界面验证](../../frontend/e2e/ios/ChatRecoveryUITests.swift)

## 进程结束后续聊复验

2026-12-18 复验覆盖此前第三轮停在“结果待核实”的普通对话。11 月 26 日的原始执行记录保留在下方。

### Optimized Prompt

在 ink-dream-memory 项目沿正常 iOS Chat 入口判断进程终止后无法续聊的原因。测试前核对输入框、前后台观察、原执行身份、消息保存、Admin 队列占用、其他设备和后续发送的影响。更新[交互设计](../design/multi-platform/mobile-recovery-interaction.md#进程结束后在原对话继续发送)，评审并落实[最小改动](../design/multi-platform/mobile-background-execution-technical.md#本机普通输入的进程归属与续聊)。本机已中断的普通任务直接显示“任务已中断”，原对话保留草稿并允许发送。保留完整回复、其他设备占用和未核实操作的保护。亲自在 iOS 模拟器经原界面执行发送、后台返回、离页、停止、进程终止重开、发送恢复的草稿、收到新回复和再次重开。核对一条消息对应一次提交，恢复不重放工具。记录截图、命令、返回值及设备边界。

### 范围和评审结论

页面此前依赖取消记录。进程退出后仅剩原用户消息时，已失败的队列回执仍会进入待核实。旧派发仍处于 dispatching 时，原发送入口还会报告占用。评审保留原 409 并发保护、Admin 条件更新、历史准备与原输入框。新进程只核对已结束的本机派发，用户下一次明确发送才更新旧派发。无新增队列、数据库字段、后台循环或审批入口。专用工作流、未结算的外部操作和缺少归属证据的活动记录继续遵守原合同。

### 复验记录

本次证据基准目录在独立工作区 `/Users/dmeck/project/.codex-worktrees/ink-dream-ios-process-recovery/frontend/ios/build/ios-process-recovery/reopen-20261218`。隔离设备为 iPhone 16 Pro，iOS 18.6（22G86），名称 InkDream-Reopen-20261218。上轮登录设备与本次隔离设备分开。构建复用本机已准备的运行时和锁定依赖。首次打包缺少本机插件目录，设置 INK_CLAUDE_PLUGIN_RUNTIME_ROOT 后原构建脚本完成摘要校验。

| 验证步骤 | 结果和文件 |
| --- | --- |
| `python3 frontend/ios/scripts/prepare-next.py`、`pnpm --dir "$INK_IOS_NEXT_ROOT/build-source" build`、`python3 frontend/ios/scripts/bundle-next.py --verify-sources`、`pnpm --dir frontend native:typecheck` | 均退出 0，648 个输入通过。见 next.log、verify.log、typecheck.log。 |
| 下文所列 Release 模拟器构建命令和 `codesign --verify --deep --strict "$APP"` | 退出 0，见 build-second.log。 |
| `python -m pytest -q tests/test_ios_chat_background_ownership.py tests/test_claude_agent_thread_factory.py tests/test_chat_message_pagination.py tests/test_admin_turn_persistence.py tests/test_cross_platform_resume.py tests/test_admin_chat_routes.py` | 退出 0，260 项通过。含原 SDK 和隔离供应方的历史恢复测试，见 python-final.log。 |
| `python -m pytest -q tests/test_mobile_runtime.py tests/test_claude_agent_service.py` | 退出 0，61 项通过，见 extra.log。 |
| `pnpm exec playwright test --config "$R/playwright.config.cjs" native-chat-recovery.spec.ts native-chat-session.spec.ts` | 退出 0，本机 Chrome 的原生适配器验证 56 项通过，见 browser-final.log。 |
| `xcodebuild build-for-testing`、`python3 frontend/e2e/ios/prepare-chat-recovery-fixture.py "$APP" "$COPY" --port "$PORT"`、`xcrun simctl install`、`xcodebuild -xctestrun "$TEST_RUN" -destination "id=$SIMULATOR" -parallel-testing-enabled NO -collect-test-diagnostics never -resultBundlePath "$RESULT" test-without-building` | 退出 0。attempt1/ui.xcresult 的完整流程 82.028 秒，0 项失败。复用原原生 UI、Factory、Service 认领与终态处理，替换认证、Admin 存储和模型供应方。 |
| `python3 "$R/evidence.py" attempt1` | 退出 0。一个原对话，四次用户发送、四个不同输入和四次执行。一次主动停止，工具确认提交为零。见 attempt1/summary.json 和 receipts.json。 |
| `python3 "$R/external.py" hard-kill`、`python3 "$R/evidence.py" hard-kill` | 各退出 0。XCTest 通过 INK_UI_EXTERNAL_TERMINATION 等待进程退出。脚本校验本轮设备、应用路径、PID、第三次输入与 arm_query，向该进程发送 SIGKILL。hard-kill/ui.xcresult 用时 93.188 秒，0 项失败。四条派发依次为 consumed、failed、failed、consumed。原始截图见 hard-kill/05-cold-reopen.png、hard-kill/06-follow-up.png 和 hard-kill/07-reopened-follow-up.png。 |
| `git diff --check`、变更文档清单与 Mermaid 解析 | 退出 0。14 个本轮变更文档，6 个新增或修改的相对链接，8 张第一阶段图。见 docs.log、diagrams.log。 |

本轮在独立工作区构建和执行模拟器验证。主工作区已检出同一提交上的 `codex/ios-process-recovery` 分支，本次按改动段同步 26 个路径，保留已有锁屏和传输改动。同步后 `pnpm native:typecheck` 和后端授权、路由、移动运行时、Service 与 Factory 回归均退出 0，后端 206 项通过。见 paths.txt、branch-typecheck.log、branch-integration.log。

模拟器先观察到主屏往返，状态为 runningBackground，返回原回复只出现一次。切到更多页再返回可停止任务，保留部分回复。第三次发送后显式结束进程，重开显示“任务已中断”，保留草稿，发送按钮可用，无“重试读取”。点击发送获得新回复，显示“任务已完成”。第二次重开可见新回复和原消息。原始截图在 attempt1 下，依次为 05-cold-reopen.png、06-follow-up.png 和 07-reopened-follow-up.png。

验证范围为普通对话、隔离数据和模拟器显式终止。系统实际挂起、自动回收、真机锁屏、线上 Admin 和付费模型调用未纳入本轮。旧版无本机标识的输入按 Admin 原授权状态核对。保留 waiting 检查点且外部结果不明的工具链路仍需原业务回执。

## 11 月 26 日命令和回执

构建及验证回执位于独立工作区的 `frontend/ios/build/ios-process-recovery/`。

| 命令 | 结果 |
| --- | --- |
| `pnpm install --offline --frozen-lockfile` | 退出 0。复用锁定依赖。 |
| `pod install --deployment` | 安装阶段遇到 CocoaPods 路径错误。本工作区复制相同锁文件对应的已生成 Pods、头文件与代码生成产物。Metro 从本轮安装目录链接锁定的 Babel Runtime。 |
| `python3 frontend/ios/scripts/prepare-next.py`、`pnpm --dir "$INK_IOS_NEXT_ROOT/build-source" build`、`python3 frontend/ios/scripts/bundle-next.py --verify-sources` | 使用本轮具名资源目录。三项均退出 0。完整类型检查随构建执行，并通过 648 个打包源文件的校验。 |
| `pnpm native:typecheck` | 退出 0。 |
| `xcodebuild -workspace frontend/ios/InkMemory.xcworkspace -scheme InkMemory -configuration Release -sdk iphonesimulator -destination "id=$SIMULATOR" -derivedDataPath "$DERIVED_DATA" -jobs 2 ENTRY_FILE=index.native.js COMPILER_INDEX_STORE_ENABLE=NO build` | 退出 0。已构建模拟器应用，见 `xcode-build-replay-fix.log`。 |
| `codesign --verify --deep --strict "$APP"`、`xcrun simctl install`、`xcrun simctl launch` | 原应用签名校验、安装和启动退出 0，首次启动到达登录页。 |
| `cd backend && python -m pytest -q tests/test_ios_chat_background_ownership.py` | 退出 0。覆盖接受前到期、接受后断开观察、精确停止与旧回调晚到。 |
| `python -m pytest -q tests/test_server_claude_agent.py tests/test_mobile_runtime.py` | 当前和基线均为 100 项通过、7 项失败。失败项一致，见 `python-tests.log` 和 `python-baseline.log`。 |

首轮模拟器验证发现，页面主动断开原读取时会回填已发出的输入，重订阅时会将回放增量拼到上一轮页面投影上。前端修订为保留原提交，按同一运行标识替换内存投影。第一轮证据见 `recovery-ui-r1.xcresult` 与 `ui-r1-receipts.json`。

定向 Python 回归命令同时运行所有权、ThreadFactory、分页和 Admin 写入回执测试，共 171 项通过。Markdown 验证核对 24 个变更文档、57 个相对链接和第一阶段的 6 张 Mermaid 图。

## 模拟器界面复验

`xcodebuild -xctestrun "$TEST_RUN" -destination "id=$SIMULATOR" -parallel-testing-enabled NO -collect-test-diagnostics never -resultBundlePath "$RESULT" test-without-building` 退出 0，执行 1 项界面测试，0 项失败，用时 65.763 秒。结果包为 `recovery-ui-r2.xcresult`。

| 场景 | 实测结果 | 回执文件 |
| --- | --- | --- |
| 运行中去主屏再返回 | XCTest 观察到应用处于后台运行状态。返回同一对话后可停止原任务，回放正文只出现一次。保存正文及队列回执核对后显示“任务已完成”。 | `02-return-running.png`、`03-confirmed-saved.png`、`ui-r2-native-grants.log` |
| 离开对话后返回并手动停止 | 切换到“更多”并返回时，任务继续运行。点击原停止按钮后显示“任务已中断”，保留部分输出。 | `04-explicit-stop.png` |
| 执行期间显式结束进程并重开 | XCTest 确认进程退出。重开后恢复同一对话、原消息与未发送草稿。输入回执仍为 `dispatching` 时显示“结果待核实”。点击“重试读取”保持该状态。 | `05-cold-reopen.png`、`recovery-ui-r2.log` |
| 提交次数 | 一个对话、三次显式发送对应三条原始提交与三条独立执行记录。原停止入口收到一次请求，工具确认入口收到零次请求。 | `recovery-ui-r2-summary.json`、`recovery-ui-r2-receipts.json` |

复验后重新安装原始应用，经正常登录打开用户的聊天页并看到历史列表。账户登录验收基于真实账户，恢复场景基于前述隔离数据。

## 设备覆盖

模拟器可观察到应用可见性、前后台通知和显式进程终止。本轮观察到主屏往返和显式终止。系统实际暂停调度、系统回收和真机锁屏期限仍需设备验收。到期行为使用受控技术测试，范围为接受前过期、接受后的精确停止和旧回调校验。待回答检查点已接入原消息保存与原确认存储，真实待回答工具、副作用及 Admin 回执仍需真实模型场景核对。
