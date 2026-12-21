// [Sync] 2026-12-20: Check the exact recovery message, absence of management during the outage and restored actions.
// [Sync] 2026-12-18: Require current Web Bearer for same-origin MCP writes and OAuth popups.
// [Sync] 2026-12-18: Distinguish direct detail reload fallback from in-app service focus and scroll restoration.
// [Sync] 2026-11-13: align resource heading and connect action with the reviewed card UI; modal submit keeps its original label.
// [Input] Running frontend entry point plus production-shaped intercepted Claude MCP and boot API fixtures.
// [Output] Verify managed-DB Resources → Configure → automatic inventory → OAuth → revision-aware Update → Logout → Remove with zero secret persistence.
// [Pos] Provider-free Claude MCP browser journey; it never calls a real OAuth provider, CLI, backend, or business database.
// [Sync] 2026-08-19: cover the complete visible v1 connector journey and responsive layout.
// [Sync] 2026-08-19: cover restricted HTTP(S) configuration and user-owned removal before real-provider QA.
// [Sync] 2026-08-20: cover the Notion-aligned detail workbench and prompt-free tool inventory.
// [Sync] 2026-08-21: cover remote HTTP plus project-scope read-only removal controls.
// [Sync] 2026-08-24: accept the production shell's authenticated session autosave
//                    without weakening the strict unexpected-request audit.
// [Sync] 2026-08-25: model Runtime-authored anonymous/required/authenticated states and the renamed Chinese logout action.
// [Sync] 2026-08-25: use managed-DB DTOs and explicit POST discovery; no CLI-shaped list/get/inventory fixture remains.
// [Sync] 2026-08-25: cover detail-page PATCH and CAS revision propagation before delete.
// [Sync] 2026-08-25: prove auth_kind is absent from forms and CRUD payloads; backend fixtures own classification.
// [Sync] 2026-08-25: require discovery evidence before OAuth appears and carry its CAS revision into later edits.
// [Sync] 2026-08-25: prove the MCP OAuth callback stays on the SPA, submits automatically, and never renders or stores its code/state.
// [Sync] 2026-08-25: require cache-first automatic detail inventory and no refresh/retry inventory controls.
// [Sync] 2026-08-27: prove transient PostgreSQL capability failures recover automatically without a user-facing retry button.
// [Sync] 2026-09-06: cover connection-level App desired/effective settings and optional user-guide captures.
// [Sync] 2026-09-06: verify accessible modal-only Server creation and unified usage-policy presentation on wide and narrow screens.
// [Sync] 2026-09-06: prove usage-policy changes auto-save, preserve unrelated concurrent desired fields through CAS rebase, and retain/retry a failed local change.
// [Sync] 2026-09-06: verify the caller-scoped MCP dialog uses grouped wide fields, a scroll-contained short viewport, and an always-visible action footer.
// [Sync] 2026-09-13: use backend serverInfo fixtures; verify Server name/version and successful null metadata through the full Resources journey.

// [Sync] 2026-10-29: use the current public Cookie/CSRF session contract and require it on MCP mutations.
import { expect, test } from '@playwright/test';
import {expectWebSession, installWebSession, webFixtureAuthorization} from './fixtures/webSession';

const WEB_BASE = process.env.E2E_WEB_BASE ?? 'http://127.0.0.1:5173';
test.beforeEach(async ({ context }) => {
  await installWebSession(context, WEB_BASE, {
    id:'20261029', email:'claude-mcp@example.test', display_name:'Claude MCP User',
    avatar_url:null, role:'user', created_at:'2026-08-19T00:00:00Z',
  });
});

test.use({ channel: 'chrome' });

