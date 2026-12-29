<!-- [Sync] 2026-12-26: 个人 Token 管理接口和允许使用的资源。 -->
<!-- [Sync] 2026-11-12: 统一AI/笔记数据库快照、匿名阅读和当前用户失效管理接口。 -->
<!-- [Sync] 2026-11-12: 记录认证笔记发布与独立匿名快照读取。 -->
<!-- [Sync] 2026-11-03: Kastention产品需求目录及文件名迁移；同步文档引用，业务定义与执行行为保持。 -->
<!-- [Sync] 2026-11-03: Kastention设计目录及文件名迁移；同步文档引用，业务定义与执行行为保持。 -->
<!-- [Sync] 2026-11-03: Deck功能展示名统一为Kastention与卡片结构；原概念、接口、数据及历史定义保持。 -->
<!-- [Sync] 2026-10-14: add owner-scoped report history pagination; existing list/save and task protocols remain unchanged. -->
<!-- [Sync] 2026-10-07: document owner-scoped scheduled Thread activity reads and fail-closed operation requirements. -->
<!-- [Sync] 2026-09-15: document Registry103 current-user picture-history reads and failure behavior. -->
<!-- [Sync] 2026-09-29: document owner-scoped Chat turn-navigation excerpts and no-store response. -->
<!-- [Sync] 2026-09-15: document Registry101 aggregate import, calendar recovery and first-login completion. -->
<!-- [Sync] 2026-09-15: record complete Admin Deck list modes and remaining SQL source candidates. -->
<!-- [Sync] 2026-09-15: record Admin-owned Deck detail and unchanged legacy Memory projection. -->
<!-- [Sync] 2026-09-15: index five Admin Deck writes, shared schema gate and closed deletion feedback. -->
<!-- [Sync] 2026-10-07: document tool availability, tool_choice and server-owned scheduled auto/manual execution policy. -->
<!-- [Sync] 2026-09-15: record four original Voice mutation results and safe unknown write IDs. -->
<!-- [Sync] 2026-09-15: preserve nine social responses, closed business errors and unknown write IDs. -->
<!-- [Sync] 2026-09-15: document source-bound Admin refs and safe public validation. -->
<!-- [Sync] 2026-09-15: document typed Admin preference get/save, required nullable wire and unknown result behavior. -->
<!-- [Sync] 2026-09-15: document Admin-backed public Deck versions, exact capabilities and unknown-result recovery. -->

五公开Deck写操作的正常流程、状态、原错误/删除反馈与验收以[现行稿](../docs/design/deck-mutations-current.md)为准；尚未迁移的list/detail/create/default/安装metadata保留依赖。

# Ink & Memory API Documentation

