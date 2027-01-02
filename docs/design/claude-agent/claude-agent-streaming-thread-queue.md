<!-- [Sync] 2027-01-02: 核对已保存的失败输入、原消息重试身份、停止时的回执和队列释放条件。 -->
<!-- [Sync] 2026-12-21: 记录网关流式请求的重试边界、对话错误提示及订阅入口。 -->
<!-- [Input] Dream public Chat, ThreadFactory, Service, Runner, Admin Chat operations; Claude Agent SDK documentation rechecked 2026-09-27 and restored source inspected 2026-09-26. -->
<!-- [Output] Thread input queue design, evidence boundaries, target flows, failure handling, and implementation review. -->
<!-- [Pos] Current design for receiving input while a Dream Agent turn runs; task-session-tools.md owns independent task Tools. -->
<!-- [Sync] 2026-11-26: specify event-triggered queue reads and recovery on Web and Native. -->
<!-- [Sync] 2026-11-25: specify SDK terminal receipt handling after a typed provider error and same-session recovery. -->
<!-- [Sync] 2026-11-26: correlate visible Chat turn summaries with existing dispatch receipts. -->
<!-- [Sync] 2026-09-27: record Admin 0064-0067 schema/ACL publication and the live-turn acceptance boundary before final E2E. -->
<!-- [Sync] 2026-09-27: link the implemented task-session v2 capability and four Tools while keeping the per-Thread queue design distinct. -->
<!-- [Sync] 2026-09-27: close the live-turn acceptance boundary with normal-account Chrome, real SDK and normal-database evidence. -->
<!-- [Sync] 2026-09-28: distinguish durable queue outcomes from composer card visibility once dispatch begins. -->
<!-- [Sync] 2026-09-28: classify an acknowledged selected-input interrupt against the old turn's SDK terminal. -->
<!-- [Sync] 2026-09-26: distinguish durable queue requirements from the current process-local turn and message contracts. -->

# Dream Agent 运行中输入与 Thread 队列

## 背景与问题

改动前，Dream 的每条公开 Chat 请求进入一次 ThreadFactory 轮次。前端 AIInputDock 在 loading 时禁用发送，ChatPanel 将运行中状态传给该控件。后端虽然按业务 thread_id 持有锁、运行任务与事件流，但每轮 Runner 通过 SimpleClaudeAgentSDKClient 新建、查询并关闭 ClaudeSDKClient。此时再次发送会等待 Thread 锁，不能将消息登记为可查询的待处理输入，也没有选择队列消息引导当前会话的状态转换。现有研究稿 claude-code-multi-session-interaction.md 讨论会话 A 创建独立业务任务 B；当前跨任务实现见 [task-session-tools.md](task-session-tools.md)。本文讨论一个业务 Thread 内的输入。

## 目标与边界

1. 一个 Dream thread_id 只绑定一个 Claude 顶层 session_id。首轮在无可恢复记录时不传 resume；从 SDK init 回执保存真实标识。每轮独立的 Gateway 授权和结算标识要求 Runner 在轮次结束后关闭客户端；队列后续轮次必须以保存的 session_id 恢复，禁止回退到新会话。
2. 运行中提交先由公开入口认证、校验 Thread 所有权及消息合法性，再由 Admin 原子保存用户消息和队列接收记录。确定的消息 ID 与队列序号供重试、刷新和排序使用。前端断流只取消订阅。
3. 默认顺序消费；引导只选择一个 queued 消息。一个 Thread 同时至多一个 SDK 响应读取者和一个派发中的消息。不同 Thread 保持现有独立锁及资源 admission。
4. 首期针对单个 Dream 进程的运行 owner；无本地 owner 时返回明确的 owner_unavailable 或 state_unknown，不能启动另一个消费者。跨进程路由、分布式队列和远端进程控制不在本期范围。
5. 不改变现有用户身份、Deck、Workflow、Runtime grant、消息持久化、工具确认、停止当前轮次、EventBus 或资源 admission 的判断。队列派发必须进入同一公开生产业务服务，不能模拟一个测试专用入口。

## 能力调查与结论

以下路径相对本仓库，Claude 还原源码相对 /Users/dmeck/project/claude-code-sourcemap/restored-src。查阅日期为 2026-09-26。还原源码是实现线索，不代表当前安装包的公开合同；Python SDK 文档与当前安装包分别标明。

