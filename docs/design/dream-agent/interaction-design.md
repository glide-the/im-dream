<!-- [Sync] 2027-01-02: 说明从普通聊天继续 Dream 时的上下文、入队前拒绝和手动恢复。 -->
<!-- [Sync] 2027-01-02: 记录停止与输入认领并发时的结算顺序，以及输出前失败后继续发送的条件。 -->
<!-- [Input] Shared Chat Thread/SSE runtime, Dream authority, confirmations, Stop, reconnect, and Deck Agent selection. -->
<!-- [Output] Canonical Dream Agent interaction contract without a parallel runtime or client-selected authority. -->
<!-- [Pos] Dream Agent interaction source of truth. -->
<!-- [Sync] 2027-01-01: 区分主轮次停止操作与排队权限，覆盖延迟启动、确认轮次结算、历史核对及普通聊天和工作空间的发送恢复。 -->
<!-- [Sync] 2026-08-31: consume structured Thread binding errors and permit legal same-Deck current-Agent switching. -->

# Dream Agent 共享交互设计

> 状态：当前设计。本文只定义 Dream 与 Chat 共用的 Agent 交互；Skill、工作台文件和
> `.dream` 发布业务由[全业务交互](./business-interaction-design.md)与
> [Skill 和工作台同步](../story-workspace/skill-commands-and-workbench-sync.md)定义。

## 1. 交互合同

Dream 和 Chat 是同一个 actor-owned thread 的两个页面。两者共用：

- thread 消息、状态、历史和 Claude session；
- Chat SSE transport、parser、reducer 和 composer；
- 工具确认、AskUserQuestion、Stop、失败、取消和断线恢复；
- `ClaudeAgentService.assemble_context` 与既有 runner 入口。

Dream 浏览器只能携带标准 `threadId` 调用 Chat API。Workflow Run 与 Dream 上下文由服务端
根据已认证用户和 thread 反向解析，不能新增 Claude 报文字段，也不能由浏览器指定内部
run。Dream 页面可以额外读取 actor-scoped 的业务投影，但它不能覆盖 thread lifecycle。

`ChatPanel` 是唯一实时消息与输入状态 owner。Dream 不建立第二套 EventSource、消息过滤、
parser、reducer 或 Stop 状态。用户消息和内部 JSON 控制报文遵循 Chat 的原始可见性合同，
Dream 不额外做正文脱敏或页面级过滤。

Dream launch message 中的 Agent 是不可变来源证明；Thread 当前 Agent 是下一轮执行者，允许
在同一 Deck 内按既有 CAS 规则切换。resolver 必须校验 launch Agent 与其 top-level/nested
字段和请求指纹自洽，但不得要求它永远等于当前 Thread Agent。真正无法证明 authority 时，
沿用标准 Chat SSE 的结构化 `errorCode`，前端按
[Thread 绑定冲突与恢复](../story-workspace/thread-binding-conflict-recovery.md) 显示安全状态。

## 2. 普通发送与增量输出

从普通聊天历史打开创作项目时，`ChatView` 根据当前卡片的 `agent_type` 跳过后台打开的写作笔记。用户在聊天和工作台中继续同一项目时使用相同的对话与运行记录。普通写作对话仍按[编辑器会话规则](../claude-agent/edit-point/editor-state-lifecycle.md)保存笔记并提交快照。

```mermaid
sequenceDiagram
    actor U as 用户
    participant D as ChatView 或 Dream 页面
    participant C as 共享 ChatPanel
    participant API as Chat thread API
    participant A as Admin
    participant S as ClaudeAgentService
    participant R as Claude runner
    U->>D: 打开已有创作对话
    D->>C: 挂载原对话，排除后台笔记
    U->>C: 输入并发送
    C->>API: threadId + 标准 Chat 消息
    API->>A: 查询对话对应的工作流
    A-->>API: 返回 Run、卡片和 Agent 绑定
    API->>API: 核对绑定，排除旧客户端笔记和缓存
    API->>A: 按原 Run 申请网关和持久化授权
    API->>S: assemble_context(thread)
    S->>R: 调用既有 run_streaming 入口
    R-->>API: 标准化文本/工具事件
    API-->>C: Chat SSE 增量帧
    C-->>D: 共享 reducer 实时渲染
    API-->>C: 唯一终态并恢复持久化历史
```

## 3. Dream 与 Chat 页面切换

