# [Input] Actual Dream authentication dependency, restricted API routes and a recording Admin transport.
# [Output] Public one-time metadata, subject enforcement, denied routes and short-grant verification.
# [Pos] Offline FastAPI and HTTP protocol regression tests, no real tokens or model calls.
# [Sync] 2026-12-26: personal Bearer lifecycle.
import json
from uuid import uuid4

import httpx
import pytest
from fastapi import FastAPI
from fastapi.testclient import TestClient

from routers.auth import router
from routers import claude_agent
from services.admin_data import AdminDataClient, AdminDataConfig, AdminDataError, OAuthPrincipalClaims
from services.admin_data.profile_data import CURRENT_PROFILE
from services.admin_data.request_auth import AdminRequestAuth

AGENT = "dpt_" + "a" * 43
PERSONAL = "dpt_" + "p" * 43
BROWSER = {"Authorization": "Bearer user-login"}
AUTH = {"Authorization": "Bearer " + PERSONAL}


class Verifier:
    def verify(self, token, *, required_scopes):
        assert token in {"user-login", "short-grant", "agent-grant"}
        personal = token != "user-login"
        scopes = frozenset(["dream:read"] if token == "short-grant" else ["dream:read", "dream:write"])
        if not required_scopes <= scopes:
            raise AdminDataError("INSUFFICIENT_SCOPE", 403)
        return OAuthPrincipalClaims("owner", "browser", scopes, "dpt:request" if personal else "session", 100, 400)


@pytest.fixture
def app_client():
    config = AdminDataConfig(base_url="https://admin.example", issuer="https://admin.example/api/auth",
                             resource="https://dream.example/api", service_secret="s" * 32, service_client_id="service")
    calls = []
    item = dict(id=str(uuid4()), label="Quest", permission="read", created_at="2026-01-01T00:00:00Z",
                last_used_at=None, expires_at="2026-02-01T00:00:00Z", revoked_at=None)

    def serve(request):
        rid = request.headers["x-request-id"]
        token = request.headers["authorization"].split()[1]
        if request.url.path.endswith("/personal-tokens"):
            assert request.headers["x-ink-dream-service-authorization"] == "Bearer service-identity"
            command = json.loads(request.content)
            assert command.pop("request_id") == rid
            action = command.pop("action")
            calls.append(action)
            assert token in ({PERSONAL, AGENT} if action == "resolve" else {"user-login"})
            if action == "resolve":
                if (command["write"] and token != AGENT) or item["revoked_at"]:
                    return httpx.Response(403 if command["write"] else 401, json={"request_id": rid,
                        "error": {"code": "PERSONAL_TOKEN_DENIED", "message": "denied"}})
                data = {"access_token": "agent-grant" if token == AGENT else "short-grant"}
            elif action == "list":
                data = {"items": [item]}
            elif action == "create":
                assert command == {"label": "Quest", "days": 30, "permission": "read"}
                data = {"item": item, "token": PERSONAL}
            else:
                assert command["id"] == item["id"]
                if action == "revoke":
                    item["revoked_at"] = "2026-01-03T00:00:00Z"
                elif action == "renew":
                    assert command["days"] == 7
                    item["expires_at"] = "2026-02-08T00:00:00Z"
                data = {"item": item}
        elif request.url.path.endswith("/capabilities"):
            data = {"version": "1", "auth": {"issuer": config.issuer, "jwks_uri": config.jwks_uri, "algorithm": "ES256",
                    "resource": config.resource, "clients": {"browser": "browser", "device": "device"},
                    "scopes": ["dream:read", "dream:write"], "delegations": []},
                    "schema_capabilities": [], "operations": [CURRENT_PROFILE.capability.model_dump()]}
        elif request.url.path.endswith("/principal"):
            data = {"subject": "owner", "canonical_user_id": "42", "client_id": "browser", "status": "active",
                    "scopes": ["dream:read"] if token == "short-grant" else ["dream:read", "dream:write"]}
        else:
            assert request.url.path.endswith("/operations/user-profile.current") and token == "short-grant"
            data = {"user": {"id": "42", "email": "member@example.test", "display_name": None, "avatar_url": None,
                    "role": "user", "created_at": "2026-01-01T00:00:00Z", "updated_at": None, "auth_providers": ["credential"]}}
        return httpx.Response(200, json={"request_id": rid, "data": data})

    with httpx.Client(transport=httpx.MockTransport(serve)) as http:
        client = AdminDataClient(config, client=http, operations=(CURRENT_PROFILE,), service_token_provider=lambda: "service-identity")
        app = FastAPI()
        app.include_router(router)
        app.include_router(claude_agent.router)
        app.state.admin_request_auth = AdminRequestAuth(config, client=client, verifier=Verifier())
        with TestClient(app) as web:
            yield web, calls, app.state.admin_request_auth