| 问题 | 判断与证据 |
| --- | --- |
| 同一个长期运行客户端连续接收消息 | SDK 支持，Dream 当前有附加条件。[官方 Python 参考](https://code.claude.com/docs/zh-CN/agent-sdk/python)的继续对话示例连续调用 query 和 receive_response；本机 backend/.venv/lib/python3.12/site-packages/claude_agent_sdk/client.py:248-282、532-565 也暴露这组方法。Dream 的 backend/libs/claude_agent_kit/server/agent_runner.py:3886-3900 每轮设置独立 Gateway 凭证和结算键，因此本期按 session_id 恢复同一个 Claude 会话，每轮使用新的客户端。 |
| 当前生成过程中提交后续输入 | 需附加条件。官方流式输入文档展示异步消息生成器和顺序队列，但 Python receive_response 只读到首个 ResultMessage。并发调用 query 与当前读取者的边界没有官方保证；服务端先登记队列，在 ResultMessage 后串行提交最稳妥。[官方流式输入](https://code.claude.com/docs/zh-CN/agent-sdk/streaming-vs-single-mode) |
| 主动引导是否需要中断 | 需附加条件。选中消息要求当前生成停止时，先调用客户端 interrupt，再等待读取者收完该轮唯一 ResultMessage，随后才能按保存的 session_id 恢复并发送选中消息。SDK 未提供独立的“中断成功”终态枚举；interrupt 回执只说明控制请求已处理，不能单凭回执宣称引导完成。[官方 Python 中断示例](https://code.claude.com/docs/zh-CN/agent-sdk/python) |
| 客户端退出后恢复 | 支持，条件是 session_id、转录及原配置目录仍可访问；官方 resume 参数可继续历史，不能恢复已退出的进程或其未确认的中断。[官方 Python 参考](https://code.claude.com/docs/zh-CN/agent-sdk/python)；Dream backend/claude_agent/service.py:2080-2120 选择 resume，2965-2997 处理并保存 SDK init。 |
| 一个 Thread 绑定一个 Claude 会话 | 需附加条件。backend/claude_agent/service.py:2080-2120、2965-2997 与 Admin chat-thread.update-session 已保存标识；队列派发若结果未知，不得再无 resume 启动新的 Claude 会话。 |
| 不同 Thread 并发 | 支持，受资源 admission 约束。backend/claude_agent/thread_pool.py:342-375 按业务 Thread 建锁；backend/claude_agent/thread_factory.py:627 对每个运行请求申请资源。 |
| 同 Thread 单消费者 | 当前轮次支持，队列需附加条件。backend/claude_agent/thread_factory.py:380-415 持锁并设置唯一 bg_task；489-530 在 Admin 比较交换成功后领取队列消息。 |
| 跨进程停止与恢复 | 当前不支持。backend/claude_agent/thread_factory.py:936-994 只操作本进程 bg_task；status 的 not_found 只说明本进程没有 owner。共享事件流不提供远程 SDK 中断能力。 |
| 公开 SDK 与还原源码边界 | 官方公开 query、receive_response、interrupt、resume、消息队列。还原源码 src/cli/print.ts:465-466、775-776 展示内部 resume 参数判断，src/entrypoints/agentSdkTypes.ts:140-144 中 `unstable_v2_resumeSession` 明确未实现、429 描述控制请求；这些只能辅助解释内部路径，不能作为 Dream 可用的公开能力。详见相邻研究稿的源码限制。 |

当前业务证据：backend/routers/claude_agent.py:921-1330 完成认证、权限、Admin owner 构建与公开发送；backend/claude_agent/service.py:2863-2910 在推理前写入用户消息，2965-2997 保存 SDK init，2998-3110 写入 assistant；backend/routers/claude_agent.py:1660-1710 提供流和队列查询，1922-1960 停止；frontend/app/_dream/components/chat/ChatPanel.tsx:400-480 使用单 useChat transport，923-925 合并忙碌状态；AIInputDock.tsx:453-495、790-860 控制发送。权限请求继续使用既有 ToolConfirmationStore 和公开确认路由。

## 概念与业务规则

| 对象 | 所有者与字段 | 判断 |
| --- | --- | --- |
| Dream Thread | Admin chat_thread.id；公开路由按 actor 校验所有权 | 业务会话身份，不是 Claude 子代理或任务清单 ID。 |
| Claude 会话 | SDK init.session_id；Admin chat_thread.claude_session_id | 只作服务端恢复标识；不可由浏览器或 Tool 指定。 |
| 运行轮次 | ThreadFactory 的当前 turn_id、bg_task、EventBus 和 admission lease | 响应终态来自 SDK ResultMessage 与现有 Service 持久化；页面断开不改变轮次。 |
| 队列消息 | Admin 拥有 message_id、thread_id、接收序号、状态、revision、派发轮次及调用幂等键 | 必须与用户 chat_message 在同一持久化操作中登记；列表和状态变更由 Admin 授权操作返回。 |
| 进程 owner | 本地 ThreadFactory 当前运行上下文 | 只允许本 owner 向其 SDK 客户端输入；不在本进程则不猜测其是否停止。 |

队列数据结构按 thread_id 分区，以 Admin 分配的单调序号排序；同一个 message_id 在一个 Thread 内只对应一条内容与一个接收回执。数据库状态为事实来源，进程内队列只作唤醒和当前 SDK 句柄索引。接收操作在数据库事务内保存消息和 queued 状态；客户端重试沿用同一 message_id 和内容，Admin 返回原记录，未知回执不能改用新 ID。Admin Drizzle 0064 和 dream.chat-input-queue.v1 capability 提供队列序号、revision 比较交换和列表；0067 向已激活的受限 Dream 数据角色授予新表与序列权限，并同步未来激活时的 ACL 计划。2026-09-27 本机 `ink-memory` 已应用 0064–0067，数据角色只读 readiness 返回 `ready`；其他目标数据库仍须独立发布并验证。

| 当前状态 | 触发与必要回执 | 下一状态 |
| --- | --- | --- |
| 无记录 | Admin 原子保存授权消息、序号及幂等键 | queued |
| queued | 用户选择且 Admin 比较交换成功 | selected |
| queued / selected | 唯一 owner 持有 Thread 锁、通过 admission、Admin claim 成功 | dispatching |
| dispatching | SDK ResultMessage 与 Service 用户/assistant 持久化结果均核实 | consumed |
| queued / selected | 有权用户取消，Admin 比较交换成功 | cancelled |
| selected | SDK interrupt 调用失败且 Admin 比较交换成功 | failed |
| dispatching | SDK 明确失败且持久化失败结果已核实 | failed |
| dispatching | SDK 回执、持久化结果或 owner 存活不确定 | state_unknown |
| state_unknown | 管理员或明确的业务核对操作取得 SDK 与 Admin 原始回执 | consumed / failed；不得自动重发 |

selected 是选中待引导、尚未提交 SDK 的状态；dispatching 是 Admin claim 已持久化且即将或正在发送。SDK query 返回不等于 consumed。失败或取消的消息不能再次选择；如需重发，必须创建新的用户消息和新 ID。普通停止仅停止当前响应，队列消息保留 queued；关闭业务任务需要独立业务操作。

前端输入区只为 `queued` 和 `selected` 显示队列卡片。Admin claim 将状态推进到 `dispatching` 后，该消息退出输入控制栏，由已保存的用户消息和原对话回复承接显示；之后的 `consumed`、`failed`、`cancelled` 不重新生成卡片。`state_unknown` 通过输入区独立反馈提示核对并提供只读队列刷新。此展示规则不删除 Admin 记录、不改变状态转换，也不把卡片消失解释为 SDK 消费成功。已派发轮次失败仍由对话错误呈现；选中阶段的中断失败由操作错误呈现。已确认引导中断的旧轮次保存部分回复为 `cancelled`，不在消息区显示普通发送失败；选中的消息仍由自己的后续轮次给出结果。

## 推荐架构与接口

Admin 提供原子 enqueue、list、select、claim、settle、cancel，并将 message_id、thread_id、用户消息、排序序号、revision、状态和派发轮次留在 PostgreSQL。Dream route 复用现有认证、Thread 所有权与消息 DTO；ThreadFactory 负责本地唯一 owner、队列唤醒、锁和 admission；Service 继续负责上下文、SDK 消息、权限确认与 assistant 持久化。Runner 每轮用新的 SDK 客户端，旧轮收到唯一 ResultMessage 后关闭；后续轮按已保存 session_id 恢复。EventBus 发布当前轮次事件，前端按下文事件调用授权队列 GET。

公开协议：POST /api/claude-agent/threads/{thread_id}/inputs 接受原 Chat message.id 与单个非空文字 part，返回 message_id、queue_sequence、status、revision、text；GET 同路径返回授权队列与当前进程是否拥有 owner；POST /inputs/{message_id}/select 接受 expected_revision，返回新状态与 interrupt_signalled。首轮继续走原 POST /api/claude-agent；运行中前端改走输入端点。附件和 Editor 快照暂不进入排队路径；前端保留草稿并显示拒绝。现有 stop 路由继续返回 stop_requested 与核实后的 lifecycle。HTTP 接收成功只代表已排队，不代表 SDK 消费。

首条消息创建 Thread 的现有 API 可复用。首轮不传 resume；SDK init 回执保存到 Admin。队列默认在旧轮唯一 ResultMessage 被接收且 Service 完成持久化后按序领取。新轮的 Service 必须找到已保存的 session_id 与本地转录；SDK connect 不能把缺失的 resume 降级为新会话。主动引导只能由本地 owner 操作：Admin 先选中，Runner interrupt 发控制请求，收到控制回执后将当前 turn_id 记为引导中断目标；旧轮读取者继续等待唯一 ResultMessage。Service 仅当该 turn_id 匹配、Runner 收到唯一 `error_during_execution` ResultMessage、未报告其他运行错误且终态校验未通过时，将旧轮部分回复持久化为 `cancelled` 并发送 `finish(cancelled=true)`，不发送通用 `error`。该判断只归类旧轮次，不代表 selected 已交给 SDK；唯一消费者仍须等旧轮终态后领取。其他 SDK 错误按原失败路径处理。中断调用失败则把 selected 记为 failed；状态写入失败则停止本地消费。SDK 流断裂或进程 owner 消失时不得从 SSE 片段推断成功。

前端沿用 ChatPanel、AIInputDock、ChatMessageList 和现有 API 客户端。运行中发送成功后显示排队条目；卡片在服务端确认 `dispatching` 后退出输入区，且不触发第二个 useChat 推理流。选择仅对 queued 且有本地 owner 的记录可用。恢复时读历史和队列，并按现有运行状态决定是否重连 SSE。队列不可用时保持草稿和同一重试消息 ID，展示明确失败。队列 capability 可用时，普通 Chat 请求先查询本 Thread 是否还有 queued、selected、dispatching 或 state_unknown；若有则返回 CHAT_INPUT_RECONCILIATION_REQUIRED，不能越过孤儿消息。服务端不把 Claude session_id、进程 ID、转录位置或取消句柄投影到浏览器。

### 队列读取事件

网页 `ChatPanel` 在对话可见且历史加载完成、标签页重新可见、历史恢复成功时读取队列。原生 `useNativeChatThread` 在对话打开、前台恢复和轮次结束后的历史恢复成功时读取。重连流收到 `data-continuation` 的 `ready` 后读取已登记的派发状态。排队、引导、取消、编辑、重试编辑、转入侧边对话完成后刷新一次。编辑的取消与替换登记共用一次刷新。用户点选状态核对时执行一次队列读取。

两个客户端复用 `createThreadInputReader`。同一对话作用域内尚未开始的读取合并；请求在途时发生的新事件安排一次后续读取。稳定等待期间的读取数为零。其他设备的队列操作随下一次本端刷新可见。

```mermaid
sequenceDiagram
    actor User as 用户
    participant Client as ChatPanel / useNativeChatThread
    participant Reader as createThreadInputReader
    participant API as claude_agent_thread_inputs
    User->>Client: 打开对话或回到前台
    Client->>Reader: 对话就绪，刷新队列
    Reader->>API: GET /api/claude-agent/threads/{thread_id}/inputs
    API-->>Reader: entries, local_owner
    Reader-->>Client: 更新队列卡片和消息状态
    Note over Client, Reader: 操作回执、重连流 ready 或历史恢复触发下一次读取
```

```mermaid
sequenceDiagram
    actor User as 用户
    participant Client as ChatPanel / useNativeChatThread
    participant Reader as createThreadInputReader
    participant API as claude_agent_thread_inputs
    Client->>Reader: 刷新队列
    Reader->>API: 读取队列
    alt 读取失败
        API-->>Reader: 请求错误
        Reader-->>Client: 保留上次快照
        User->>Client: 核对队列状态
        Client->>Reader: 重新读取一次
        Reader->>API: 读取队列
        API-->>Client: 更新快照或显示核对失败
    else 对话作用域结束
        Client->>Reader: 取消读取
        Reader->>Reader: 丢弃迟到的快照
    end
```

## 四参与者时序

```mermaid
sequenceDiagram
    participant User
    participant Dream Agent
    participant SDK
    participant Claude Code
    User->>Dream Agent: 创建 Thread 并发送首条消息
    Note over Dream Agent: 认证、Thread 权限、Admin 原子保存消息
    Dream Agent->>SDK: 创建客户端，无 resume；query
    SDK->>Claude Code: 启动新的顶层会话
    Claude Code-->>SDK: init(session_id)、事件、ResultMessage
    SDK-->>Dream Agent: 原始回执与消息
    Note over Dream Agent: 保存 session_id、assistant 与轮次终态
    Dream Agent-->>User: 当前事件流与授权历史
```

```mermaid
sequenceDiagram
    participant User
    participant Dream Agent
    participant SDK
    participant Claude Code
    User->>Dream Agent: 当前轮次中追加消息
    Note over Dream Agent: 认证；Admin 原子保存 queued、ID 和顺序
    Dream Agent-->>User: queued 回执
    SDK-->>Dream Agent: 当前轮次 ResultMessage
    Note over Dream Agent: 保存当前 assistant；唯一 owner 领取队首
    Dream Agent->>SDK: 用原 session_id 创建新客户端并 query
    SDK->>Claude Code: 下一条用户输入
    Claude Code-->>SDK: 响应与 ResultMessage
    SDK-->>Dream Agent: SDK 终态
    Note over Dream Agent: assistant 保存后结算 consumed
    Dream Agent-->>User: 队列状态及事件流
```

```mermaid
sequenceDiagram
    participant User
    participant Dream Agent
    participant SDK
    participant Claude Code
    User->>Dream Agent: 选择 queued 消息主动引导
    Note over Dream Agent: 权限和 revision 比较交换为 selected
    Dream Agent->>SDK: interrupt 当前生成
    SDK->>Claude Code: 请求中断
    Claude Code-->>SDK: 被中断轮次的 ResultMessage
    SDK-->>Dream Agent: 唯一 ResultMessage 已核实
    Note over Dream Agent: 保存旧轮次 partial；唯一 owner claim selected
    Dream Agent->>SDK: 原 session_id resume 并 query 选中消息
    SDK->>Claude Code: 同一会话继续
    Claude Code-->>SDK: 新轮次 ResultMessage
    SDK-->>Dream Agent: 新轮次结果
    Note over Dream Agent: 保存后结算；未选中消息仍 queued
    Dream Agent-->>User: 引导结果
```

```mermaid
sequenceDiagram
    participant User
    participant Dream Agent
    participant SDK
    participant Claude Code
    User->>Dream Agent: 停止当前轮次
    Note over Dream Agent: 校验权限；标记 stop_requested
    Dream Agent->>SDK: 受控中断或停止当前 owner
    SDK->>Claude Code: 停止请求
    Claude Code-->>SDK: 终态或连接中断
    SDK-->>Dream Agent: 结果
    Note over Dream Agent: 仅核实终态才标停止；队列仍保存
    Dream Agent-->>User: 轮次状态
    User->>Dream Agent: 刷新并恢复
    Note over Dream Agent: 读取 Admin 消息和队列；检查当前 owner
    Dream Agent-->>User: 已保存消息、实时状态或 state_unknown
    Note over Dream Agent: owner/结果不确定时不自动重发
```

## 失败、影响与验收

### 模型接口错误后的轮次结算

`AssistantMessage.error` 携带模型接口错误。`ClaudeAgentRunner.run_streaming` 保留首个错误，继续读取当前查询的 `ResultMessage`，停止输出错误帧之后的助手正文增量。Runner 沿现有错误回调报告一次失败。收到唯一 `ResultMessage` 时，`ClaudeAgentService.execute_session` 沿已有 `fail_after_query` 操作提交失败状态，保存已收集的部分回复。Admin 确认失败后，用户可以在原会话发送新消息。响应流结束时缺少唯一终态回执，原送出消息进入 `state_unknown`，等待结果核对。

```mermaid
sequenceDiagram
    actor User as 用户
    participant Service as ClaudeAgentService
    participant Runner as ClaudeAgentRunner
    participant SDK as ClaudeSDKClient
    participant Admin as Admin
    User->>Service: 发送消息
    Service->>Runner: 执行已登记轮次
    Runner->>SDK: 提交本次查询并读取响应
    SDK-->>Runner: AssistantMessage.error
    alt 收到唯一 ResultMessage
        SDK-->>Runner: ResultMessage
        Runner-->>Service: 原始错误与已核实终态
        Service->>Admin: continuation-progress / fail_after_query
        Admin-->>Service: failed 回执
        Service-->>User: 显示失败，允许在原会话发送新消息
    else 流结束且缺少唯一终态
        Runner-->>Service: 原始错误与终态未核实
        Service->>Admin: continuation-progress / mark_unknown
        Service-->>User: 显示处理结果待核对
    end
```

```mermaid
stateDiagram-v2
    state "已派发" as dispatching
    state "处理失败" as failed
    state "处理结果待核对" as unknown
    dispatching --> failed: 已读取唯一终态且 Admin 确认失败
    dispatching --> unknown: 响应结束且缺少唯一终态
```

验收覆盖错误后读取唯一终态、只发送一次错误回调、缺少终态时保留待核对状态、后续恢复原 Claude 会话时按[原生转录规则](../multi-platform/cross-platform-chat-continuation.md#模型接口错误与原会话恢复)验证历史。历史待核对记录继续依赖原始回执。

### 首条消息与网关错误恢复

新对话的首条消息和后续消息共用发送入口。Admin Gateway 按轮次标识与完整请求体生成请求级幂等键。原流已受理后，重复提交相同请求体会得到 HTTP 409，首次连接失败信息可能被覆盖。更换幂等键会创建独立的模型请求和用量预留。选择保留原键，并在 `apply_gateway_sdk_env_to_options` 验证轮次标识后设置 `CLAUDE_CODE_MAX_RETRIES=0`。此设置仅控制带轮次标识的网关请求在命令行客户端内的传输重试，覆盖同类请求的限流重试。工具返回后的下一步保留独立请求体，用户主动发送新消息使用新的轮次标识。未绑定轮次的调用保留原重试设置。

| 网关响应 | 对话事件中的 errorCode | 网页对话窗口 |
| --- | --- | --- |
| 503 PROVIDER_NETWORK_ERROR 或 502 UPSTREAM_CONNECTION_ERROR | GATEWAY_PROVIDER_UNREACHABLE | 说明暂时无法连接模型服务，保留已发送内容 |
| 409 STREAM_REPLAY_NOT_SUPPORTED、REQUEST_IN_PROGRESS、REQUEST_ALREADY_COMPLETED | GATEWAY_STREAM_REPLAY_BLOCKED | 提示暂时无法获取本次回复，先重新加载核对。该状态未确认订阅额度或原请求结算结果 |
| SUBSCRIPTION_TOKEN_ALLOWANCE_EXHAUSTED | GATEWAY_TOKEN_ALLOWANCE_EXHAUSTED | 提示当前订阅周期可用额度不足 |

以上错误沿用 `retryable=false`。客户端按结构化错误码选择文案，保留原消息、附件和已显示的部分回复。请求标识、结算摘要、工作区路径和诊断文本留在服务端。

网页端在流结束或提交立即失败后读取历史、执行状态及输入队列。最后一条可见消息须为本次已保存的用户输入，对话须空闲，且同一 Thread、同一消息对应的派发回执须带有 `dispatch_turn_id` 和 `status=failed`。满足这些条件时，模型连接失败显示连接提示，缺少错误码时显示“这条消息未收到回复”。两种提示都保留草稿并指引用户直接编辑或重新发送。结果待核对时保留重新加载入口。流重放冲突、额度不足及待核对的连接错误保留“查看订阅与用量”，点击后在新标签页打开 `/story-workspace/subscription`。

用户明确重发相同内容时，已结束输入使用新的消息标识。旧标识的结果尚未确定时，`ChatPanel` 先等待本对话的队列读取完成。读取失败、仍有执行者、原输入待处理或已保存的输入缺少回执时，保留草稿并停止提交。队列与历史均未记录该次提交时，保留原标识，复用末尾同标识的本地用户消息。历史恢复按用户消息标识去重，保留不同标识的相同正文。页面读取、刷新及恢复均不自动发送。

停止恰好发生在输入认领或 `arm_query` 写入期间时，`ClaudeAgentService` 等待已提交写入返回，按最新回执结束本轮。停止过程和写入结果未知时的处理见[共享交互设计](../dream-agent/interaction-design.md)。

```mermaid
sequenceDiagram
    actor U as 用户
    participant P as ChatPanel
    participant S as ClaudeAgentService
    participant R as ClaudeAgentRunner
    participant G as Admin Gateway
    U->>P: 新建对话并发送首条消息
    P->>S: 提交消息与消息标识
    S->>R: 使用已保存消息的轮次标识
    R->>G: 请求流式回复
    G-->>R: 返回内容与结束事件
    R-->>S: 返回回复和唯一终态
    S-->>P: 保存回复并结束本轮
    P-->>U: 在原对话显示回复
```

```mermaid
sequenceDiagram
    actor U as 用户
    participant G as Admin Gateway
    participant R as ClaudeAgentRunner
    participant S as ClaudeAgentService
    participant L as ChatMessageList
    participant P as ChatPanel
    G-->>R: 返回连接错误、流冲突或额度不足
    R-->>S: 报告原始错误及终态接收情况
    S-->>P: 返回错误事件并结束本轮
    P->>P: 核对历史和输入回执
    alt 已保存且无回复的连接失败或无错误码失败
        P->>L: 给出失败原因和发送指引
        L-->>U: 保留草稿，允许编辑后发送
        U->>P: 主动重发
        P->>S: 以新消息标识提交一次
    else 其他网关错误或结果待核对
        P->>L: 显示原错误与重新加载入口
        opt 查看订阅与用量
            U->>L: 打开订阅页
            L-->>U: 在新标签页查看当前用量
        end
        U->>P: 重新加载对话
        P->>P: 读取历史和执行状态
        alt 读取成功
            P-->>U: 展示最新回复或失败状态
        else 读取失败
            P-->>U: 保留错误提示与重新加载入口
        end
    end
```

```mermaid
stateDiagram-v2
    [*] --> Waiting: 提交消息
    Waiting --> Ready: 回复完成
    Waiting --> Alert: 模型请求失败或回复无法重放
    Alert --> Unanswered: 空闲且已核对无回复的连接失败或无错误码失败
    Unanswered --> Waiting: 用户主动重发或提交新内容
    Alert --> Alert: 新标签页查看订阅
    Alert --> Checking: 重新加载对话
    Checking --> Alert: 读取失败
    Checking --> Waiting: 原轮次仍在执行
    Checking --> Ready: 读取完成且对话空闲
    Ready --> Waiting: 用户主动发送新消息
```

验收核对一次受理后的失败只产生一次传输请求、一次错误反馈和一个结束事件。模拟网关直接返回 409 时，错误卡显示回复核对指引。连接错误与额度不足分别显示对应原因。查看订阅和重新加载均无新增消息请求。下一条新对话可以独立完成首轮。

补充验收覆盖普通聊天和 Dream 弹窗。原输入已明确失败且无回复时只展示一个原消息气泡。主动重发在原对话产生一个新标识。延迟回执、损坏的队列响应和未受理输入分别验证提交次数、草稿和消息标识。

### 历史轮次摘要

`ChatPanel` 将现有输入队列查询返回的 `message_id`、`dispatch_turn_id` 和 `status` 传给 `projectVisibleTurnNavigation`。该函数用助手消息的 `metadata.turnId` 匹配 `dispatch_turn_id`，再按 `message_id` 更新已加载的用户消息摘要。队列状态为 `failed` 且没有保存助手回复时，摘要显示失败。原轮次存有 `turnStatus: cancelled` 时，摘要显示停止。取得正文的已完成轮次继续显示对应的回复。缺少派发回执时使用原有消息顺序和历史索引；已知关联的用户消息未加载时，助手结果留待对应消息加载。产品规则见[轮次导航](../../prd/chat/turn-navigation.md)。

```mermaid
sequenceDiagram
    actor User as 用户
    participant Chat as ChatPanel
    participant Dream as Dream Chat API
    User->>Chat: 打开历史对话
    Chat->>Dream: 读取历史和输入队列
    Dream-->>Chat: 返回消息与派发回执
    alt 可按轮次标识关联
        Chat->>Chat: 更新原用户消息的摘要
    else 缺少派发回执
        Chat->>Chat: 使用已加载的消息及历史索引
        Dream-->>Chat: 后续队列刷新返回回执
        Chat->>Chat: 按具体轮次更新已加载摘要
    end
    User->>Chat: 聚焦消息刻度
    Chat-->>User: 显示对应回复或状态
```

```mermaid
stateDiagram-v2
    no_reply --> failed: 输入回执确认失败
    failed --> cancelled: 原轮次有已保存的停止记录
    no_reply --> answered: 原轮次有已保存的完整回复
```

### 独立任务 Tool

`create_thread`、`list_threads`、`read_thread`、`send_message_to_thread` 注册为当前轮次的私有 MCP Tool。Admin Drizzle `dream.chat-task-session.v2` 为 `create_thread` 提供 `task_id → thread_id` 来源关系与 `pending → starting/failed` 首轮启动状态；Dream 在该 capability 缺失时拒绝创建。列表、读取和发送以业务 `thread_id` 为参数并逐次核实当前 owner，不接受用户身份、Claude `session_id` 或进程句柄。模型侧不注册停止 Tool；页面继续使用现有停止 API。独立任务和侧边聊天的流程、失败反馈及验收见 [task-session-tools.md](task-session-tools.md)。

### 失败与验收

权限拒绝发生在持久化和 SDK 调用之前；队列 capability 缺失返回服务不可用并保留前端草稿。Admin enqueue 结果未知时凭原 request_id 查回执。SDK init 未保存、派发回执不确定、中断失败或 owner 丢失均不得从 SSE 片段推断 consumed，也不得自动重复发送。前端断开仅取消订阅；Dream 重启后读取历史与 Admin 队列，原 dispatching 必须经过核对才继续，不能把 not_found 当作已停止。权限确认仍通过现有确认请求与对应运行轮次处理。

自动化验收使用公开入口与真实 DTO：同 Thread 单消费者、不同 Thread 并发、消息 ID 重试、运行中追加、序号消费、引导中断并排空旧 ResultMessage、中断失败、未知派发不重试、刷新重连不启动新轮次、init 保存与 resume、未授权读取/发送/选择/停止、前端状态及草稿保留。浏览器验证使用本机 Chrome。2026-09-27 又在正常 Dream、Admin、Gateway 和 `ink-memory` 上执行真实账户与真实模型流程，核对默认 FIFO、主动引导、中断、取消、刷新、停止、同一 Claude 会话恢复、不同 Thread 独立会话、侧边 Thread 和四个任务 Tool；数据库回执与浏览器状态一致。

## 编码前目标符合性评审

2026-09-26 评审结论：前端禁用与缺少持久化队列是直接原因；仅修改按钮不能形成可靠队列。必须实现 Admin 原子队列 capability、公开受权入口、唯一消费与结果确认、前端状态恢复。每轮 Gateway 授权与结算键不同，因此客户端跨轮常驻会沿用旧凭证；本期按同一个 Claude session_id 顺序恢复。2026-09-27 补充评审将任务关系 Tool 纳入必做：Admin `chat-task-session.v2` 负责业务绑定及首轮单次 claim，Dream Tool 和侧边入口复用受权 Thread、队列与 SDK 路径。可延后跨进程 owner 路由、孤儿 queued 的受控重启消费、任务归档与附件排队。明确不实现分布式队列、新 Dream 控制平面、按部署环境切换路径、确认弹窗或新的资源算法。Admin capability 应用前，Dream 只能提供安全拒绝；owner 消失后的排队消息可查询，但本期不得自动派发或换用新的业务消息 ID。Admin 的 `scripts/run-chat-input-queue-contract.mjs` 在具名隔离 PostgreSQL 中执行前向迁移，并通过 `probe-chat-input-queue.ts` 调用正式 Chat Service 验证幂等、授权和状态转换。正常库按用户授权应用 0064–0067，并通过受限数据角色 readiness、实时 Admin capability 读取和上述真实业务 E2E 分别核对 schema、权限与运行行为。