```mermaid
sequenceDiagram
    actor U as 用户
    participant D as Dream 页面
    participant T as Thread 服务
    participant C as Chat 页面
    U->>D: 打开同一 Agent 会话
    D->>T: 读取 threadId 的历史、状态和 stream
    U->>C: 切换到 Chat
    C->>T: 使用同一 threadId 恢复
    T-->>C: 同一历史、运行状态和待确认工具
    U->>D: 返回 Dream
    D->>T: 再次使用同一 threadId
    Note over D,C: 不创建 thread，不重发首轮消息，不复制历史
```

## 4. 工具确认、拒绝和 AskUserQuestion

```mermaid
sequenceDiagram
    actor U as 用户
    participant P as ChatPanel
    participant API as Chat confirmation API
    participant S as ClaudeAgentService
    S-->>P: canonical tool-input-available
    alt 普通批准
        U->>P: 批准
        P->>API: threadId + turnId + toolCallId + choice
    else 拒绝或 reject-only
        U->>P: 拒绝
        P->>API: 同一标准确认 DTO
    else AskUserQuestion
        U->>P: 选择或填写答案
        P->>API: 稳定 question/toolCall 标识 + answer
    end
    API->>S: 恢复同一 turn
    S-->>P: 继续输出或标准失败终态
```

Dream 不包装确认内容，不生成私有确认消息，也不通过 workflow 状态判断是否等待确认。

## 5. 子代理

```mermaid
sequenceDiagram
    participant S as ClaudeAgentService
    participant B as EventBus
    participant P as ChatPanel
    S->>B: subagent-started
    B-->>P: 标准 Chat SSE
    S->>B: subagent-running / tool events
    B-->>P: 更新子代理展示
    S->>B: subagent-completed / failed / cancelled
    B-->>P: 更新展示
    Note over P: 历史 subagent transcript 不代表主 turn 正在运行，也不阻塞输入
```

## 6. Stop 与取消传播

```mermaid
sequenceDiagram
    actor U as 用户
    participant P as ChatPanel
    participant API as Stop API
    participant S as ClaudeAgentService
    participant R as Claude runner
    U->>P: 仅在存在可取消主 turn 时点击 Stop
    P->>API: stop(threadId)
    API->>S: 取消同一 turn
    S->>R: 传播取消
    R-->>S: 清理 SDK/异步资源
    S-->>P: cancelled 唯一终态
    P->>API: 恢复权威历史和状态
```

页面卸载或切换只断开当前 reader，不等同于 Stop。

### 6.1 普通聊天和工作空间的运行提示与停止操作

普通聊天的 `ChatView` 和工作空间面板、弹窗的 `StoryWorkspaceDreamThreadChat` 共用 `ChatPanel`。服务端派发的首轮和确认后的续写没有浏览器的 `chat_client_id`。输入队列可返回 `local_owner=false`、`remote_running=true`，同一 Thread 的 `status` 仍可返回 `running=true`。前者限制发送和排队，后者允许重连并停止主轮次。

| 用户看到的状态 | 操作与反馈 |
|---|---|
| 主轮次运行中，当前浏览器可排队 | 空输入显示“停止生成”。有草稿时显示“发送消息”，发送后进入原队列。 |
| 主轮次运行中，当前浏览器无法排队 | 保留“停止生成”，隐藏其他端提示。输入草稿和按回车均保留原文。 |
| 本端空闲，输入队列报告占用 | 复查同一 Thread 的运行状态。确认空闲后显示其他端提示，保留草稿并停用发送。 |
| 停止请求处理中 | 显示“正在停止”并停用重复操作。收到停止回执或确认空闲后恢复历史。 |
| 已结束，等待新的队列结果 | 旧的占用记录仅限制发送。队列解除占用后恢复发送，草稿由用户自行提交。 |

```mermaid
sequenceDiagram
    actor U as 用户
    participant D as StoryWorkspaceDreamThreadChat
    participant P as ChatPanel
    participant T as Thread API
    U->>D: 打开面板或弹窗
    D->>T: GET messages 和 status
    T-->>D: 历史和 running=true
    D->>P: 同一 Thread 的消息与重连请求
    P->>T: GET stream 和 inputs
    T-->>P: 实时消息，remote_running=true
    P-->>U: 显示停止生成，保留可编辑草稿
    U->>P: 点击停止生成
    P->>T: POST stop
    T-->>P: 当前 Thread 的停止回执
    P->>D: 复查空闲后恢复历史
    P->>T: GET inputs
    T-->>P: remote_running=false
    P-->>U: 保留草稿并恢复发送
```

