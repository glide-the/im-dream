# Claude Agent Chat 历史搜索设计

> [Sync] 2026-12-19: 历史搜索和对话工具共用数据库筛选与分页，保留跨页模糊排名。

Scope: Chat 页面右侧「历史对话」面板的搜索入口与居中搜索弹窗；搜索 `chat_thread.title` 与已持久化的 `chat_message.parts` 文本。默认字符模糊匹配；向量检索仅保留 `vector_query` 接口边界。

> [Sync] 2026-06-27: 初版设计与实现对齐：前端历史面板搜索、后端 `/api/claude-agent/threads` 检索参数、插件式 retriever registry、vector placeholder。
> [Sync] 2026-06-28: 前端搜索交互改为历史面板标题栏搜索按钮 + 居中搜索弹窗；默认弹窗显示按时间分组的历史，输入后显示搜索结果摘要。
> [Sync] 2026-06-28: 搜索弹窗移除「新聊天」入口；历史面板打开时主动加载默认历史并显示加载态。

## 1. 背景与问题

历史搜索需要找到较早对话里的内容。旧版 Admin 读取整个搜索范围内的原始消息，工具结果和推理字段随查询进入 Node.js 内存。按更新时间预先截断候选会遗漏较早的高分结果。当前方案在 PostgreSQL 内筛选候选并按游标读取，Dream 跨页比较相似度。

### 目标与边界

历史记录搜索要覆盖标题和之前对话里的信息，避免只按标签或标题关键词导致漏召回。当前不接入向量库，检索器必须可配置、可替换，默认走轻量字符模糊匹配。

与 `mcp__user__get_sessions_range` 保持一致的边界：

- `retrieval_mode`: `fuzzy` / `auto` / `vector`；
- `vector_query`: 只定义接口，不访问向量数据库；
- `auto + vector_query`: 当前降级到 `fuzzy` 并返回 warning；
- `vector`: 返回 `vector_retrieval_unavailable`，明确说明未配置向量库。

## 2. 概念与规则

入口在 Chat 页面右上角「更多」菜单里的「历史对话」面板。打开历史面板后：

1. 面板标题栏显示「搜索历史对话」图标按钮，位置在「关闭」按钮旁边；
2. 点击搜索按钮打开居中弹窗，弹窗顶部为搜索输入框和关闭按钮；
3. 输入为空时，弹窗显示按更新时间分组的历史列表，不显示「新聊天」入口；
4. 输入内容后按 debounce 请求 `/api/claude-agent/threads`；
5. 后端搜索范围默认为 `search_scope=all`，覆盖标题和消息文本；
6. 返回结果在弹窗中显示对话图标、标题、命中摘要和更新时间标签；
7. 命中消息正文时，在 thread 标题下显示一行命中摘要；
8. 无搜索结果时显示「未找到匹配会话」；
9. 点击结果仍走原有 `GET /api/claude-agent/threads/{thread_id}/messages` 加载会话，并关闭搜索弹窗。

## 3. API 合同

`GET /api/claude-agent/threads` 在普通列表模式下调用 `chat-thread.list`，按更新时间降序读取当前用户的对话摘要。

搜索参数：

| Param | Type | Default | 说明 |
|---|---:|---|---|
| `query` | string | empty | 自然语言、标题片段或对话内容片段。存在时启用检索路径 |
| `search_scope` | `all` / `title` / `messages` | `all` | 搜索标题、消息文本或两者 |
| `retrieval_mode` | `fuzzy` / `auto` / `vector` | `INK_AGENT_CHAT_HISTORY_RETRIEVAL_MODE` or `fuzzy` | 检索器选择 |
| `vector_query` | JSON object string | empty | 向量检索预留接口 |
| `min_score` | number 0-1 | `INK_AGENT_CHAT_HISTORY_FUZZY_MIN_SCORE` or `0.35` | fuzzy 最低分 |
| `limit` | integer | `INK_AGENT_CHAT_HISTORY_SEARCH_LIMIT` or unlimited | 最大返回条数 |
| `offset` | integer | 0 | 按全局匹配排名跳过的条数 |
| `deck_id` | string | empty | 限定当前用户在指定卡片结构中的对话 |

响应示例：

```json
{
  "threads": [
    {
      "id": "thread-1",
      "title": "论文初筛流程",
      "created_at": "2026-06-26 10:00:00",
      "updated_at": "2026-06-27 09:00:00",
      "match": {
        "strategy": "fuzzy",
        "retriever": "fuzzy",
        "score": 1,
        "fields": ["messages"],
        "excerpt": "之前讨论过向量库先不接入，只保留接口。"
      }
    }
  ],
  "retrieval": {
    "mode": "fuzzy",
    "query": "向量库 接口",
    "search_scope": "all",
    "min_score": 0.35,
    "limit": null,
    "vector": "interface_only",
    "retriever": "fuzzy"
  }
}
```

## 4. 检索器设计

实现位置：

- `backend/routers/claude_agent.py` 的公开历史搜索和 `thread.list(query)` 共用 `_search_thread_history`。工具只返回标识、标题和时间。
- `backend/services/admin_data/chat_data.py` 按当前主体逐页调用 `chat-thread.search-page`。Admin 的 `ChatThreadRepository` 在 PostgreSQL 中按账户、可选 Deck 和范围筛选。每页最多 100 条候选，按更新时间降序、空时间在末、同时间标识降序读取，游标保留微秒。空查询或只搜标题时跳过消息表。
- 正文按消息时间和消息标识、片段顺序提取文本。整句与分词在数据库内按字面量匹配，返回分数和至多 512 个字符的摘录。未命中时按字符重合与长度比例上界筛选，交给 Dream 计算字符相似度。单条输入超出首段时，以同一对话标识、更新时间和已读字符数续读。数据库忽略无法解码的消息、推理内容及工具结果。
- `backend/claude_agent/thread_retrieval.py` 只保留已评分的结果摘要。分数相同时保持候选顺序。指定条数时保留前 `offset + limit` 条，满分结果足够时停止读取。网页和原生客户端未指定条数时沿用配置的返回范围。

