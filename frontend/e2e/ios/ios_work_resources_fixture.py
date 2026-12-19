# [Input] Isolated Simulator Chat host and the public Work directory GET contracts.
# [Output] A failed first connector read, then one mounted Notion source and empty MCP and plugin lists.
# [Pos] Optional provider for prepare-chat-recovery-fixture.py --work-resources in the .uitests copy.
# [Sync] 2026-12-20: cover source navigation and retry without real provider access or writes.
import platform

from fastapi import HTTPException
from ios_chat_recovery_fixture import bind as bind_chat
from mobile_runtime import ios


async def bind(endpoint):
    if platform.ios_ver().is_simulator is not True:
        raise RuntimeError("The Work fixture requires a Simulator")
    if ios._claude_endpoint is None:
        _mount_reads(ios._app)
    await bind_chat(endpoint)


def _mount_reads(app):
    # The fault belongs to this app instance. Every subsequent read, including a
    # detail load and a return to the directory, must see the same source.
    first_read = True

    @app.get("/api/connectors")
    async def connectors():
        nonlocal first_read
        if first_read:
            first_read = False
            raise HTTPException(status_code=404, detail="Not Found")
        synced = "2026-10-28T00:00:00Z"
        rule = {"enabled": False, "interval_minutes": 15, "revision": 1}
        return {"connectors": [{
            "id": "notion-native", "name": "Notion Resource Connector", "platform": "notion",
            "auth_status": "authenticated", "created_at": "2026-09-01T00:00:00Z",
            "updated_at": synced, "last_synced_at": synced,
            "sources": [{
                "id": "source-db-old", "external_id": "db-old", "resource_type": "notion_database",
                "title": "工作台资料库 · 跨栏目阅读与导航记录", "sync_status": "synced",
                "page_count": 2, "updated_at": synced,
            }],
            "sync_policy": {
                "schema_version": 1, "default": rule, "desired": rule, "effective": rule,
                "status": "disabled", "schedule_due": False, "allowed_interval_minutes": [15, 60],
            },
        }]}

    @app.get("/api/connectors/notion/capabilities")
    async def capabilities():
        return {"catalog": {
            "schema_version": 5, "package_revision": "settings-navigation-1",
            "cli_installation": {
                "status": "installed", "required_version": "0.15.1",
                "install_command": "npm install -g ntn@0.15.1",
            },
            "mcp_inventory": {
                "status": "not_integrated", "revision": None,
                "read_status": "not_integrated", "write_status": "not_integrated",
            },
            "skills": [], "operations": [],
        }}

    @app.get("/api/claude-mcp/capability")
    async def mcp_capability():
        return {
            "enabled": True, "reason_code": None, "cli_version": None, "minimum_cli_version": None,
            "headless_minimum_cli_version": None, "credential_identity": None, "management_mode": "managed_db",
            "schema_capability": "dream.managed-mcp-resources.v1", "schema_version": 1,
            "transports": ["streamable_http", "sse", "stdio"],
        }

    @app.get("/api/claude-mcp/servers")
    async def servers():
        return {"servers": []}

    @app.get("/api/claude-plugins/installations")
    async def installations():
        return {"installations": [], "permissions": {"can_manage_shared_plugins": False}}

    @app.get("/api/claude-plugins/operations")
    async def operations():
        return {"operations": []}