```mermaid
sequenceDiagram
    participant P as ChatPanel
    participant T as Thread API
    actor U as 用户
    T-->>P: 首次读取空闲，随后 inputs 报告占用
    P->>T: GET status
    alt 主轮次已启动
        T-->>P: running=true
        P->>T: GET stream
        P-->>U: 展示运行中的回复和停止生成
    else 本端仍空闲
        T-->>P: running=false
        P-->>U: 其他端正在处理，保留草稿
        T-->>P: 后续 inputs 读取确认占用解除
        P->>T: 恢复同一 Thread 的历史和状态
    else 状态读取失败
        P-->>U: 保留输入并停用发送
        P->>T: 下次 inputs 仍报告占用时重查 status
    end
```

```mermaid
stateDiagram-v2
    [*] --> Idle
    Idle --> Running: 主轮次运行中
    Idle --> Checking: 队列报告占用
    Checking --> Running: 复查发现主轮次已启动
    Checking --> Remote: 本端仍空闲
    Checking --> Checking: 读取失败且队列仍占用
    Checking --> Idle: 占用解除
    Remote --> Idle: 占用解除后恢复历史
    Running --> Stopping: 用户停止
    Stopping --> Running: 停止未确认且主轮次仍运行
    Stopping --> Refreshing: 已确认空闲
    Running --> Refreshing: 自然结束
    Refreshing --> Idle: 可发送
    Refreshing --> Checking: 新队列结果仍报告占用
```

停止时，Admin 可能仍在处理输入认领或模型调用前的状态写入。ClaudeAgentService 等待这一次写入的回执，使用回执中的版本、原派发标识和原持有者结束输入，再释放本轮资源。等待期间继续响应停止请求，禁止进入模型调用。写入结果无法确认时沿用原有的状态核对流程。

```mermaid
sequenceDiagram
    participant P as ChatPanel
    participant F as ClaudeAgentThreadFactory
    participant S as ClaudeAgentService
    participant A as Admin
    S->>A: claim 或 arm_query
    P->>F: 停止本轮
    F->>S: 取消执行
    alt 认领写入返回 prepared
        A-->>S: 返回新版本
        S->>A: fail_before_query
    else 调用前写入返回 armed
        A-->>S: 返回新版本
        S->>A: fail_after_query
    else 写入结果未知
        S-->>F: 保留核对流程
    end
    P->>F: 读取执行状态
    P->>A: 通过 Dream 读取输入队列
    P->>P: 对话空闲且占用解除后恢复发送
```

### 6.2 确认轮次结束后继续输入

确认轮次可以先送达流结束事件，再写入输入队列终态。`dream_confirmation_service.py` 通过 `drain_chat_agent_turn` 等待 `owner_completion`，在此期间保留派发授权供 `ClaudeAgentService` 写入结果。正常完成后协调器提交确认回执。停止或读取流失败时沿用原有的派发恢复流程。

```mermaid
sequenceDiagram
    participant D as Dream 确认派发器
    participant F as ClaudeAgentThreadFactory
    participant S as ClaudeAgentService
    participant A as Admin
    participant P as ChatPanel
    D->>F: 在原对话执行确认轮次
    F->>S: execute_session
    S-->>D: 经事件流送达结束事件
    D->>F: 等待 owner_completion
    alt 已保存完整回复
        S->>A: continuation-progress complete
        A-->>S: consumed
    else 已确认停止
        S->>A: continuation-progress fail_after_query
        A-->>S: failed
    end
    F-->>D: 后台任务结束
    D->>D: 关闭授权
    opt 确认轮次成功
        D->>A: 提交派发确认回执
    end
    P->>A: 通过 Thread API 读取输入队列
    A-->>P: 原输入已结算
    P->>P: 清除占用提示，保留草稿，恢复发送
```

验收覆盖普通聊天和工作空间。用户在等待时可编辑草稿，队列解除占用后提示消失。用户点击发送后，原对话只收到一条新输入。队列仍有其他活动派发时继续保留草稿并等待。

### 6.3 确认回执与原会话历史

Admin 保存确认派发回执时更新原消息的元数据。历史摘要随之变化，本地会话文件可以保持原样。下一次发送时，`ResumeTranscriptLease.prepare` 核对原会话的用户输入、助手正文、工具调用和结果。匹配时仅更新检查点，沿用原生会话文件与原会话标识。