插件接口：

```python
class ChatThreadRetriever(Protocol):
    name: str

    def search(
        self,
        candidates: Iterable[dict[str, Any]],
        config: ChatThreadSearchConfig,
    ) -> ChatThreadRetrievalOutcome:
        ...
```

当前插件：

| Retriever | Mode | 行为 |
|---|---|---|
| `FuzzyChatThreadRetriever` | `fuzzy` / `auto` fallback | 对 title/messages 做字符包含、分词包含和 `SequenceMatcher` 排序 |
| `VectorChatThreadRetriever` | `vector` | 返回未配置错误，不访问 DB |

## 5. 业务时序图

```mermaid
sequenceDiagram
    participant U as User
    participant FE as ChatView History Panel
    participant SD as Search Dialog
    participant API as GET /api/claude-agent/threads
    participant DB as AdminChatData
    participant PG as ChatThreadRepository / PostgreSQL
    participant REG as ChatThreadRetrieverRegistry
    participant FZ as FuzzyChatThreadRetriever

    U->>FE: Open History
    FE->>API: GET /threads
    API->>DB: chat-thread.list
    DB-->>API: newest threads
    API-->>FE: {threads}
    FE-->>U: Render default history

    U->>FE: Click search button
    FE->>SD: Open centered dialog
    SD-->>U: Render search input + grouped history

    U->>SD: Type search query
    SD->>API: GET /threads?query=...&search_scope=all&retrieval_mode=fuzzy
    API->>REG: search_chat_threads(candidates, config)
    REG->>FZ: search(candidates, config)
    loop 候选仍有下一页且满分结果不足
        FZ->>DB: iter_search_threads
        DB->>PG: chat-thread.search-page 查询、范围、最低分、游标
        PG-->>DB: 摘录、分数、待评分的文本片段和下一页标记
        opt 单条候选还有待评分文本
            DB->>PG: 同一标识、更新时间和 text_offset
            PG-->>DB: 返回下一段文本及 more_text
        end
        DB-->>FZ: 逐条返回候选
        FZ->>FZ: 计算字符相似度并按分数保留摘要
    end
    FZ-->>REG: ranked threads + match metadata
    REG-->>API: ChatThreadRetrievalOutcome
    API-->>SD: {threads, retrieval, warnings?}
    SD-->>U: Render matched threads + excerpts

    U->>SD: Click result
    SD->>FE: Close dialog + select thread
    FE->>API: GET /threads/{thread_id}/messages
    API->>DB: chat-message.page
    DB-->>API: persisted messages
    API-->>FE: {thread, messages}
    FE-->>U: Switch active chat
```

## 6. 边界与降级

Admin 先发布分页操作。Dream 在能力摘要匹配后启用搜索。旧版 Dream 仍可调用原操作，Admin 在数据库内聚合文本并限制响应规模。新版 Dream 遇到缺失能力、权限错误或后续页读取失败时终止本次请求。

```mermaid
sequenceDiagram
    actor U as 用户
    participant UI as ChatView
    participant API as claude_agent_list_threads
    participant A as AdminChatData
    U->>UI: 输入关键词
    UI->>API: 请求搜索
    API->>A: 按页读取候选
    alt 缺少分页能力或权限
        A-->>API: 返回授权或能力错误
    else 后续页失败或续读对话已更新
        A-->>API: 返回读取错误
    end
    API-->>UI: 搜索失败，丢弃本次部分结果
    UI-->>U: 显示加载失败
    U->>UI: 恢复授权后重新输入或修改关键词
    UI->>API: 从首个游标重新搜索
    API->>A: 重新读取候选
    A-->>API: 返回候选
    API-->>UI: 返回完整排名
    UI-->>U: 展示结果或空状态
```

```mermaid
stateDiagram-v2
    [*] --> 分组历史
    分组历史 --> 搜索中: 输入查询
    搜索中 --> 搜索中: 翻页或更换关键词
    搜索中 --> 搜索结果: 当前请求有匹配
    搜索中 --> 无结果: 当前请求无匹配
    搜索中 --> 加载失败: 授权或读取失败
    加载失败 --> 搜索中: 重新输入
    搜索结果 --> 搜索中: 修改查询
    无结果 --> 搜索中: 修改查询
    搜索中 --> 分组历史: 清空输入
    搜索结果 --> [*]: 打开对话
```

验收覆盖跨账户与 Deck 隔离、相同时间和空时间翻页、末尾关键词、长文本续读、标题范围、模糊排名、后续页失败及旧版响应上限。大消息测试单独核对数据库传输量和服务响应大小。

- 空 query：保持原列表，不进入全文候选聚合。
- 无结果：前端显示搜索空态，不自动创建新对话。
- 无消息文本：仍可按 title 命中。
- `retrieval_mode=vector`：返回 `ok=false` + `vector_retrieval_unavailable` + `retrieval.vector="interface_only"`。
- `retrieval_mode=auto` 且传 `vector_query`：返回 warning 并降级 fuzzy。
- 旧 `/api/claude-agent/chat-history` 不改变；Chat 页面使用 `/api/claude-agent/threads`。