test('Resources automatically recovers after a transient capability verification failure', async ({ page }, info) => {
  let capabilityRequests = 0;
  let capabilityAvailable = false;
  let listUnavailable = false;
  await page.context().route('**/api/**', async (route) => {
    const request = route.request();
    const path = new URL(request.url()).pathname;
    if (!path.startsWith('/api/')) {
      await route.continue();
      return;
    }
    if (request.method() === 'GET' && path === '/api/me') {
      await route.fulfill({ json: { user_id: 'mcp-recovery-user', email: 'mcp-recovery@example.test', display_name: 'MCP Recovery', role: 'user' } });
      return;
    }
    if (request.method() === 'GET' && path === '/api/connectors') {
      await route.fulfill({ json: { connectors: [] } });
      return;
    }
    if (request.method() === 'GET' && path === '/api/claude-mcp/capability') {
      capabilityRequests += 1;
      await route.fulfill({
        json: {
          enabled: capabilityAvailable,
          reason_code: capabilityAvailable ? null : 'CLAUDE_MCP_SCHEMA_CAPABILITY_UNAVAILABLE',
          cli_version: null,
          minimum_cli_version: null,
          headless_minimum_cli_version: null,
          credential_identity: null,
          management_mode: 'managed_db',
          schema_capability: 'dream.managed-mcp-resources.v1',
          schema_version: 1,
          transports: ['streamable_http', 'sse', 'stdio'],
        },
      });
      return;
    }
    if (request.method() === 'GET' && path === '/api/claude-mcp/servers') {
      if (!capabilityAvailable || listUnavailable) {
        await route.fulfill({ status: 503, json: { error: { code: 'CLAUDE_MCP_SCHEMA_CAPABILITY_UNAVAILABLE', message: 'temporarily unavailable' } } });
      } else {
        await route.fulfill({ json: { servers: [] } });
      }
      return;
    }
    if (request.method() === 'GET' && path === '/api/default-voices') {
      await route.fulfill({ json: {} });
      return;
    }
    if (request.method() === 'GET' && path === '/api/sessions') {
      await route.fulfill({ json: { sessions: [] } });
      return;
    }
    if (request.method() === 'POST' && path === '/api/sessions') {
      await route.fulfill({ json: { ok: true } });
      return;
    }
    if (request.method() === 'GET' && path === '/api/sessions/range') {
      await route.fulfill({ json: { sessions: [] } });
      return;
    }
    if (request.method() === 'GET' && path === '/api/sessions/events') {
      await route.fulfill({ body: ': connected\n\n', contentType: 'text/event-stream' });
      return;
    }
    if (request.method() === 'GET' && path === '/api/pictures/range') {
      await route.fulfill({ json: { pictures: [] } });
      return;
    }
    if (request.method() === 'GET' && path === '/api/preferences') {
      await route.fulfill({ json: { first_login_completed: true, timezone: 'Asia/Shanghai' } });
      return;
    }
    if (request.method() === 'GET' && (path === '/api/decks' || path === '/api/decks/catalog')) {
      await route.fulfill({ json: { decks: [] } });
      return;
    }
    if (request.method() === 'GET' && path === '/api/version') {
      await route.fulfill({ json: { version: 'technical-e2e' } });
      return;
    }
    await route.fulfill({ status: 404, json: { detail: 'unexpected request' } });
  });
  await page.addInitScript(() => {
    localStorage.setItem('migration_completed', 'true');
  });

  await page.goto(`${WEB_BASE}/story-workspace/settings/work?tab=resources`);
  const mcp = page.getByRole('region', { name: 'MCP工具连接' });
  const notice = mcp.getByRole('status').filter({ hasText: '自动重试' });
  await expect(notice).toBeVisible();
  await info.attach('mcp-unavailable', {body: await notice.screenshot(), contentType: 'image/png'});
  await expect(notice).toContainText('暂时无法确认 MCP 工具连接状态，页面会自动重试。');
  await expect(notice).not.toContainText(/PostgreSQL|Drizzle|capability|安全门禁/);
  await expect(mcp.getByRole('button', { name: '连接工具' })).toHaveCount(0);
  await expect(mcp.getByRole('button', { name: /retry|重试|刷新 inventory/i })).toHaveCount(0);
  const requestsAtGate = capabilityRequests;
  await expect.poll(() => capabilityRequests, { timeout: 10_000 }).toBeGreaterThan(requestsAtGate);
  capabilityAvailable = true;
  await expect(page.getByText('尚未配置 MCP 服务。')).toBeVisible({ timeout: 10_000 });
  await expect(notice).toHaveCount(0);
  await expect(mcp.getByRole('button', { name: '连接工具' })).toBeEnabled();
  await expect(mcp).not.toContainText('从数据库返回');
  await expect(page.getByRole('button', { name: /retry|重试|刷新 inventory/i })).toHaveCount(0);
  expect(capabilityRequests).toBeGreaterThanOrEqual(2);
  listUnavailable = true;
  await page.reload();
  await expect(mcp.getByRole('alert')).toContainText('未能读取 MCP 服务列表');
  await expect(mcp).not.toContainText(/尚未配置|已连接\s*0|已启用\s*0/);
  await info.attach('mcp-list-failed', {body: await mcp.screenshot(), contentType: 'image/png'});
  const readsAtFailure = capabilityRequests;
  listUnavailable = false;
  await mcp.getByRole('button', {name: '重新读取 MCP'}).click();
  await expect(mcp.getByText('尚未配置 MCP 服务。')).toBeVisible();
  await expect(mcp.getByRole('alert')).toHaveCount(0);
  expect(capabilityRequests).toBe(readsAtFailure + 1);
});