旧检查点缺少文件长度时，在文件摘要和历史摘要均匹配后补记字节数。用户停止后，若当前输入有对应的失败回执，且本端检查点所记录的字节长度、文件摘要、末条记录和已完成历史均匹配，恢复流程保留这部分原始记录。重建中断部分时，未闭合的工具调用保留聊天过程展示，从重建记录中排除。后续输入按[已结束轮次恢复规则](../multi-platform/cross-platform-chat-continuation.md#已结束轮次缺少本端转录)处理。文件替换前校验消息链并归档原文件。历史中的启动指令、确认动作和工具均不重新执行。

```mermaid
sequenceDiagram
    actor U as 用户
    participant P as ChatPanel
    participant S as ClaudeAgentService
    participant A as Admin
    participant L as ResumeTranscriptLease
    U->>P: 在原对话发送后续消息
    P->>S: 继续原会话
    S->>A: 读取当前历史及摘要
    S->>L: 核对本地会话
    alt 回执变化且原会话内容匹配
        L-->>S: 保留原文件，更新检查点
    else 存在中断的输入
        S->>A: 核对原派发及失败回执
        S->>L: 传入已结束的消息标识
        L-->>S: 保留已核对记录，恢复中断部分
    end
    alt 恢复成功
        S->>A: 使用当前摘要认领新消息
        S-->>P: 在原会话生成一次回复
    else 缺少必要回执或历史无法安全恢复
        S-->>P: 返回恢复错误，保留草稿
        P-->>U: 提示检查后重试
    end
```

## 7. 输出前失败与部分输出后失败

### 7.1 输入入队前的授权拒绝

公开发送接口返回 HTTP 403、`DELEGATION_WORKFLOW_CONTEXT_DENIED` 且 `outcome_unknown=false` 时，本轮尚未认领输入。页面移除本次临时消息，保留草稿并提示“本次消息未发送”。重新加载只读取原对话，用户核对项目后主动发送。结果未知时保留原核对流程。

```mermaid
sequenceDiagram
    actor U as 用户
    participant P as ChatPanel
    participant API as Chat thread API
    participant A as Admin
    U->>P: 发送消息
    P->>API: POST /api/claude-agent
    API->>A: 申请运行授权
    A-->>API: 工作流绑定与申请不匹配
    API-->>P: 403 和授权结果
    alt 明确在启动前拒绝
        P-->>U: 移除本次临时消息，保留草稿
    else 结果待核对
        P-->>U: 保留草稿并提示核对状态
    end
    U->>P: 重新加载对话
    P->>API: 读取历史、运行状态与输入回执
    API-->>P: 返回原对话状态
    P-->>U: 展示最新记录，等待手动发送
```

### 7.2 已进入流式处理的输入

普通聊天、工作台面板与弹窗共用 ChatPanel。输出前连接失败或未收到具体错误码时，页面核对原对话的执行状态、已保存消息和输入回执。对话空闲、最后一条可见消息为本次已保存的用户输入、对应派发明确失败时，保留草稿并允许用户修改后发送或继续输入。用户主动重发使用新消息标识。部分回复、结果待核对及其他业务错误沿用[网关错误恢复规则](../claude-agent/claude-agent-streaming-thread-queue.md#首条消息与网关错误恢复)。

```mermaid
sequenceDiagram
    participant R as Claude runner
    participant API as Chat SSE
    participant P as ChatPanel
    alt 输出前失败
        R-->>API: error + failed terminal
        API-->>P: 失败且无空白 assistant 气泡
        P->>API: 核对历史、运行状态和原输入回执
        alt 空闲且已确认本次输入失败并无回复
            P->>P: 保留草稿并提示可以再次发送
        else 结果待核对
            P->>P: 保留重新加载入口
        end
    else 部分输出后失败
        R-->>API: text-delta
        API-->>P: 保留可见部分输出
        R-->>API: error + failed terminal
        API-->>P: 标记失败并恢复持久化历史
    end
    Note over API: 每个 turn 最多一个 completed/failed/cancelled 终态
```

## 8. 断线重连与页面刷新

```mermaid
sequenceDiagram
    actor U as 用户
    participant P as ChatPanel
    participant API as Thread API
    participant R as 运行中的 turn
    R-->>P: SSE 增量
    P-xR: 浏览器断线或刷新
    P->>API: GET history + status(threadId)
    alt turn 仍运行
        API-->>P: running + reconnect stream
        R-->>P: 后续增量与终态
    else turn 已结束
        API-->>P: completed/failed/cancelled + 完整历史
    end
    Note over P: reducer 以稳定消息/part 标识去重，不重新启动 SDK turn
```

## 9. Slash Skill 建议

```mermaid
sequenceDiagram
    actor U as 用户
    participant P as 共享 Chat composer
    participant API as Plugin/Deck API
    U->>P: 输入 /
    P->>API: 读取 thread receipt、Deck refs 和安装清单
    API-->>P: 已启用、ready、版本与摘要匹配的 Skill
    P-->>U: 显示键盘可操作的 Slash 列表
    U->>P: 选择 /drama-script
    P-->>U: 仅填入“/drama-script ”
    Note over P: 不自动发送，不根据 Episode 产物推导推荐顺序
```

## 10. Observer

```mermaid
sequenceDiagram
    participant S as ClaudeAgentService
    participant B as Shared EventBus
    participant O as DreamObserver
    participant W as Workflow projection
    participant P as Chat SSE
    S->>B: NormalizedAgentEvent
    par 主交互
        B-->>P: Chat SSE
    and 后置业务投影
        B-->>O: 内部事件
        O->>O: 校验 thread/turn/event 顺序并幂等去重
        O->>W: 更新非控制型业务投影
    end
    Note over O: 异常被隔离，不能中断 SSE，也不能反向控制 Agent
```

事件重放或重复到达时，Observer 使用稳定 event/turn/thread 标识幂等；观察到终态后忽略
同一 turn 的迟到业务事件。Observer 不存储第二份 Agent 消息历史，也不决定 Skill、Stop、
确认或 Chat 终态。

## 11. Hook 与 Agent 终态边界

```mermaid
sequenceDiagram
    participant S as ClaudeAgentService
    participant H as DreamArtifactTurnHook
    participant R as Claude runner
    participant W as canonical 工作台
    participant D as .dream 私有投影
    S->>H: before_main_turn：校验授权并记录文件基线
    S->>R: 运行主 Agent
    R->>W: 随机 Skill 或自然语言产生文件
    alt 根 turn 成功
        R-->>S: completed candidate
        S->>H: after_main_turn：扫描、校验、幂等发布
        H->>D: 原子更新 stages/manifest
        H-->>S: 同步完成
        S-->>S: 发布唯一 completed
    else failed/cancelled
        R-->>S: failed/cancelled
        Note over H,D: 不发布本轮半成品
    end
```

Hook 以文件事实工作，不判断 `/drama-*` 的执行顺序，不写 completion fact，也不依赖 Agent
主动调用 MCP 才能保证同步。Hook 失败沿原 turn 失败路径处理，不新增第二终态。

## 12. 权限与数据边界

- Chat 路由校验 thread 所有权；Dream 业务 GET/写命令另行校验 actor、thread、run、workflow。
- 统一协议不取消 workflow 权限、路径 allowlist、schema、摘要、原子发布或数据完整性校验。
- Dream 上下文由服务端反向映射；客户端不能借 `threadId` 读取其他用户的 Run。
- `.dream` 是 Story Workspace 控制面；主 Agent 写 canonical 工作台，Hook 负责私有投影。
- MCP 写工具是辅助能力，不能成为成功、同步或生命周期的唯一依据。

## 13. 验收

- 后台打开笔记时从普通聊天进入已有创作对话，验证笔记保存次数为零、请求省略 `editor_state`。旧客户端附带笔记时核对原 Run 的两项授权和同一对话的回复。普通写作对话继续保存并提交当前笔记。
- 模拟启动前明确拒绝与结果未知两种回执，核对提示、草稿及消息列表。重新加载不触发发送，用户手动重发只提交一次。
- Dream 与 Chat 使用同一 thread history、status、SSE、confirmation、Stop 和 Claude session。
- 普通文本、Unicode、换行、JSON 控制正文和工具消息不被 Dream 额外过滤。
- 输出前失败、部分输出后失败、取消、断线和刷新均只产生一个权威终态。
- 在输入认领和调用前写入期间分别停止，核对结算使用最新回执版本且模型调用次数为零。输出前连接失败后，核对已保存消息只展示一次，重新加载和队列读取均不提交消息，明确重发才提交新输入。
- 只有真实可取消的主 turn 显示 Stop；历史子代理记录不阻塞输入。
- 桌面面板和窄屏弹窗各验证一次停止请求、草稿保留和队列释放。另覆盖首次空闲后启动、自然结束、跨端占用和延迟返回的队列结果，恢复过程提交的新消息数为零。
- 输入 `/` 只展示当前 thread/Deck 实际安装且校验通过的 Skill，选择后不自动发送。
- 页面没有 Episode 阶段推荐按钮、next action、completion fact 或顺序状态机。
- Hook 在成功边界自动发布实际工作台文件；Observer 和 MCP 均不控制主 Agent。