def test_lifecycle(app_client):
    web, calls, owner = app_client
    base = "/api/settings/tokens"
    created = web.post(base, headers=BROWSER, json={"label": " Quest ", "days": 30, "permission": "read"})
    assert created.status_code == 200 and created.headers["cache-control"] == "no-store"
    assert created.json()["token"] == PERSONAL
    path = base + "/" + created.json()["item"]["id"]
    assert PERSONAL not in web.get(base, headers=BROWSER).text
    assert web.get("/api/me", headers=AUTH).json()["id"] == 42
    assert web.post(path + "/renew", json={"days": 7}, headers=BROWSER).status_code == 200
    with pytest.raises(AdminDataError, match="PERSONAL_TOKEN_DENIED"):
        owner.authenticate_personal(PERSONAL, "write-1", required_scopes=frozenset({"dream:write"}))
    assert web.post(path + "/revoke", headers=BROWSER).json()["item"]["revoked_at"]
    assert web.get("/api/me", headers=AUTH).status_code == 401
    assert calls == ["create", "list", "resolve", "renew", "resolve", "revoke", "resolve"]


def test_rejects_redelegation_and_untrusted_input(app_client):
    web, calls, _ = app_client
    base = "/api/settings/tokens"
    assert web.get(base, headers=AUTH).status_code == 403
    assert web.post(base, headers=AUTH, json={}).status_code == 403
    assert web.get(base + "?token=" + PERSONAL).status_code == 401
    assert web.get("/api/me", headers={"Authorization": "Bearer dpt_bad"}).status_code == 401
    assert web.get(base, headers={"Authorization":"Bearer short-grant"}).status_code == 401
    for bad in ({"owner_id": 1}, {"days": 365}, {"label": " "}, {"permission": "admin"}, {"token": PERSONAL}):
        result = web.post(base, headers=BROWSER, json={"label":"Quest", "days":7, "permission":"read", **bad})
        assert result.status_code == 422 and PERSONAL not in result.text
    assert not calls


def test_agent_grant_allows_thread_creation_only_on_allowed_routes(app_client, monkeypatch):
    web, calls, _ = app_client
    used = []

    def create_thread(self, body, request_id, *, access_token):
        used.append(access_token)
        return claude_agent.chat_dto.ThreadCreateResultDTO(thread_id="test-thread", deck_id=None, voice_id=None)

    monkeypatch.setattr(claude_agent.AdminChatData, "create_thread", create_thread)
    agent = {"Authorization": "Bearer " + AGENT}
    path = "/api/claude-agent/threads"
    assert web.post(path, headers=AUTH, json={}).status_code == 403
    assert not used
    result = web.post(path, headers=agent, json={})
    assert result.status_code == 200 and result.json()["thread_id"] == "test-thread"
    assert used == ["agent-grant"]
    assert web.delete(path + "/test-thread", headers=agent).status_code == 403
    assert web.get("/api/settings/tokens", headers=agent).status_code == 403
    assert calls == ["resolve", "resolve"]