test('MCP OAuth callback submits automatically and keeps secrets out of page content and storage', async ({ page }) => {
  const backendCallbackRequests: string[] = [];
  let submittedRedirect: string | null = null;
  await page.context().route('**/api/**', async (route) => {
    const path = new URL(route.request().url()).pathname;
    if (!path.startsWith('/api/')) {
      await route.continue();
      return;
    }
    if (route.request().method() === 'POST'
      && path === '/api/claude-mcp/auth-operations/operation-auto/redirect') {
      await expectWebSession(route.request());
      submittedRedirect = (route.request().postDataJSON() as { redirect_url: string }).redirect_url;
      await route.fulfill({
        json: {
          operation: {
            id: 'operation-auto',
            server_name: 'automatic-oauth',
            state: 'exchanging_code',
            authorization_url: null,
            error: null,
            redirect_submitted: true,
            created_at: '2026-08-25T00:00:00Z',
            updated_at: '2026-08-25T00:00:01Z',
          },
        },
      });
      return;
    }
    await route.fulfill({ status: 401, json: { detail: 'Not authenticated' } });
  });
  page.on('request', (request) => {
    const url = new URL(request.url());
    if (url.pathname === '/oauth/callback' && request.resourceType() !== 'document') {
      backendCallbackRequests.push(request.url());
    }
  });

  await page.addInitScript(() => {
    localStorage.setItem('ink-memory:claude-mcp:pending-oauth-operation', 'operation-auto');
  });

  await page.goto(`${WEB_BASE}/oauth/callback?code=private-code&state=private-state`);

  await expect(page.getByRole('heading', { name: 'MCP 授权已自动提交' })).toBeVisible();
  await expect(page.locator('body')).not.toContainText('private-code');
  await expect(page.locator('body')).not.toContainText('private-state');
  expect(submittedRedirect).toContain('code=private-code');
  expect(await page.evaluate(() => Object.values(localStorage).every((value) => !value.includes('private-code')))).toBe(true);
  expect(await page.evaluate(() => localStorage.getItem('ink-memory:claude-mcp:pending-oauth-operation'))).toBeNull();
  expect(backendCallbackRequests).toEqual([]);
});