> 命名说明（2026-11-03）：Deck 功能的英文展示名称统一为 **Kastention**，中文统一为 **卡片结构**。本文保留 Deck 的原有概念定义、业务规则与技术标识；页面文字按[现行命名规则](../docs/prd/kastention/kastention.md#当前功能名称)显示。

> [Sync] 2026-09-16: Admin DTO APIs own all production persistence; Dream has no database initialization or SQL path.
> [Sync] 2026-09-15: Settings GET/PUT, Chat snapshots and active-turn SystemConfig reads use exact Admin operations; failures do not fall back to Dream persistence.
> [Sync] 2026-09-15: Reflections config GET/PUT/DELETE and memory-init ownership/config reads use Admin OAuth operations before filesystem access.
> [Sync] 2026-09-15: Agent recent Session prompt context uses Admin `session.list` through the bound turn owner; Admin failures stop before Runtime.
> [Sync] 2026-09-15: Chat `mcp__user__get_sessions_range` uses the same turn owner through a private loopback broker; the child receives no actor, database or Admin credential.
> [Sync] 2026-09-13: Claude Agent `resume` is intent only. After actor/thread
> authorization, the server verifies the DB Claude ID in the current Runtime
> project. Missing records start a fresh Claude session in the same business
> thread, retaining note links and history; database/access faults fail closed.
> See [resume contract](../docs/design/claude-agent/claude-session-resume-resolution.md).
<!--
[Input] Backend FastAPI routes and deployment public URL configuration.
[Output] Human-readable API reference for authenticated app APIs and public utility endpoints.
[Sync] 2026-06-14: document public SEO endpoints generated from INK_PUBLIC_BASE_URL and INK_BACKEND_PUBLIC_BASE_URL.
[Sync] 2026-06-15: remove /ink-and-memory frontend path prefix from public SEO endpoint notes.
[Sync] 2026-08-31: document curated latest-first Blog and Knowledge Base references in llms.txt.
[Sync] 2026-06-21: document system-config sandbox network policy fields.
[Sync] 2026-06-23: document Google OAuth, auth cookie aliases, and OAuth Device Flow endpoints.
[Sync] 2026-08-14: document transactional default Free provisioning and Admin-default model resolution for email and Google registration.
[Sync] 2026-08-14: document screenplay-only Deck visibility and atomic drama-forge v1.0.1 binding on Deck creation.
[Sync] 2026-08-14: document explicit zero-ref default screenplay Deck reconciliation.
[Sync] 2026-08-15: document missing default creation for legacy actors through the same reconciliation route.
[Sync] 2026-08-16: document transactional Deck deletion and preserved-dependency conflicts.
[Sync] 2026-08-16: document exact runtime binding history used by the folded Deck version panel.
[Sync] 2026-08-16: document capability-gated Deck draft/preview/explicit content commit/history.
[Sync] 2026-08-17: document Deck-filtered Chat history and corrected related-thread/binding deletion semantics.
[Sync] 2026-08-22: document per-thread CLAUDE_CODE_TMPDIR and the Workspace Mode disabled runtime-only boundary.
[Sync] 2026-08-22: restore authenticated Claude MCP Resources configuration, OAuth lifecycle, inventory, and removal contracts.
[Sync] 2026-08-25: replace the stale Claude CLI MCP contract with managed-PostgreSQL CRUD, standard-SDK discovery, encrypted OAuth, and automatic browser callback semantics.
[Sync] 2026-08-22: document retryable Claude Agent capacity and memory-pressure SSE errors.
[Sync] 2026-08-29: document the authenticated Notion connector capability catalog, parsed Skill detail, and revision-aware stable-ID Markdown file reads.
[Sync] 2026-08-29: capability schema v2 derives Skill metadata/files from the installed package and operations from the real Read hook/workspace materializer entrypoints.
[Sync] 2026-08-31: remove daily-picture mutation/generation and legacy voice-analysis APIs; historical picture reads remain.
[Sync] 2026-09-02: document stable Chat message pages, latest-ID stabilization, and legacy full-history compatibility.
[Sync] 2026-09-02: document final-only assistant pages and owned exact-id process detail.
[Sync] 2026-09-06: document explicit loopback MCP discovery without weakening other non-global IP or redirect denials.
-->

**Version:** 2.0.0
**Base URL:** `http://localhost:8765` (dev backend) | `https://ink-backend.suoxya.com` (prod backend). Public app URLs in crawler files come from `INK_PUBLIC_BASE_URL`; backend API links come from `INK_BACKEND_PUBLIC_BASE_URL`.

公开 `/api/friends` 的generate/use、requests/list/accept/reject、friends/list/remove、timeline/full九入口消费Admin当前OAuth领域合同。公开ID仍为整数，nullable时间保持微秒ISO；原closed `success:false/error` 返回400 detail，timeline null返回403，full null/empty返回404。写timeout/未知响应返回安全error_code、original request_id与outcome_unknown，不自动重发；用户body不提供acting user_id。邀请码policy/原子关系转换由Admin执行，原默认行为保持。详见[好友现行设计](../docs/design/social-friendship-current.md)。

公开Voice POST/create、PUT/update、DELETE/delete、POST/fork分别消费voice.create/update/delete/collect。响应仍为voice_id或success:true；changed:false原404，create/fork closed错误原400；未知写保留original request_id/outcome_unknown，不自动重发。Memory仅接受finite对象，None省略/empty/false/0按原行为保留。详见[Voice现行稿](../docs/design/voice-crud-current.md)。

## Authentication

Dream uses `Authorization: Bearer <credential>`. Normal app requests carry the Admin OAuth access token. The settings endpoints below require a regular user login. The restricted personal Bearer routes accept a Dream personal token. Never send credentials in a URL.

### 个人访问 Token

Use a normal authenticated Dream session to manage the caller's credentials. Responses use `Cache-Control: no-store`. The body must omit user IDs, scopes and token values.

| Method and path | JSON input | Successful JSON |
| --- | --- | --- |
| GET `/api/settings/tokens` | None | `{items: TokenMetadata[]}` |
| POST `/api/settings/tokens` | `{"label":"Quest","permission":"read","days":30}` | `{item: TokenMetadata, token: string}` once |
| POST `/api/settings/tokens/{token_id}/renew` | `{"days":7}` | `{item: TokenMetadata}` with days added to the current expiry |
| POST `/api/settings/tokens/{token_id}/revoke` | None | `{item: TokenMetadata}` with a stable revocation time |

`TokenMetadata` carries the UUID `id`, `label`, `permission`, `created_at`, `expires_at`, nullable `revoked_at` and nullable `last_used_at`. Timestamps include timezone information. Send a printable, nonblank label up to 64 characters, permission `read` or `agent`, and 7, 30 or 90 days. Use a fresh list after a transport failure. Never retry a create or renewal blindly. Revoke an issued credential whose secret was lost.

External clients send the personal credential to the Dream backend over HTTPS using `Authorization: Bearer <personal-token>`. Check connectivity with `GET /api/me`. The token grants access to the following exact operations within the owner's existing permissions.

- Both levels allow GET on `/api/me`, `/auth/me`, `/api/claude-agent/threads` and the `messages`, `status` and `stream` suffixes of `/api/claude-agent/threads/{thread_id}/`.
- The agent level adds POST on `/api/claude-agent`, `/api/claude-agent/threads` and `/api/claude-agent/threads/{thread_id}/inputs`. Agent actions may use tools and incur costs.
- Invalid or inactive credentials return 401. Disallowed methods on protected resources or insufficient permissions return 403. Management returns 404 for an unknown or unowned ID, 409 for inactive renewal and 422 for invalid input. Infrastructure failures must not grant access.
- Dream calls Admin's internal `POST /api/internal/dream/v1/personal-tokens` with service and user credentials. The resolve operation returns a short-lived internal grant. External clients never receive it. See [authorization design](../docs/design/web-bearer-auth.md#个人访问-token).

---

## Public SEO Endpoints

These endpoints do not require authentication. The frontend nginx service proxies root-level requests for these files to the backend so crawler content stays environment-driven.

### GET `/robots.txt`

Returns crawler policy for the public app. Search visibility crawlers such as `GPTBot`, `OAI-SearchBot`, `ChatGPT-User`, `ClaudeBot`, and `PerplexityBot` can access the public app path, while private API and websocket paths are excluded.

### GET `/sitemap.xml`

Returns an XML sitemap for the public SPA surface using `INK_PUBLIC_BASE_URL` as the canonical app URL.

### GET `/llms.txt`

Returns a structured AI-search summary describing Ink & Memory, primary public pages, a latest-first Blog and Knowledge Base list, product facts, keywords, backend API origin, and authenticated API boundaries. The newest bilingual connector essay points only to its published Medium and WeChat originals; no unpublished site URL is synthesized.

---

## Auth Endpoints

### POST `/api/register`

Register a new user.

The successful response is emitted only after the Admin-owned PostgreSQL
registration triggers have created the canonical user's billing projection,
active Free subscription, current-period Token allowance, and activation
event in the same transaction. Dream does not write or reconstruct billing
state. Google OAuth signup has the same postcondition because it uses the same
canonical user creation path.

The Free plan's Admin-owned default entitlement supplies the effective model
when the user has not saved an explicit model preference. Dream does not copy
that alias into a second registration-time default; Settings and Claude Agent
resolve the live callable `defaultModelAlias` from the Gateway catalog.

**Request:**
```json
{
  "email": "user@example.com",
  "password": "password123",
  "display_name": "Optional Name"
}
```

**Response:**
```json
{
  "token": "eyJhbGciOiJIUzI1...",
  "user": {
    "id": 1,
    "email": "user@example.com",
    "display_name": "Optional Name"
  }
}
```

**Errors:**
- `400` - Email/password missing or password < 6 chars
- `400` - Email already exists
- `503` - Canonical user/default Free provisioning transaction could not
  commit; retry after the registration dependency is restored

---

### POST `/api/login`

Login with email and password.

**Request:**
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "token": "eyJhbGciOiJIUzI1...",
  "user": {
    "id": 1,
    "email": "user@example.com",
    "display_name": "Optional Name"
  }
}
```

**Errors:**
- `401` - Invalid email or password

---

### GET `/api/me`

Get current user info from token.

**Headers:** `Authorization: Bearer <token>`

**Response:**
```json
{
  "id": 1,
  "email": "user@example.com",
  "display_name": "Optional Name",
  "created_at": "2025-11-02 05:20:53"
}
```

**Errors:**
- `401` - Missing or invalid token
- `404` - User not found

---

### GET `/auth/me`

Alias of `/api/me`. Accepts the same OAuth and personal Bearer credentials.

---

### POST `/auth/logout`

Revokes the current refresh token when present and clears auth cookies.

**Headers:** `Authorization: Bearer <token>` or auth cookie

**Response:**
```json
{
  "success": true
}
```

---

### GET `/oauth/google/login`

Starts Google OAuth/OIDC login through the Python backend Authlib client.

**Query:**
- `return_to` - Optional frontend-relative path to return to after login, for example `/` or `/oauth/device/verify?user_code=ABCD-1234`.

**Response:** `302` redirect to Google.

---

### GET `/oauth/google/callback`

OAuth callback registered in Google Cloud Console. The backend validates OAuth
state through the session cookie, exchanges the Google code, binds or creates
the local user (including transactional default Free provisioning for a new
canonical user), then issues this system's own access/refresh tokens.

**Response:** `302` redirect to frontend with auth cookies set.

**Errors:** redirects to the frontend with `auth_error`.

---

## OAuth Device Flow Endpoints

### POST `/oauth/device/code`

Create a Device Authorization request for CLI/Desktop/Agent/MCP clients.

**Request:**
```json
{
  "client_id": "ink-cli",
  "scope": "profile"
}
```

**Response:**
```json
{
  "device_code": "opaque-device-code",
  "user_code": "ABCD-1234",
  "verification_uri": "http://localhost:5173/oauth/device/verify",
  "verification_uri_complete": "http://localhost:5173/oauth/device/verify?user_code=ABCD-1234",
  "expires_in": 600,
  "interval": 5
}
```

---

### GET `/oauth/device/verify`

Returns verification metadata for the browser confirmation page.

**Query:** `user_code=ABCD-1234`

---

### POST `/oauth/device/verify`

Approve or deny a pending user code. Requires the browser user to be logged in.

**Headers:** `Authorization: Bearer <token>` or auth cookie

**Request:**
```json
{
  "user_code": "ABCD-1234",
  "approve": true
}
```

---

### POST `/oauth/token`

Supports Device Code Grant and refresh-token rotation.

**Device Code Request:**
```json
{
  "grant_type": "urn:ietf:params:oauth:grant-type:device_code",
  "device_code": "opaque-device-code",
  "client_id": "ink-cli"
}
```

**Success:**
```json
{
  "access_token": "eyJhbGciOiJIUzI1...",
  "refresh_token": "opaque-refresh-token",
  "token_type": "Bearer",
  "expires_in": 900
}
```

**OAuth errors:**
```json
{
  "error": "authorization_pending",
  "error_description": "Authorization has not completed yet."
}
```

Known Device Flow errors include `authorization_pending`, `slow_down`,
`expired_token`, `access_denied`, `invalid_grant`, and `invalid_client`.

---

## Migration Endpoint

### POST `/api/import-local-data`

One-time import of localStorage data on first login. Dream parses each legacy
field independently, then sends the accepted Session, Picture, Preferences and
Report collections to the Admin `local-data.import` aggregate. Admin validates
the current OAuth owner and commits all accepted categories in one transaction.

**Headers:** `Authorization: Bearer <token>`

**Request:**
```json
{
  "currentSession": "{\"cells\": [...]}",
  "calendarEntries": "{\"2025-11-01\": [...]}",
  "dailyPictures": "[{\"date\": \"2025-11-01\", \"base64\": \"...\"}]",
  "voiceCustomizations": "{\"Logic\": {...}}",
  "metaPrompt": "Be helpful",
  "stateConfig": "{\"states\": {...}}",
  "selectedState": "happy",
  "analysisReports": "[{\"type\": \"echoes\", \"data\": {...}}]",
  "oldDocument": "{\"document\": \"...\"}"
}
```

All fields are optional and unknown fields are rejected. Values that represent
objects or collections must be JSON-stringified. A malformed field contributes
zero records while other valid fields can still import. A historical Report
without a `timestamp` receives one request-scoped UTC timestamp; an existing
timestamp must be a safe integer containing Unix milliseconds.

**Response:**
```json
{
  "success": true,
  "imported": {
    "sessions": 6,
    "pictures": 2,
    "preferences": 4,
    "reports": 3
  }
}
```

**Errors:**
- `400` - Invalid Admin DTO or calendar recovery value
- `401` - Missing or invalid token
- `403` - OAuth scope is insufficient
- `409` - A Session ID belongs to another user
- `422` - The public request contains an unknown field or wrong field type
- `503` - Admin capability, transport, receipt, or response validation failed

An unknown write result is resolved only through the original request receipt;
Dream does not resend the aggregate or fall back to its database helper.

### POST `/api/import-calendar-recovery`

Accepts the closed body `{ "calendarEntries": "<JSON object>" }`, normalizes
only Session entries, and calls the same Admin aggregate. The response remains
`{ "success": true, "imported": { "sessions": n } }`. Missing input returns
`400 calendarEntries required`; malformed calendar JSON returns the fixed
`400 Failed to parse calendar` response without echoing the input.

### POST `/api/mark-first-login-completed`

Calls Admin `first-login.complete` with the current OAuth actor. Missing,
incomplete, and already-complete preference rows all produce the existing
public response `{ "success": true }` after Admin confirms the stored state.

---

## System Config

### GET `/api/system-config`

Returns the current user's Settings configuration as a JSON object. The route
uses the request's OAuth actor with Admin `user-system-config.get`; invalid or
unavailable Admin data fails closed and is not replaced by local defaults.

Known fields include:

```json
{
  "provider": "anthropic",
  "model": "claude-sonnet-4-20250514",
  "system_prompt": "You are...",
  "workspace_enabled": true,
  "sandbox_network_mode": "allowlist",
  "sandbox_network_allowed_domains": ["raw.githubusercontent.com", "github.com"],
  "sandbox_fs_allowed_write_paths": ["/data/out"],
  "im_full_access_enabled": false,
  "theme": "system",
  "env_vars": {
    "ANTHROPIC_MODEL": "claude-sonnet-4-20250514"
  }
}
```

### PUT `/api/system-config`

Merges accepted fields into the current user's Settings configuration through
Admin `user-system-config.patch`. After Admin confirms the patch, Dream performs
an independent fresh `user-system-config.get` and returns that public projection.
Unknown keys are ignored. `sandbox_network_mode` accepts `disabled`,
`allowlist`, or `open`. `sandbox_network_allowed_domains` is sanitized to a
flat domain-pattern list; use `open` mode instead of sending a bare `*`.
`sandbox_fs_allowed_write_paths` is sanitized to absolute paths only
(trailing slashes stripped, deduped, capped).

The sandbox network fields are consumed on the next Claude Agent workspace
initialization and written to the thread-local `.claude/settings.json`
`sandbox.network` block; `sandbox_fs_allowed_write_paths` is appended to the
`sandbox.filesystem.allowWrite` list after the thread workspace and the exact
server-owned Claude Code temp root (`CLAUDE_CODE_TMPDIR`, default
`{AGENT_CWD}/{thread_id}/.claude-tmp`, canonicalized, created as `0700` before
the subprocess starts, and always allowed when the sandbox is enabled). The
application does not broadly allow `/tmp` or guess per-UID/dynamic `cwd-*` paths.
This runtime-only directory is prepared even when Workspace Mode is disabled;
that does not initialize the full workspace, pass `cwd`, inject workspace
context, or expose file surfaces.

---

## Reflections Section Configuration

All routes require the normal Dream bearer token. `section` is one of
`echoes`, `traits`, or `patterns`.

### GET `/api/reflections/config/{section}`

Reads the user's custom prompt-file object through Admin
`reflections-section-config.get`, merges accepted files over Dream's static
section defaults, and returns the display fields, `usedCustomConfig`, and the
effective `prompt_files`. Invalid or corrupt Admin data fails closed.

### PUT `/api/reflections/config/{section}`

Accepts `{ "prompt_files": { "WORKFLOW.md": "..." } }`. Dream trims non-empty
content and keeps only the five supported prompt filenames, then sends the raw
JSON object through Admin `reflections-section-config.save`. The response keeps
the existing `{ saved, section, updatedFiles }` shape. An unknown write result
is recovered only with the original request ID and is never resent.

### DELETE `/api/reflections/config/{section}`

Calls Admin `reflections-section-config.delete` and returns the existing
`{ "reset": true, "section": "..." }` response whether or not a custom row
previously existed. Like save, an unknown delete result is resolved only from
the original request receipt and never sends another write.

### POST `/api/reflections/memory-init`

Accepts `{ "threadId": "...", "section": "echoes" }`. After request and
section validation, Dream uses Admin Chat data to confirm that the current user
owns the Thread, reads the custom section configuration through Admin, merges
it over static defaults, and writes the five prompt files plus
`memory/procedural/analysis_state.json`. A missing Thread returns `404`.
Authentication, ownership, capability, or configuration failure occurs before
filesystem access. The async Reflections task APIs use the published Admin
worker authority and strict task/result/event/report operations; Dream retains
Agent execution, EventBus, SSE and workspace files.

---

## Session Storage

### POST `/api/sessions`

Save or update a session.

**Headers:** `Authorization: Bearer <token>`

**Request:**
```json
{
  "session_id": "my-session-123",
  "name": "My Session Name",
  "editor_state": {
    "cells": [
      {"type": "text", "content": "Hello world"}
    ],
    "commentors": []
  }
}
```

**Response:**
```json
{
  "success": true
}
```

---

### GET `/api/sessions`

List all sessions for current user (metadata only, no editor_state).

**Headers:** `Authorization: Bearer <token>`

**Response:**
```json
{
  "sessions": [
    {
      "id": "session-123",
      "name": "My Session",
      "created_at": "2025-11-02 05:22:41",
      "updated_at": "2025-11-02 05:22:41"
    }
  ]
}
```

---

### GET `/api/sessions/events`

Stream Edit Session update/delete events for the authenticated user.

**Headers:** `Authorization: Bearer <token>`, `Accept: text/event-stream`

**Response:** `text/event-stream`

```text
event: session_updated
data: {"type":"session_updated","sessionId":"session-123","source":"agent","toolCallId":"tool-call-1","toolName":"mcp__editor__write_segment","timestamp":"2026-06-14T00:00:00Z"}
```

**Event sources:**
- `api` - regular `/api/sessions` save/delete calls
- `agent` - successful Agent MCP editor write tool results

**Errors:**
- `401` - Missing or invalid token

---

### GET `/api/sessions/{session_id}`

Get a specific session including full editor_state.

**Headers:** `Authorization: Bearer <token>`

**Response:**
```json
{
  "id": "session-123",
  "name": "My Session",
  "created_at": "2025-11-02 05:22:41",
  "updated_at": "2025-11-02 05:22:41",
  "editor_state": {
    "cells": [...],
    "commentors": []
  }
}
```

**Errors:**
- `404` - Session not found

---

### DELETE `/api/sessions/{session_id}`

Delete a session.

**Headers:** `Authorization: Bearer <token>`

**Response:**
```json
{
  "success": true
}
```

---

## Claude Agent Chat Threads

### GET `/api/claude-agent/threads/{thread_id}/scheduled-tasks`

Read the authenticated user's scheduled task activity for an owned Thread. The
exact Admin `scheduled-task.v2.thread` read operation returns
`{created: ScheduledTaskV2[], source: {task: ScheduledTaskV2, trigger: ScheduledTrigger} | null}`.
`created` includes definitions whose `source_thread_id` matches the Thread,
including inactive definitions and tasks with no runs. `source` matches the
trigger's `target_thread_id` to this execution Thread. Admin validates active
subject, `dream:read`, Thread ownership and both definition/trigger owners.
Definition state and this execution's state remain separate.

This endpoint performs no writes, date filtering or scheduling. Missing exact
operation or existing v2/link/turn capabilities returns `503` with
`ADMIN_CAPABILITY_UNAVAILABLE`; Browser activity retains the current Thread's
previous records and exposes Reload. Missing/unowned Threads return `404`.

### POST `/api/claude-agent`

Start or resume the current user's Claude Agent turn through the existing
`text/event-stream` contract. Before creating a Claude Code CLI process tree,
the backend enforces its configured active-turn cap and checks host/cgroup
memory headroom.

When the cached system prompt is first built, or rebuilt after a Settings
`SYSTEM_PROMPT` change, the server uses the current Thread-bound persistence
grant to request Session previews for UTC today and the prior two days. It
preserves Admin's order and applies `INK_AGENT_CONTEXT_SESSIONS` while rendering.
The ContextBuilder receives only validated preview fields and does not access
Dream PostgreSQL. An Admin, delegation, capability, or DTO failure stops context
assembly before Workspace or Claude Runtime startup. A keepalive turn with an
unchanged Settings prompt reuses the cached prompt without another Session call.

When capacity is unavailable the HTTP connection remains protocol-compatible:
it receives one `error` event followed by the existing `finish` event. New
fields are additive; clients that only read `errorText` remain compatible.

```text
data: {"type":"error","data":{"errorText":"[CLAUDE_AGENT_CAPACITY_EXHAUSTED] ...","errorCode":"CLAUDE_AGENT_CAPACITY_EXHAUSTED","retryable":true,"retryAfterSeconds":60}}
data: {"type":"finish","data":{"finishReason":"error"}}
```

#### Tool availability and execution policy

`tool_choice` is a closed request enum:

| Value | Meaning |
| --- | --- |
| `auto` | The model may choose an exposed tool. Existing safe-read rules may execute without a prompt; writes and interactive tools still use the normal approval path. |
| `manual` | Every tool call except the server virtual-index read path enters the user confirmation flow. |
| `none` | No tools are exposed for the turn. |

The effective `tools` collection is server-owned. It is assembled from the
Runtime built-ins, `allowed_tools`, registered internal MCP servers and the
actor's enabled managed MCP servers. The public body cannot add a tool, an MCP
server or a per-tool approval override. `tool_choice="auto"` only permits model
selection; it does not grant execution permission.

Scheduled turns always use `tool_choice="auto"` plus a server-owned exact-name
`auto | manual` approval map. For a task bound to its captured Editor Session,
`mcp__editor__write_segment` and `mcp__editor__insert_widget` are `auto`;
`mcp__editor__delete_segment`, `mcp__editor__reply_to_comment`,
`mcp__editor__switch_editor`, `AskUserQuestion` and user-question tools are
`manual`. An unattended scheduled turn cannot wait for confirmation, so a
manual or otherwise unresolved execution request is denied and the trigger
finishes with `SCHEDULE_TOOL_APPROVAL_REQUIRED`; a Runtime network approval
finishes with `SCHEDULE_NETWORK_APPROVAL_REQUIRED`. Ordinary Chat turns keep
their current confirmation behavior.

Retryable resource codes:

- `CLAUDE_AGENT_CAPACITY_EXHAUSTED`: this backend already owns the configured
  number of active Agent turns; no second CLI process tree was created.
- `CLAUDE_AGENT_MEMORY_PRESSURE`: host `MemAvailable` or cgroup v2 headroom is
  below the configured run budget plus reserve; no CLI process was created.

### GET `/api/claude-agent/threads`

List Chat threads for the current user. Without search params, returns newest
threads first and supports `limit`/`offset` pagination for scroll-loaded
history panes. With `query`, searches thread titles and persisted conversation
text through the configured Chat history retriever. `deck_id` constrains either
path to conversations owned by the current actor and bound to that Deck; it is
the authoritative source for Settings / Work related-conversation previews.

**Headers:** `Authorization: Bearer <token>`

**Query params:**
- `deck_id` (optional) - return only owned conversations bound to this Deck
- `query` (optional) - fuzzy title/message query
- `search_scope` (optional, default `all`) - `all`, `title`, or `messages`
- `retrieval_mode` (optional, default `fuzzy`) - `fuzzy`, `auto`, or `vector`
- `vector_query` (optional) - JSON object string; reserved interface only
- `min_score` (optional) - fuzzy threshold, `0` to `1`
- `limit` (optional) - max result count
- `offset` (optional, default `0`) - default-list page offset; ignored by search retrieval

### GET `/api/claude-agent/threads/{thread_id}/messages`

Read an owned Thread's messages. With no query parameters, the legacy contract
returns the complete chronological history. Chat and Dream use stable keyset
pages by sending `limit`. A completed assistant row with projection v1 returns
only its final text part plus `projection_version: 1` and
`process_available`; user, partial, diagnostic, and unprojected legacy rows
retain their complete public `parts`. The canonical message is never truncated
or rewritten.

**Query params:**

- `limit` (optional, `1..100`) - enable newest-to-older keyset pagination; the response page is chronological
- `cursor` (optional) - opaque, versioned and Thread-bound boundary for the next older page
- `known_latest_message_id` (optional) - ID-only idle stabilization probe; mutually exclusive with `cursor`

Paged responses add `next_cursor`, `has_more`, `latest_message_id`, and
`unchanged`. An unchanged probe returns no messages and does not read
`parts`/`metadata`; a changed probe returns a replacement latest page. Invalid,
expired-version, or cross-Thread cursors return HTTP 400. Ownership remains 404.

### GET `/api/claude-agent/threads/{thread_id}/turn-navigation`

Read the current user's compact user-message navigation index for one Thread.
The route checks Thread ownership before calling the existing Admin full-history
read, projects public text/file previews, and pairs each user input with a final
assistant result only before the next user row. Server-authored repair,
confirmation, hidden, and task-result inputs do not become markers. The response
is `private, no-store`; unknown or unowned Threads return 404.

**Response:** `items[]` in conversation order. Each item has `message_id`,
`user_preview`, `has_attachment`, `assistant_preview` (nullable), and `status`
(`answered`, `failed`, `cancelled`, `no_reply`, or `state_unknown`). Previews are display excerpts;
the canonical message body and paged Chat rendering remain unchanged. This
projection currently reads Admin's legacy complete-history DTO on the server;
it does not add a database index or replace the keyset message pages used for
the main conversation.

### GET `/api/claude-agent/threads/{thread_id}/messages/{message_id}/process`

Read the complete canonical parts for one assistant message whose paged row
advertised `process_available: true`. The Thread is ownership-checked before the
exact `(thread_id, message_id)` assistant lookup. Unknown Threads/messages,
user messages, final-only messages, and unprojected rows all return the same
HTTP 404 response. This endpoint is intended for explicit process expansion;
it does not change SSE, turn, resume, cancel, or the legacy full-history API.

**Response:**
```json
{
  "threads": [
    {
      "id": "thread-123",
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

`retrieval_mode=vector` currently returns `ok=false`,
`error="vector_retrieval_unavailable"`, and does not access a vector database.

---

### GET `/api/claude-agent/threads/{thread_id}/subagents`

Return the current user's projected Claude Code subagent tasks for one Chat
thread. The server reads bounded transcript metadata from the server-owned
workspace. Projection v2 includes the assigned task, assistant Markdown,
credential-redacted tool summaries, lifecycle status, and final reply; thinking
blocks are excluded and oversized records are explicitly marked as truncated.

**Headers:** `Authorization: Bearer <token>`

**Response:**
```json
{
  "thread_id": "thread-123",
  "exists": true,
  "tasks": [
    {
      "task_id": "a1b2c3",
      "agent_id": "a1b2c3",
      "agent_type": "quality-reviewer",
      "description": "Task3 quality review",
      "summary": "PASS. No new regressions.",
      "status": "completed",
      "tool_call_id": "toolu_123",
      "spawn_depth": 1,
      "started_at": "2026-08-04T09:00:00Z",
      "finished_at": "2026-08-04T09:00:10Z",
      "duration_ms": 10000,
      "error": null,
      "messages": [
        {"id": "message-1", "sequence": 1, "kind": "task", "text": "Review the change", "timestamp": null, "status": null, "tool_name": null, "tool_call_id": null, "input": null, "output": null, "redacted": false, "truncated": false},
        {"id": "message-2", "sequence": 2, "kind": "final", "text": "PASS. No new regressions.", "timestamp": "2026-08-04T09:00:10Z", "status": null, "tool_name": null, "tool_call_id": null, "input": null, "output": null, "redacted": false, "truncated": false},
        {"id": "message-3", "sequence": 3, "kind": "status", "text": null, "timestamp": "2026-08-04T09:00:10Z", "status": "completed", "tool_name": null, "tool_call_id": null, "input": null, "output": null, "redacted": false, "truncated": false}
      ],
      "message_count": 3,
      "messages_truncated": false,
      "projection_version": 2
    }
  ],
  "counts": {"running": 0, "completed": 1, "ended": 0, "total": 1},
  "updated_at": "2026-08-04T09:00:10Z"
}
```

`status` is one of `running`, `completed`, `failed`, or `cancelled`.
`messages[].kind` is one of `task`, `assistant`, `tool_call`, `tool_result`,
`status`, `final`, or `system`. Clients must use `sequence` then `timestamp` and
`id` for stable ordering. `summary` and `activity` remain available for legacy
clients; when v2 messages exist the final summary must not be rendered twice.
`ended` counts failed and cancelled tasks; it does not inflate the completed count.
The endpoint returns `404` when the thread does not belong to the current user.

---

## Pictures

### GET `/api/pictures`

Get recent daily pictures through Admin `picture-history.list`. Admin derives the
owner from the current OAuth principal, orders records by date descending, and
returns the stored thumbnail or falls back to the full image.

**Headers:** `Authorization: Bearer <token>`

**Query params:**
- `limit` (optional, default 30) - Nonnegative maximum number of pictures

**Response:**
```json
{
  "pictures": [
    {
      "date": "2025-11-02",
      "image_base64": "iVBORw0KGgoAAAANSUhEUg...",
      "prompt": "A serene landscape...",
      "created_at": "2025-11-02T05:22:41.123456Z"
    }
  ]
}
```

---

### GET `/api/pictures/range`

Get historical picture thumbnails within an optional date range.

**Headers:** `Authorization: Bearer <token>`

**Query params:** `start_date`, `end_date`, `limit`. Blank dates become `null`;
nonblank values must be valid `YYYY-MM-DD` dates. Range boundaries are
inclusive. This path preserves a nullable `prompt`, while the plain list keeps
its original empty-string projection.

### GET `/api/pictures/{date}/full`

Get the historical full-resolution image for one `YYYY-MM-DD` date. Returns `404`
when that date has no retained picture.

All three paths require current OAuth `dream:read` and the exact Registry103
operation and identity/unified schema capabilities. Missing scope, capability,
Admin transport, or malformed output fails explicitly without querying Dream
PostgreSQL. Requests contain no user, friend, table, column, or SQL selector.

---

## Preferences

### GET `/api/preferences`

Public preference get/save uses current OAuth and Admin's two typed operations
with exact identity/unified capabilities. GET keeps missing-row `{}`, decoded
config objects, nullable first-login integer and precise ISO timestamps. POST
allows only voice_configs/meta_prompt/state_config/selected_state/timezone;
null preserves stored fields, empty objects/strings remain explicit values.
No body user ID, first-login or system policy write is accepted. Unknown save
results keep their original request ID and are never automatically retried.
Default voices remain local config; background/system/import domains are separate.


Get user preferences.

**Headers:** `Authorization: Bearer <token>`

**Response:**
```json
{
  "voice_configs": {
    "Logic": {
      "name": "Logic",
      "tagline": "...",
      "icon": "brain",
      "color": "blue",
      "enabled": true
    }
  },
  "meta_prompt": "Be helpful",
  "state_config": {
    "states": {
      "happy": {"name": "Happy", "prompt": "..."}
    }
  },
  "selected_state": "happy",
  "updated_at": "2025-11-02 05:22:41"
}
```

Returns empty object `{}` if no preferences set.

---

### POST `/api/preferences`

Save user preferences (partial updates supported). Only the five preference fields are accepted. Invalid fields, nonfinite numbers or malformed JSON return HTTP 422 with `{"detail":"Invalid preferences request"}`; the response does not echo submitted text.

**Headers:** `Authorization: Bearer <token>`

**Request (any combination of fields):**
```json
{
  "voice_configs": {...},
  "meta_prompt": "Be creative",
  "state_config": {...},
  "selected_state": "happy"
}
```

**Response:**
```json
{
  "success": true
}
```

---

## Analysis Reports

### GET `/api/reports`

Get recent analysis reports.

**Headers:** `Authorization: Bearer <token>`

**Query params:**
- `limit` (optional, default 10) - Max number of reports

**Response:**
```json
{
  "reports": [
    {
      "id": 1,
      "report_type": "echoes",
      "report_data": {
        "echoes": [...]
      },
      "created_at": "2025-11-02 05:22:41"
    }
  ]
}
```

---

### POST `/api/reports`

Save an analysis report.

**Headers:** `Authorization: Bearer <token>`

**Request:**
```json
{
  "report_type": "echoes",
  "report_data": {
    "echoes": [
      {"title": "...", "description": "...", "examples": [...]}
    ]
  },
  "all_notes_text": "All the user's notes combined..."
}
```

**Response:**
```json
{
  "success": true
}
```

**Errors:**
- `400` - report_type or report_data missing

---

### GET `/api/default-voices`

Get default voice configurations (no auth required).

**Response:**
```json
{
  "Logic": {
    "tagline": "Wield raw intellectual power...",
    "icon": "brain",
    "color": "blue"
  },
  "Rhetoric": {...},
  ...
}
```

---

## Deck Endpoints

### GET `/api/decks`

Returns the authenticated user's Decks and Voices. The active product default is
the five-role screenplay-creation Deck. Untouched forks of the retired
introspection, scholar, and philosophy system defaults are omitted; user-created
Decks and retired forks with Deck- or Voice-level local changes remain visible.

### POST `/api/decks`

Creates a user Deck and binds the configured default Claude plugin in one
Admin transaction. The browser submits only Deck display fields; the server
resolves the exact configured package/version (default `drama-forge` `1.0.1`),
requires a ready installation, and verifies artifact digest and Claude CLI
compatibility before committing the Deck and plugin reference.

**Response:**
```json
{
  "deck_id": "c6654ae3-3de5-4ab9-b882-c9034a0d8fa6"
}
```

**Errors:**
- `409` - The configured default plugin is missing, not ready, digest-invalid,
  incompatible, or changes before the transaction commits. No Deck is created.

### POST `/api/decks/defaults/reconcile`

Idempotently ensures the actor owns the configured screenplay default Deck. If
it is missing, the route creates the complete five-role team and verified
`drama-forge` `1.0.1` reference in one transaction under the actor row lock. If
the Deck exists with no refs, only the verified ref is added. Any existing
plugin ref preserves the user's selection and prevents repair.

**Response:**
```json
{
  "deck_id": "c1b3ecf1-5fca-4a51-8806-202f19bef348",
  "reconciled": true,
  "reason": "missing_ref"
}
```

`reason` is one of `default_created`, `missing_ref`, or `refs_preserved`. During a
rolling restart, an older server may still return the legacy `default_not_found`
reason; clients should tolerate it and refresh after reconciliation.
Returns `409` when the configured installation cannot be verified; Deck and
existing refs remain unchanged.

### DELETE `/api/decks/{deck_id}`

Deletes an owned Deck in one PostgreSQL transaction. Mutable
`deck_claude_plugin_refs` and plugin bindings that were never captured by an
immutable runtime snapshot are removed before the Deck; owned Voices continue
to follow the database cascade contract. The route returns `404` for a missing
or non-owned Deck. Related Chat conversations return `409` with
`Kastention cannot be deleted while related Chat conversations still exist.` so the
client can direct the user to the ordinary Chat deletion flow. Derived Decks or
immutable runtime snapshots also return `409` without changing the Deck or its
references. A plugin binding alone is version configuration, not proof of Chat
history, and no longer permanently blocks deletion.

### GET `/api/decks/{deck_id}/version-state`

Returns the owned Deck's aggregate `draft_revision`, latest immutable content
version, clean/dirty status, and next vN. The public route uses current request OAuth and typed Admin operations. It
returns structured `503 ADMIN_CAPABILITY_UNAVAILABLE` unless exact identity,
unified schema, content-version and canonical-storage capabilities are present;
other Deck editing consumers remain a separate migration scope.

### POST `/api/decks/{deck_id}/versions/preview`

Accepts `expected_draft_revision` and `expected_base_version`. Revalidates
ownership/CAS, normalizes the complete Deck/Agent/plugin/binding snapshot, and
returns the target vN plus categorized changes. Preview never writes a version.

### POST `/api/decks/{deck_id}/versions`

Accepts the same expected values plus an optional 200-character description.
Locks the Deck, repeats validation/diff/hash, appends an immutable `deck_versions`
snapshot, and advances latest/published revision in one transaction. Stale facts
or no changes return `409`; confirmed transaction failures preserve the draft
and previous vN. A timeout or invalid write response returns its original
`request_id` and `outcome_unknown`; Dream never automatically retries the POST
or treats an absent receipt as proof of rollback. Conflict responses retain
only validated `current_draft_revision`/`current_version` and a safe message.

### GET `/api/decks/{deck_id}/versions`

Returns owner-scoped immutable Deck content versions newest-first. Runtime plugin
SemVer and binding revision are secondary snapshot/configuration facts and are
not substituted for content vN.

### GET `/api/decks/{deck_id}/versions/{version}`

Returns the original flat version summary and `snapshot` object. Admin sends
raw snapshot JSON; Dream validates its closed v1 shape then decodes it with
Python, preserving float/negative-zero/bigint memory values, required nulls,
creator integer and ISO microseconds. Admin owns all version transactions and
canonicalization; the public version router has no Dream PG connection.

### GET `/api/voice-decks/{deck_id}/plugin-binding/history`

Returns owner-checked append-only runtime-configuration revisions newest first.
The optional `limit` query parameter defaults to `50` and is constrained to
`1..100`. This history describes exact Deck Plugin bindings only; it is not a
Deck content snapshot, draft, or publication history.

**Response:**

```json
{
  "deck_id": "c6654ae3-3de5-4ab9-b882-c9034a0d8fa6",
  "current_binding_revision": 2,
  "entries": [
    {
      "deck_plugin_binding_id": "dpb_33333333333333333333333333333333",
      "deck_plugin_id": "ink.deck.drama-forge",
      "deck_plugin_version": "1.1.0",
      "binding_revision": 2,
      "status": "active",
      "applied_to": "next_run",
      "created_at": "2026-08-16T10:10:00Z",
      "updated_at": "2026-08-16T10:10:00Z"
    }
  ]
}
```

`404` preserves the existing missing-or-not-owned boundary. Version changes
continue through `PUT /api/voice-decks/{deck_id}/plugin-binding` with an exact
SemVer, `expected_binding_revision`, and `apply_to: "next_run"`.

---

## Notion Resource Connector

所有 `/api/connectors*` 路由都要求正常 Dream 登录。连接、资源范围、轻量
索引与策略继续由现有 actor-scoped Notion facade 管理；以下三个 Settings 读取
路由只投影服务器发布包，不执行 `ntn`、Notion API、Runtime `Read` 或 MCP：

| Method | Route | Purpose |
|---|---|---|
| `GET` | `/api/connectors/notion/capabilities` | 返回当前 actor 的 `notion-session` / `notion-cli` 安装包、真实 `apply_notion_page_read_redirect` / `materialize_workspace_snapshot` 阶段能力、聚合 package revision 和 Hosted MCP `not_integrated` 事实；没有连接时仍可审阅。 |
| `GET` | `/api/connectors/notion/skills/{skill_id}` | 从安装包返回解析掉 frontmatter 的 `SKILL.md` 标题/摘要/body，以及服务器 `references/*.md` 的 stable ID、相对路径、`text/markdown` MIME 和大小。 |
| `GET` | `/api/connectors/notion/skills/{skill_id}/files/{file_id}` | 按 stable file ID 返回一个服务器发布的 reference Markdown；可传 `package_revision`，陈旧 revision 返回 `409`。 |

Skill 文件读取不接受相对/绝对路径输入，拒绝未知 ID、越界、符号链接、不支持
MIME 和超限文件；公开响应不包含服务器路径、凭证或 Notion 正文。`write`
operation 仅表示把 connector-owned 轻量索引 materialize 到当前 thread workspace，
不写回远程 Notion。详情与文件响应使用对应 Skill 自己的 package revision；目录响应使用
两个包的聚合 revision。`notion-cli` 随内置 Skill 同步并可审阅，但 Dream 不把 actor-owned
`NOTION_HOME` 合并进 Agent/Bash 环境，因此 Settings 将其执行可用性标为 `unavailable`。
当前 Hosted Notion MCP OAuth/inventory/执行仍未接入，也没有工具执行端点。

---

## Claude MCP Resources

所有路由都要求正常 Dream 登录。Admin 管理的 `dream_mcp_*` 数据是 Server 配置、
作用域、启用状态、credential ref 与 discovery snapshot 的唯一事实来源；Dream
通过严格 DTO operation 访问这些数据，不接收数据库凭据；
正常请求链不会执行 `claude --version`、`claude mcp help/list/get/login/logout`
或其他 MCP 管理 CLI。Token、Authorization Header、callback code/state 不会
出现在公开 DTO、普通配置字段或 access log；OAuth 文档只以 actor/server AAD
绑定的 AES-GCM envelope 保存。

远程 transport 的 discovery 允许明确写出的 IPv4 loopback 或 IPv6 `::1`
地址，以连接与 Dream 后端同网络命名空间的本机 MCP Server。其他 non-global
字面 IP 仍拒绝；URL 不得包含用户信息、query 或 fragment，HTTP redirect 不跟随。
这一管理面调整不会取消 MCP Apps Node Runtime 自己的 host allowlist。

| Method | Route | Purpose |
|---|---|---|
| `GET` | `/api/claude-mcp/capability` | 返回精确 schema capability、支持的 transport 与 DB 管理模式；不探测 CLI。 |
| `GET` | `/api/claude-mcp/servers` | 只查询 actor/workspace 范围内的数据库 Server；不连接远端 MCP。 |
| `GET` | `/api/claude-mcp/servers/{identifier}` | 读取一个 actor-owned Server 的安全配置摘要；不自动 discovery。 |
| `POST` | `/api/claude-mcp/servers` | 新增经过 URL/transport/profile 策略校验的 Server；认证类型由后端 discovery 判断。 |
| `PATCH` | `/api/claude-mcp/servers/{identifier}` | 用 `expected_revision` CAS 修改配置；endpoint/transport 变化会清除旧 credential/snapshot。 |
| `DELETE` | `/api/claude-mcp/servers/{identifier}` | 用可选 `expected_revision` 删除 actor-owned Server。 |
| `POST` | `/api/claude-mcp/servers/{identifier}/discoveries` | 通过标准 Python MCP SDK 显式发现 tools/resources/prompts。 |
| `DELETE` | `/api/claude-mcp/servers/{identifier}/discoveries` | 取消该 Server 当前 actor-owned discovery。 |
| `POST` | `/api/claude-mcp/discoveries` | 在配置化并发上限内批量发现，单 Server 失败不阻塞其他结果。 |
| `POST` | `/api/claude-mcp/servers/{identifier}/auth-operations` | 启动/恢复进程内标准 SDK OAuth operation；前端只在后端判定 `needs_auth` 后展示。 |
| `GET` | `/api/claude-mcp/auth-operations/{operation_id}` | Poll an actor-owned in-process OAuth operation. |
| `POST` | `/api/claude-mcp/auth-operations/{operation_id}/redirect` | 同源 SPA 自动提交完整 callback URL 给该 operation；不需要用户复制。 |
| `POST` | `/api/claude-mcp/auth-operations/{operation_id}/cancel` | 取消并关闭该 SDK session/transport。 |
| `DELETE` | `/api/claude-mcp/servers/{identifier}/credential` | 删除 encrypted credential 并精准失效相关 snapshot。 |

Chat 的 new/resume 每一轮从同一数据库事实源生成 detached `mcp_servers`
snapshot，通过公开 Agent SDK `Path` 接口和 `strict_mcp_config=true` 注入；
不会自动批准工具。Dream 不创建 migration/runtime DDL，缺少 Admin 发布的
`dream.managed-mcp-resources.v1` capability 时 fail closed。

---

## Error Responses

All errors follow this format:

```json
{
  "detail": "Error message"
}
```

Common status codes:
- `400` - Bad request (missing/invalid params)
- `401` - Unauthorized (missing/invalid token)
- `404` - Not found
- `500` - Internal server error

---

## Development

**Start server:**
```bash
cd backend
source .venv/bin/activate
python server.py
```

**Run tests:**
```bash
python test_migration.py           # Test migration logic
python test_real_migration.py      # Test with real data
```

**API Docs:**
- Interactive docs: http://localhost:8765/docs

---

## Database access

Dream has no production database initialization command, credential, pool, SQL,
ORM or runtime DDL. Admin Drizzle owns schema and migrations; named Admin DTO
operations own authorization, transactions and persistence. Historical
database/schema fixtures live under `backend/tests/**` and may run only against
explicitly named disposable databases. See
[the current authority contract](../docs/design/database-schema-authority.md).


## Current Deck Claude Plugin refs

`GET/PUT /api/decks/{deck_id}/claude-plugins` use current Admin OAuth through the same Browser BFF. Both return the original `{deck_id, refs}`; `enabled` remains public integer 0/1 and timestamps retain microseconds.

PUT accepts `{ "refs": [{ "plugin_installation_id": "...", "enabled": true, "order_index": 0 }] }`; enabled/order are optional, refs defaults empty. IDs are stripped and unique, order follows PostgreSQL integer bounds. Package/digest/compatibility/actor/path fields are rejected. Invalid request JSON/fields return fixed422 `{ "detail": "Invalid plugin request" }` without body echo. There is no arbitrary32-ref product quota.

Admin prepares owner-scoped metadata; Dream runs its existing artifact/CLI checks before source-bound replace. Validation/verification failures do not send the write. Unknown writes retain `error.request_id` and `error.outcome_unknown`; no automatic retry. Other plugin install/catalog/runtime APIs remain separately staged. See the [current functional design](../docs/design/kastention/kastention-claude-plugin-refs-current.md).

公开GET /api/decks/{deck_id}消费deck.detail/current OAuth，four exact schemas/hash，outer与每个Voice deck_id必须匹配。原null404/owner int/时间/Memory值保持；无read retry或DB fallback。实际Admin producer目前将empty Memory归null，与原Dream保留emptytext不同，仍需修正且不计该值真实验收完成。详见[Deck详情现行规则](../docs/design/kastention/kastention-detail-version-history.md)。

GET /api/decks的published false/true两mode均消费deck.list/current OAuth/dream:read与four exact schema/hash。Admin处理过滤/计数/排序/policy；user保留total_voice_count并省略author_display_name，community保留author_display_name并省略total_voice_count。无默认初始化/文件检查/DB fallback/read retry。详见[现行规则](../docs/design/kastention/kastention-detail-version-history.md)。

## 分析历史分页

`GET /api/reports/history` 使用原认证入口，查询参数为可选 `limit`（默认10）及成对的 `before_created_at`、`before_id`。游标来自上一页 `next_cursor`，时间为带时区的 ISO 字符串，id 为 PostgreSQL bigint 十进制字符串。参数缺一、非法时间、非法身份或非正 limit 返回422；缺精确 operation/schema capability 返回503，不回退旧受限列表。

返回 `reports` 和 `next_cursor`。每份记录包含字符串 `id`、`report_type`、`report_data`、报告保存时的 `created_at`、服务器外键 `task_id`（可空）及实际 `analysis_created_at`。任务关联报告用本账户 task.created_at；无关联旧分析用其记录自己的创建时间。排序为分析创建时间/id倒序；下一页严格早于末尾游标。没有更多记录时 next_cursor=null。读取不会生成、补存或修改报告。

Admin 的追加 `analysis-report.history-page` 使用已有三项 identity/unified/reflection-task-persistence capabilities 和 `dream:read`，旧冻结 list/save DTO不改变。契约和流程见 [分析历史设计](../docs/design/memory/reflections-history-design.md)。本接口要求对应 Admin 代码及精确 operation capability 可用；本轮未部署。


## AI与笔记外部分享

创建、列表、状态与失效沿原Bearer/Browser CSRF边界；读取要求`dream:read`，写入要求`dream:write`。所有者由当前OAuth主体决定。

| 接口 | 输入与结果 |
| --- | --- |
| `POST /api/sessions/{session_id}/share` | `{"content_sha256":"<正文SHA-256>","request_key":"<UUID>"}`。按当前主体读取已保存Session，仅投影TextCell，比较UTF-8双换行连接正文的摘要。 |
| `POST /api/claude-agent/threads/{thread_id}/share` | `{"request_key":"<UUID>"}`。读取已保存对话，投影可见用户正文与最终回复。 |
| 创建响应 | 201，`{share,path,url}`；path为`/share/<43字符token>`，公开origin缺失时url为null。空/缺失/笔记变化分别400/404/409，Admin能力缺失或服务异常503。 |
| `GET /api/shares` | kind=`chat`或`note`，status默认`active`，可为`revoked`；limit默认20、范围1..100，成对`before_created_at/before_id`翻页。返回shares、chat/note有效counts、next_cursor和public_origin。 |
| `GET /api/shares/{id}` | 当前用户单条最新记录，跨账户或缺失404。 |
| `POST /api/shares/{id}/revoke` | `{"request_key":"<UUID>"}`，返回`{share}`，已提交记录status为revoked。重复操作保持终态。 |
| `GET /api/public/shares/{token}` | 匿名读取当前active记录。响应仅为note/chat判别的严格正文DTO；缺失或已失效404，能力/服务/DTO异常503。 |

元数据含id、kind、source_id、title、path、status、source_available、created_at、revoked_at。原内容编辑或删除后保留快照；source_available单独表示原内容存在性。公开正文退出所有者、原内容ID、工具、附件和账户元数据。

写操作采用Admin操作回执及稳定request_key。相同key相同输入返回原结果，相同key异值409；复制前读取最新状态。公开API和`/share/[token]`页面均禁止缓存与索引，设置no-referrer。Next独立匿名API和页面共用服务端读取器，均不转发访客Cookie或Bearer。

Admin前向0087及`dream.external-share.v1`为新增能力依赖，缺失时fail closed。旧`/api/public/note-shares/{token}`返回404，旧无归属文件token结束公开读取，原文件保留。详情见[统一分享设计](../docs/design/sharing/external-links.md)及[改造状态](../docs/exec/external-share-refactor-20261112.md)。
