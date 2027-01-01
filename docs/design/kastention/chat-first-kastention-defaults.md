<!-- [Sync] 2027-01-01: 系统卡片停止初始化旧版剧本创作团队，首发复核实际 Agent 类型。 -->
<!-- [Sync] 2026-11-03: Kastention register设计目录及文件名迁移；同步文档引用，业务定义与执行行为保持。 -->
<!-- [Sync] 2026-11-03: Kastention设计目录及文件名迁移；同步文档引用，业务定义与执行行为保持。 -->
<!-- [Sync] 2026-11-19: Web 保存目录优先显示，默认对齐后台执行。 -->
# Chat 首发与系统卡片初始化

> 状态：有效；Deck 管理交互以 [`README.md`](./README.md) 为准。
> 更新于 2027-01-01

## 1. 范围

本设计定义 Chat 首发入口、系统卡片初始化与旧版副本的可见范围。剧本创作由用户选择的 Dream Agent 发起。详见[首轮与工作台交互](../dream-agent/business-interaction-design.md)。

## 2. 有效业务事实

| 功能单元 | 当前规则 | 边界 |
|---|---|---|
| 登录默认入口 | 已认证根路径使用 `replaceState` 进入 `/story-workspace/chat` | 合法深链接保持原目标 |
| 主导航 | 直接显示 Chat、Dream、Decks；Writing、Timeline、Analysis 位于“更多” | 复用现有路由，不复制业务页面 |
| 系统卡片 | 仅初始化可用模板，包括音乐创作 | 下架旧版剧本创作团队，按来源标识识别 |
| 旧账号对账 | 显式调用幂等对账入口，且只处理严格识别、未被用户修改的默认事实 | 缺少 capability 时 fail closed，不在 GET 中偷偷写入 |
| 选择角色 | 保存 Dream Agent 类型后可转到 Chat 使用 | 输入文字后进入本次剧本工作台 |
| 历史对话 | 保留卡片、角色和对话关联 | 原对话继续使用原绑定 |

## 3. 状态与异常

- 根路径认证未完成：先完成身份恢复，不提前改写合法深链接。
- 默认 Deck 对账失败：保留已显示的目录，后续再次进入沿原对账入口尝试。
- Deck 列表为空：默认对账期间显示加载提示。完成后显示新增卡片或原空状态和“创建 Deck”。
- 权限不足：服务端返回 403，列表或详情不泄露不可访问 Deck。
- 已选卡片失效时保留素材，用户可重新选择。
- 市场、发布、安装：当前页面没有入口、状态、占位按钮或后台请求。

## 4. 关键流程

### Web 目录首屏与默认对齐（2026-11-19）

`DeckManager` 先读 `GET /api/decks/catalog`。已保存的卡片可立即操作。空目录在默认对齐期间沿用加载提示，失败或无新增时显示原空态。当前会话内并发进入同一页面时共享 `POST /api/decks/defaults/reconcile` 的在途请求，返回 `reconciled: true` 时刷新目录。后台失败保留已显示目录，离开页面或切换账号后丢弃旧页面结果。

```mermaid
sequenceDiagram
    actor User as 用户
    participant Manager as DeckManager
    participant Catalog as listDecksWithVoices
    participant Repair as reconcileDefaultDeckPlugin
    User->>Manager: 打开卡片结构
    Manager->>Catalog: 读取当前账号的目录
    Catalog-->>Manager: 已保存目录
    Manager-->>User: 显示卡片或准备提示
    Manager->>Repair: 发起或共享后台对齐
    alt 产生变更
        Repair-->>Manager: reconciled 为 true
        Manager->>Catalog: 重新读取
        Catalog-->>User: 展示更新后的目录
    else 无变更或失败
        Repair-->>Manager: 结束本次尝试
        Manager-->>User: 展示已保存目录或原空态
    end
```

### Chat-first 入口

```mermaid
sequenceDiagram
    actor U as 用户
    participant A as App / Auth
    participant R as Story Workspace Router
    participant C as Chat
    U->>A: 在根路径完成登录
    alt pathname 为 /
        A->>R: replaceState(/story-workspace/chat)
        R->>C: 渲染生产 Chat
        C-->>U: 选择已有 Deck 并开始对话
    else 合法深链接
        A->>R: 保留 pathname 与 search
        R-->>U: 渲染原目标页面
    end
```

## 5. 验收

1. 登录、注册和已认证根路径刷新进入 canonical Chat，合法深链接不被覆盖。
2. 主导航的 Chat、Dream、Decks 与“更多”保持现有键盘和焦点语义。
3. 旧版剧本创作团队退出系统初始化。个人同名卡片与改过的副本继续可见。
4. 选择 Dream Agent 并发送文字后打开对应的创作工作台。
5. 默认 Deck 对账继续复用生产 API，失败时不产生客户端伪状态或运行时 DDL。
6. 桌面与窄屏无页面级横向溢出，相关静态测试、构建和 Playwright 通过。

## 6. 对应实现

- `frontend/app/_dream/App.tsx`
- `frontend/app/_dream/components/DeckManager.tsx`
- `frontend/app/_dream/components/DeckEditorModal.tsx`
- `frontend/app/_dream/views/story-workspace/StoryWorkspaceDreamLaunch.tsx`
- `frontend/e2e/chat-first-deck-defaults.spec.ts`
- `frontend/e2e/chat-dream-agent-refactor.spec.ts`