test('Resources completes the provider-free Claude MCP login and logout journey', async ({ page }) => {
  const serverName = 'e2e-user-server';
  const serverUrl = 'http://mcp.example.test/api';
  const mcpRequests: Array<{ method: string; path: string; headers: Record<string, string> }> = [];
  const appSettingsPatchRequests: Array<Record<string, unknown>> = [];
  const unexpectedApiRequests: string[] = [];
  const diagnostics: string[] = [];
  let serverState: 'configured' | 'needs_auth' | 'connected' | 'logged_out' = 'configured';
  let operationState: 'waiting_for_user' | 'exchanging_code' | 'connected' = 'waiting_for_user';
  let operationActive = false;
  let submittedRedirect: string | null = null;
  let configured = false;
  let serverRevision = 1;
  let serverDisplayName = serverName;
  let reportedServerInfo: { name: string; version: string } | null = { name: 'Technical MCP', version: '1.0.0' };
  let appSettings = {
    version: 1,
    revision: 1,
    default: {
      enabled: false,
      interactions: { lowRiskToolCalls: false, uiMessages: false },
    },
    desired: {
      enabled: false,
      interactions: { lowRiskToolCalls: false, uiMessages: false },
    },
    server: {
      state: 'ready',
      reasonCode: null,
      resourceReads: true,
      lowRiskToolCalls: true,
    },
  };
  const expectedPolicyResponseDiagnostics = new Set([
    'Failed to load resource: the server responded with a status of 409 (Conflict)',
    'Failed to load resource: the server responded with a status of 503 (Service Unavailable)',
  ]);

  page.on('console', (message) => {
    if (
      message.type() === 'error'
      && !message.text().includes('react-grab.com')
      && !expectedPolicyResponseDiagnostics.has(message.text())
    ) {
      diagnostics.push(message.text());
    }
  });
  page.on('pageerror', (error) => diagnostics.push(error.message));
  page.on('requestfailed', (request) => {
    const url = request.url();
    const expectedNavigationAbort = request.failure()?.errorText === 'net::ERR_ABORTED'
      && new URL(url).pathname === '/api/sessions/events';
    if (!expectedNavigationAbort && !url.includes('react-grab.com') && !url.includes('fonts.googleapis.com') && !url.includes('fonts.gstatic.com')) {
      diagnostics.push(`${request.failure()?.errorText ?? 'failed'} ${url}`);
    }
  });
  page.context().on('request', (request) => {
    if (request.url().includes('/api/claude-mcp/')) {
      mcpRequests.push({
        method: request.method(),
        path: decodeURIComponent(new URL(request.url()).pathname),
        headers: request.headers(),
      });
    }
  });

  await page.route('http://unpkg.com/react-grab/dist/index.global.js', async (route) => {
    await route.fulfill({ contentType: 'application/javascript', body: '' });
  });
  await page.context().route('https://oauth.example.test/**', async (route) => {
    const automaticCallback = `${WEB_BASE}/oauth/callback?code=private-code&state=private-state`;
    await route.fulfill({
      contentType: 'text/html',
      body: `<!doctype html><title>Fake OAuth Provider</title><h1>Authorization complete</h1><script>location.replace(${JSON.stringify(automaticCallback)})</script>`,
    });
  });
  await page.context().route('**/api/**', async (route) => {
    const request = route.request();
    const url = new URL(request.url());
    const path = decodeURIComponent(url.pathname);
    const method = request.method();
    if (!path.startsWith('/api/')) {
      await route.continue();
      return;
    }

    if (method === 'GET' && path === '/api/me') {
      await route.fulfill({ json: { user_id: 'claude-mcp-user', email: 'claude-mcp@example.test', display_name: 'Claude MCP User', role: 'user' } });
      return;
    }
    if (method === 'GET' && path === '/api/connectors') {
      await route.fulfill({ json: { connectors: [] } });
      return;
    }
    if (method === 'GET' && path === '/api/claude-mcp/capability') {
      await route.fulfill({
        json: {
          enabled: true,
          reason_code: null,
          cli_version: null,
          minimum_cli_version: null,
          headless_minimum_cli_version: null,
          credential_identity: null,
          management_mode: 'managed_db',
          schema_capability: 'dream.managed-mcp-resources.v1',
          schema_version: 1,
          transports: ['streamable_http', 'sse', 'stdio'],
        },
      });
      return;
    }
    if (method === 'GET' && path === '/api/claude-mcp/servers') {
      await route.fulfill({
        json: {
          servers: [...(configured ? [{
            name: serverName,
            state: serverState,
            auth_state: serverState === 'connected' ? 'authenticated' : serverState === 'configured' ? 'unknown' : 'required',
            transport: 'streamable_http',
            detail: null,
            active_operation_id: operationActive ? 'operation-1' : null,
            config_scope: 'user',
            removable: true,
            id: 'server-1',
            display_name: serverDisplayName,
            auth_kind: serverState === 'configured' ? 'none' : 'oauth',
            enabled: true,
            revision: serverRevision,
            credential_revision: serverState === 'connected' ? 1 : 0,
            credential_ref: serverState === 'connected' ? 'credential-1' : null,
            credential_configured: serverState === 'connected',
            workspace_id: null,
            url: serverUrl,
            stdio_profile_key: null,
          }] : [])],
        },
      });
      return;
    }
    if (method === 'GET' && path === `/api/claude-mcp/servers/${serverName}`) {
      await route.fulfill({
        json: {
          server: {
            name: serverName,
            state: serverState,
            auth_state: serverState === 'connected' ? 'authenticated' : serverState === 'configured' ? 'unknown' : 'required',
            transport: 'streamable_http',
            detail: null,
            active_operation_id: operationActive ? 'operation-1' : null,
            config_scope: 'user',
            removable: true,
            id: 'server-1',
            display_name: serverDisplayName,
            auth_kind: serverState === 'configured' ? 'none' : 'oauth',
            enabled: true,
            revision: serverRevision,
            credential_revision: serverState === 'connected' ? 1 : 0,
            credential_ref: serverState === 'connected' ? 'credential-1' : null,
            credential_configured: serverState === 'connected',
            workspace_id: null,
            url: serverUrl,
            stdio_profile_key: null,
          },
        },
      });
      return;
    }
    if (method === 'GET' && path === '/api/claude-mcp/servers/server-1/app-settings') {
      await route.fulfill({ json: { appSettings } });
      return;
    }
    if (method === 'PATCH' && path === '/api/claude-mcp/servers/server-1/app-settings') {
      const patchBody = request.postDataJSON() as Record<string, unknown>;
      appSettingsPatchRequests.push(patchBody);
      if (appSettingsPatchRequests.length === 1) {
        expect(patchBody).toEqual({
          expected_revision: 1,
          enabled: true,
          low_risk_tool_calls: false,
          ui_messages: false,
          workspace_id: null,
        });
        appSettings = {
          ...appSettings,
          revision: 2,
          desired: {
            enabled: false,
            interactions: { lowRiskToolCalls: false, uiMessages: true },
          },
        };
        await route.fulfill({
          status: 409,
          json: {
            error: {
              code: 'CLAUDE_MCP_APP_SETTINGS_REVISION_CONFLICT',
              message: 'App settings changed in another client.',
            },
          },
        });
        return;
      }
      if (appSettingsPatchRequests.length === 2) {
        expect(patchBody).toEqual({
          expected_revision: 2,
          enabled: true,
          low_risk_tool_calls: false,
          ui_messages: true,
          workspace_id: null,
        });
        appSettings = {
          ...appSettings,
          revision: 3,
          desired: {
            enabled: true,
            interactions: { lowRiskToolCalls: false, uiMessages: true },
          },
        };
        await route.fulfill({ json: { appSettings } });
        return;
      }
      expect(patchBody).toEqual({
        expected_revision: 3,
        enabled: true,
        low_risk_tool_calls: true,
        ui_messages: true,
        workspace_id: null,
      });
      if (appSettingsPatchRequests.length === 3) {
        await route.fulfill({
          status: 503,
          json: {
            error: {
              code: 'CLAUDE_MCP_APP_SETTINGS_CAPABILITY_MISSING',
              message: 'App settings are temporarily unavailable.',
            },
          },
        });
        return;
      }
      appSettings = {
        ...appSettings,
        revision: 4,
        desired: {
          enabled: true,
          interactions: { lowRiskToolCalls: true, uiMessages: true },
        },
      };
      await route.fulfill({ json: { appSettings } });
      return;
    }
    if (method === 'POST' && path === `/api/claude-mcp/servers/${serverName}/discoveries`) {
      expect(request.postDataJSON()).toEqual({ force: false });
      if (serverState === 'configured') {
        serverState = 'needs_auth';
        serverRevision = 2;
        await route.fulfill({
          json: {
            discovery: {
              server_id: 'server-1',
              status: 'failed',
              config_revision: serverRevision,
              credential_revision: 0,
              serverInfo: null,
              tools: [],
              resources: [],
              prompts: [],
              error: { code: 'CLAUDE_MCP_CREDENTIAL_REQUIRED', retryable: false, trace_id: 'trace-auth-required' },
              discovered_at: '2026-08-25T00:00:00Z',
              cached: false,
              truncated: false,
            },
          },
        });
        return;
      }
      const tools = [
        { name: 'submit_workflow', description: 'Submit a workflow', annotations: { read_only: null, destructive: true, open_world: null } },
        { name: 'get_job_status', description: 'Read job status', annotations: { read_only: true, destructive: null, open_world: null } },
        { name: 'wait_for_job', description: 'Wait for a job', annotations: { read_only: true, destructive: null, open_world: null } },
        { name: 'get_output', description: 'Read an output', annotations: { read_only: true, destructive: null, open_world: null } },
        { name: 'use_previous_output', description: null, annotations: { read_only: null, destructive: null, open_world: null } },
        ...Array.from({ length: 36 }, (_, index) => ({
          name: `comfy_tool_${String(index + 6).padStart(2, '0')}`,
          description: `Technical tool ${index + 6}`,
          annotations: { read_only: null, destructive: null, open_world: null },
        })),
      ];
      await route.fulfill({
        json: {
          discovery: {
            server_id: 'server-1',
            status: 'complete',
            config_revision: serverRevision,
            credential_revision: 1,
            serverInfo: reportedServerInfo,
            tools,
            resources: [{ uri: 'https://mcp.example.test/resources/readme', name: 'README', description: 'Read-only resource', mime_type: 'text/markdown' }],
            prompts: [{ name: 'inspect_workflow', description: 'Inspect without mutation', argument_count: 1 }],
            error: null,
            discovered_at: '2026-08-25T00:00:00Z',
            cached: false,
            truncated: false,
          },
        },
      });
      return;
    }
    if (method === 'POST' && path === '/api/claude-mcp/servers') {
      const payload = request.postDataJSON() as Record<string, unknown>;
      expect(payload).toEqual({
        name: serverName,
        display_name: serverName,
        transport: 'streamable_http',
        scope: 'user',
        url: serverUrl,
        stdio_profile_key: null,
      });
      configured = true;
      await route.fulfill({
        status: 201,
        json: {
          server: {
            name: serverName,
            state: 'configured',
            auth_state: 'unknown',
            transport: 'streamable_http',
            detail: null,
            active_operation_id: null,
            config_scope: 'user',
            removable: true,
            id: 'server-1', display_name: serverName, auth_kind: 'none', enabled: true,
            revision: 1, credential_revision: 0, credential_ref: null,
            credential_configured: false, workspace_id: null, url: serverUrl,
            stdio_profile_key: null,
          },
        },
      });
      return;
    }
    if (method === 'PATCH' && path === '/api/claude-mcp/servers/server-1') {
      const payload = request.postDataJSON() as Record<string, unknown>;
      expect(payload).toEqual({
        expected_revision: 2,
        display_name: 'Edited MCP Server',
        transport: 'streamable_http',
        workspace_id: null,
        url: serverUrl,
        stdio_profile_key: null,
        enabled: true,
      });
      serverRevision = 3;
      serverDisplayName = 'Edited MCP Server';
      await route.fulfill({
        json: {
          server: {
            name: serverName,
            state: serverState,
            auth_state: 'authenticated',
            transport: 'streamable_http',
            detail: null,
            active_operation_id: null,
            config_scope: 'user',
            removable: true,
            id: 'server-1',
            display_name: serverDisplayName,
            auth_kind: 'oauth',
            enabled: true,
            revision: serverRevision,
            credential_revision: 1,
            credential_ref: 'credential-1',
            credential_configured: true,
            workspace_id: null,
            url: serverUrl,
            stdio_profile_key: null,
          },
        },
      });
      return;
    }
    if (method === 'POST' && path === `/api/claude-mcp/servers/${serverName}/auth-operations`) {
      operationState = 'waiting_for_user';
      operationActive = true;
      await route.fulfill({ status: 202, json: { operation: operationPayload(operationState) } });
      return;
    }
    if (method === 'GET' && path === '/api/claude-mcp/auth-operations/operation-1') {
      if (operationState === 'exchanging_code') {
        operationState = 'connected';
        operationActive = false;
        serverState = 'connected';
      }
      await route.fulfill({ json: { operation: operationPayload(operationState) } });
      return;
    }
    if (method === 'POST' && path === '/api/claude-mcp/auth-operations/operation-1/redirect') {
      submittedRedirect = (request.postDataJSON() as { redirect_url: string }).redirect_url;
      operationState = 'exchanging_code';
      operationActive = true;
      await route.fulfill({ json: { operation: operationPayload(operationState) } });
      return;
    }
    if (method === 'DELETE' && path === `/api/claude-mcp/servers/${serverName}/credential`) {
      serverState = 'logged_out';
      await route.fulfill({
        json: {
          server: {
            name: serverName,
            state: 'logged_out',
            auth_state: 'required',
            transport: null,
            detail: null,
            active_operation_id: null,
            config_scope: 'user',
            removable: true,
          },
        },
      });
      return;
    }
    if (method === 'DELETE' && path === '/api/claude-mcp/servers/server-1') {
      expect(url.searchParams.get('expected_revision')).toBe('3');
      configured = false;
      await route.fulfill({
        json: {
          server: {
            name: serverName,
            state: 'not_configured',
            auth_state: 'unknown',
            transport: null,
            detail: null,
            active_operation_id: null,
            config_scope: 'user',
            removable: false,
          },
        },
      });
      return;
    }
    if (method === 'GET' && path === '/api/default-voices') {
      await route.fulfill({ json: {} });
      return;
    }
    if (method === 'GET' && path === '/api/sessions') {
      await route.fulfill({ json: { sessions: [] } });
      return;
    }
    if (method === 'POST' && path === '/api/sessions') {
      const payload = request.postDataJSON() as {
        session_id?: unknown;
        editor_state?: unknown;
      };
      expect(payload.session_id).toEqual(expect.any(String));
      expect(payload.editor_state).toEqual(expect.any(Object));
      await route.fulfill({ json: { ok: true } });
      return;
    }
    if (method === 'GET' && path === '/api/sessions/range') {
      await route.fulfill({ json: { sessions: [] } });
      return;
    }
    if (method === 'GET' && path === '/api/sessions/events') {
      await route.fulfill({ body: ': connected\n\n', contentType: 'text/event-stream' });
      return;
    }
    if (method === 'GET' && path === '/api/pictures/range') {
      await route.fulfill({ json: { pictures: [] } });
      return;
    }
    if (method === 'GET' && path === '/api/preferences') {
      await route.fulfill({ json: { first_login_completed: true, timezone: 'Asia/Shanghai' } });
      return;
    }
    if (method === 'GET' && (path === '/api/decks' || path === '/api/decks/catalog')) {
      await route.fulfill({ json: { decks: [] } });
      return;
    }
    if (method === 'GET' && path === '/api/version') {
      await route.fulfill({ json: { version: 'technical-e2e' } });
      return;
    }
    unexpectedApiRequests.push(`${method} ${path}`);
    await route.fulfill({ status: 501, json: { error: { code: 'UNEXPECTED_E2E_API' } } });
  });

  function operationPayload(state: typeof operationState) {
    return {
      id: 'operation-1',
      server_name: serverName,
      state,
      authorization_url: state === 'waiting_for_user'
        ? 'https://oauth.example.test/authorize?client_id=fake&state=opaque-session'
        : null,
      error: null,
      redirect_submitted: state !== 'waiting_for_user',
      created_at: '2026-08-19T00:00:00Z',
      updated_at: '2026-08-19T00:00:01Z',
    };
  }

  await page.addInitScript(() => {
    localStorage.setItem('migration_completed', 'true');
  });
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto(`${WEB_BASE}/story-workspace/settings/work?tab=resources`);

  await expect(page.getByRole('heading', { name: '资源链接', exact: true })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'MCP工具连接' })).toBeVisible();
  await expect(page.getByLabel('MCP 服务名称')).toHaveCount(0);
  await page.getByRole('button', { name: '连接工具', exact: true }).click();
  const addDialog = page.getByRole('dialog', { name: '添加 MCP 服务' });
  await expect(addDialog).toBeVisible();
  await expect(addDialog.getByLabel('MCP 服务名称')).toBeFocused();
  const wideDialogBox = await addDialog.boundingBox();
  expect(wideDialogBox?.width ?? 0).toBeGreaterThan(640);
  expect(wideDialogBox?.width ?? Number.POSITIVE_INFINITY).toBeLessThanOrEqual(760);
  await expect(addDialog.getByRole('group', { name: '连接信息' })).toBeVisible();
  await expect(addDialog.getByRole('group', { name: '连接地址' })).toBeVisible();
  await expect(addDialog.locator('.claude-mcp-add-form__footer')).toBeVisible();
  await expect(page.getByLabel('MCP 认证方式')).toHaveCount(0);
  await expect(page.getByText('认证要求由 Dream 连接 Server 后自动判断')).toBeVisible();
  if (process.env.INK_CAPTURE_MCP_APPS_GUIDE === '1') {
    await page.locator('nextjs-portal').evaluateAll((elements) => {
      elements.forEach((element) => {
        (element as HTMLElement).style.display = 'none';
      });
    });
    await addDialog.screenshot({
      path: 'output/playwright/mcp-apps-guide/add-mcp-connection.png',
    });
  }
  await addDialog.getByLabel('MCP 服务名称').fill(serverName);
  await addDialog.getByLabel('MCP 服务 URL').fill(serverUrl);
  await addDialog.getByRole('button', { name: '添加 MCP 服务', exact: true }).click();
  await expect(addDialog).toHaveCount(0);
  const serverCard = page.getByRole('article', { name: `MCP 服务 ${serverName}` });
  await expect(serverCard).toBeVisible();
  await expect(serverCard).toContainText('已配置');
  await expect(serverCard.getByRole('button', { name: '开始认证' })).toHaveCount(0);
  await serverCard.getByRole('button', { name: '管理与工具' }).click();
  await expect(page).toHaveURL(new RegExp(`mcp-server=${serverName}`));
  await expect(page.getByRole('button', { name: /刷新 inventory|重试 inventory|重试探测/ })).toHaveCount(0);
  await expect(page.getByText('需要认证', { exact: true }).first()).toBeVisible();
  await expect(page.getByText('user · revision 2', { exact: true })).toBeVisible();
  await expect(page.getByText('Server info', { exact: true })).toHaveCount(0);
  const usagePolicyGroup = page.getByRole('group', { name: 'MCP 使用策略' });
  await expect(page.getByRole('heading', { name: 'App 设置', exact: true })).toHaveCount(0);
  await expect(usagePolicyGroup.getByRole('button', { name: /保存 App 设置|保存使用策略/ })).toHaveCount(0);
  await expect(usagePolicyGroup).not.toContainText(/默认策略：|你的选择：|实际状态：|修改后自动保存|已自动保存|实际可用|部分可用|暂不可用|已关闭|未生效/);
  await usagePolicyGroup.getByLabel('在聊天中使用 App').check();
  await expect.poll(() => appSettingsPatchRequests.length).toBe(2);
  expect(appSettings.revision).toBe(3);
  await expect(usagePolicyGroup.getByLabel('向聊天发送消息')).toBeChecked();
  await usagePolicyGroup.getByLabel('低风险工具调用').check();
  await expect(usagePolicyGroup.getByRole('alert')).toContainText('当前选择已保留，将自动重试');
  await expect(usagePolicyGroup.getByLabel('低风险工具调用')).toBeChecked();
  await expect.poll(() => appSettingsPatchRequests.length, { timeout: 5000 }).toBe(4);
  expect(appSettings.revision).toBe(4);
  await expect(usagePolicyGroup.getByRole('alert')).toHaveCount(0);
  if (process.env.INK_CAPTURE_MCP_APPS_GUIDE === '1') {
    await usagePolicyGroup.screenshot({
      path: 'output/playwright/mcp-apps-guide/configure-mcp-app.png',
    });
  }

  await page.getByRole('button', { name: '开始认证' }).click();
  await expect(page.getByText('等待授权', { exact: true }).first()).toBeVisible();
  const authorizationLink = page.getByRole('link', { name: '打开授权页面' });
  await expect(authorizationLink).toHaveAttribute('href', /oauth\.example\.test\/authorize/);
  const popupPromise = page.waitForEvent('popup');
  await authorizationLink.click();
  const popup = await popupPromise;
  await popup.waitForEvent('close');
  expect(submittedRedirect).toContain('code=private-code');
  await expect(page.getByText('已认证连接', { exact: true }).first()).toBeVisible({ timeout: 5000 });
  expect(await page.evaluate((secret) => Object.values(localStorage).every((value) => !value.includes(secret)), 'private-code')).toBe(true);

  await expect(page.getByRole('heading', { name: `${serverName} MCP Server` })).toBeVisible();
  await expect(page.getByRole('tab', { name: 'Tools 41' })).toHaveAttribute('aria-selected', 'true');
  await expect(page.getByText('Server info', { exact: true })).toBeVisible();
  await expect(page.getByText('Technical MCP', { exact: true })).toBeVisible();
  await expect(page.getByText('1.0.0', { exact: true })).toBeVisible();
  await expect(page.getByText(serverUrl, { exact: true })).toBeVisible();
  await page.getByRole('searchbox', { name: '搜索 MCP 工具' }).fill('submit_workflow');
  const destructiveTool = page.getByRole('article', { name: 'MCP 工具 submit_workflow' });
  await expect(destructiveTool).toContainText('破坏性');
  await page.getByRole('searchbox', { name: '搜索 MCP 工具' }).fill('');
  await page.getByRole('combobox', { name: '筛选 MCP 工具风险' }).selectOption('read_only');
  await expect(page.getByRole('article', { name: 'MCP 工具 get_job_status' })).toContainText('只读');
  await expect(page.getByRole('article', { name: 'MCP 工具 submit_workflow' })).toHaveCount(0);
  await page.getByRole('tab', { name: 'Resources 1' }).click();
  await expect(page.getByText('README', { exact: true })).toBeVisible();
  await page.getByRole('tab', { name: 'Prompts 1' }).click();
  await expect(page.getByText('inspect_workflow', { exact: true })).toBeVisible();
  await page.getByRole('tab', { name: 'Tools 41' }).click();
  await page.getByRole('combobox', { name: '筛选 MCP 工具风险' }).selectOption('all');
  await page.getByRole('button', { name: '编辑配置' }).click();
  const editForm = page.getByRole('form', { name: '编辑 MCP Server 配置' });
  await editForm.getByLabel('显示名称').fill('Edited MCP Server');
  await editForm.getByRole('button', { name: '保存配置' }).click();
  await expect(page.getByText('user · revision 3', { exact: true })).toBeVisible();
  await page.setViewportSize({ width: 390, height: 760 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1)).toBe(true);
  await page.screenshot({ fullPage: true, path: 'output/playwright/claude-mcp-detail-narrow.png' });
  reportedServerInfo = null;
  await page.reload();
  await expect(page.getByRole('heading', { name: `${serverName} MCP Server` })).toBeVisible();
  await expect(page.getByRole('tab', { name: 'Tools 41' })).toBeVisible();
  await expect(page.getByText('Server info', { exact: true })).toHaveCount(0);
  await expect(page.getByText('Technical MCP', { exact: true })).toHaveCount(0);
  await expect(page.getByRole('tab', { name: 'Resources 1' })).toBeVisible();
  await expect(page.getByRole('tab', { name: 'Prompts 1' })).toBeVisible();
  await page.getByRole('button', { name: '资源连接器' }).click();
  await expect(serverCard).toBeVisible();
  // A direct detail reload has no mounted directory trigger. Focus the directory itself.
  await expect(page.getByLabel('资源链接设置', { exact: true })).toBeFocused();
  const discoveriesBeforeReopen = mcpRequests.filter(request =>
    request.method === 'POST' && request.path === `/api/claude-mcp/servers/${serverName}/discoveries`,
  );
  expect(discoveriesBeforeReopen).toHaveLength(4);
  const manageService = serverCard.getByRole('button', { name: `管理与工具 ${serverName}`, exact: true });
  await manageService.focus();
  await manageService.evaluate(node => node.scrollIntoView({ block: 'center' }));
  const main = page.locator('[data-story-workspace-region="main"]');
  const serviceListTop = await main.evaluate(node => node.scrollTop);
  await page.keyboard.press('Enter');
  await expect(page.locator('#settings-claude-mcp-detail-title')).toBeFocused();
  await expect(page.getByRole('tab', { name: 'Tools 41' })).toBeVisible();
  await page.getByRole('button', { name: '资源连接器', exact: true }).click();
  await expect(manageService).toBeFocused();
  await expect.poll(() => main.evaluate(node => node.scrollTop)).toBe(serviceListTop);

  await serverCard.getByRole('button', { name: '退出认证' }).click();
  await expect(serverCard).toContainText('已退出');
  await expect(serverCard.getByRole('button', { name: '刷新数据库状态' })).toBeVisible();

  await page.setViewportSize({ width: 390, height: 520 });
  await expect(serverCard).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1)).toBe(true);
  await page.getByRole('button', { name: '连接工具', exact: true }).click();
  const narrowAddDialog = page.getByRole('dialog', { name: '添加 MCP 服务' });
  await expect(narrowAddDialog).toBeVisible();
  const narrowDialogBox = await narrowAddDialog.boundingBox();
  expect(narrowDialogBox?.height ?? Number.POSITIVE_INFINITY).toBeLessThanOrEqual(504);
  const narrowDialogBody = narrowAddDialog.locator('.claude-mcp-add-form__body');
  expect(await narrowDialogBody.evaluate((element) => element.scrollHeight > element.clientHeight)).toBe(true);
  const narrowDialogFooter = narrowAddDialog.locator('.claude-mcp-add-form__footer');
  await expect(narrowDialogFooter).toBeVisible();
  await expect(narrowDialogFooter.getByRole('button', { name: '添加 MCP 服务', exact: true })).toBeVisible();
  await page.screenshot({ fullPage: true, path: 'output/playwright/claude-mcp-add-dialog-narrow.png' });
  await page.keyboard.press('Escape');
  await expect(narrowAddDialog).toHaveCount(0);
  await expect(page.getByRole('button', { name: '连接工具', exact: true })).toBeFocused();
  await page.setViewportSize({ width: 390, height: 760 });
  await page.screenshot({ fullPage: true, path: 'output/playwright/claude-mcp-resources-narrow.png' });

  await serverCard.getByRole('button', { name: '移除' }).click();
  await expect(serverCard).toHaveCount(0);

  const mcpHeaders = mcpRequests.map((request) => request.headers);
  expect(mcpHeaders.length).toBeGreaterThanOrEqual(6);
  expect(mcpHeaders.every(headers => headers.authorization === webFixtureAuthorization)).toBe(true);
  expect(mcpHeaders.every(headers => headers['x-ink-csrf'] === undefined && headers.cookie === undefined)).toBe(true);
  const discoveryRequests = mcpRequests.filter((request) => (
    request.method === 'POST'
    && request.path === `/api/claude-mcp/servers/${serverName}/discoveries`
  ));
  expect(discoveryRequests).toHaveLength(discoveriesBeforeReopen.length + 1);
  expect(appSettingsPatchRequests).toHaveLength(4);
  expect(mcpRequests.filter((request) => (
    request.method !== 'GET' && !discoveryRequests.includes(request)
  ))).toHaveLength(10);
  expect(unexpectedApiRequests).toEqual([]);
  expect(diagnostics).toEqual([]);

});
