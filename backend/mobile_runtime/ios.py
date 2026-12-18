# [Sync] 2026-12-18: Provide the private previous-process dispatch lookup to embedded Chat reads.
# [Sync] 2026-11-27: publish account-bound task identity and phase to the system card without message content.
# [Sync] 2026-11-26: own one native lease registration per original Chat POST and expire its exact accepted turn.
# [Sync] 2026-11-03: bind one native-verified account to event-driven local Thread presence without HTTP or polling.
# [Sync] 2026-10-31: bind configured Admin JSON HTTP to the existing native URLSession transport.
# [Sync] 2026-10-30: bind the pinned Notion CLI process adapter beside existing plugin/runtime owners.
# [Sync] 2026-11-02: use the existing backend display-name constant for API metadata.
# [Input] Bundled CPython, pinned dependencies, production business routers and shared transport policy.
# [Output] One in-process ASGI application, native pull transport and application-owned HTTP for original Next.
# [Pos] iOS backend composition; data authority and Claude execution require qualified owners.
# [Sync] 2026-10-25: keep one persistent ASGI event loop and use bounded pull streaming/cancellation.
# [Sync] 2026-10-25: bind the actual original Factory before mounting the canonical 24-router inventory.
# [Sync] 2026-10-25: bind the native-owned original Runtime endpoint without exposing its authentication metadata.
# [Sync] 2026-10-25: start original Next against the same ASGI application; retry observation preserves bound owners.
# [Sync] 2026-10-25: load the application's regular .env before importing the original configuration consumers.
# [Sync] 2026-10-25: bind the original production request/data owner and managed MCP composition before protected routes.
# [Sync] 2026-10-25: bind the existing plugin runtime root to the same application data container as workspaces/files.
# [Sync] 2026-10-26: restore bundled immutable plugin artifacts and bind original CLI checks to the native Runtime.
# [Sync] 2026-10-26: bind the original confirmation worker for explicit message dispatch without a global claim scan.
# [Sync] 2026-11-02: emit startup-only wall/process-CPU phase metadata while retaining original owners and exceptions.
# [Sync] 2026-11-19: start optional native APM export from a private installation configuration.

from seo_content import APP_NAME
import asyncio
import base64
from contextlib import contextmanager
import json
import os
from pathlib import Path
import platform
import sys
import threading
import time
import tomllib
from uuid import uuid4

from dotenv import load_dotenv

load_dotenv(Path(__file__).parents[1] / ".env", override=False)
# Preserve the original FastAPI/Next ownership for the BFF's Cookie key.
# Node retains the original frontend/.env.local for its own configuration consumers.
os.environ.pop("INK_DREAM_BFF_COOKIE_SECRET", None)

from fastapi import FastAPI
from observability import TraceMiddleware, configure_tracing, record_startup
from routers.public import create_public_router
from .asgi_transport import NativeASGITransport
from .ios_chat_submission import apply_submission, previous_dispatch, resolve_submission

_contract = json.loads((Path(__file__).parents[2] / "mobile/shared/bridge/contract.json").read_text())
_policy = _contract["transportPolicy"]
_business_routers = ()
_loop = None
_app = None
_lifespan = None
_transport = None
_claude_endpoint = None
_factory_owner = None
_admin_request_owner = None
_http_owner = None
_web_origin = None
_startup_lock = threading.Lock()
_traced_app = None
_presence_subscription = None
_presence_generation = None


def thread_presence(payload: str) -> str:
    """Native-only account binding; actor comes from the host's original session read."""
    async def configure():
        global _presence_subscription, _presence_generation
        value = json.loads(payload)
        generation = value["generation"]
        if value.get("release"):
            if _presence_generation == generation and _presence_subscription is not None:
                _presence_subscription()
                _presence_subscription = None
                _presence_generation = None
            return "{}"
        if _factory_owner is None:
            raise RuntimeError("Dream Factory has not started")
        actor = value["actorId"]
        if not isinstance(actor, str) or not actor or not isinstance(generation, str) or not generation:
            raise ValueError("Invalid local Thread presence scope")
        if _presence_subscription is not None:
            _presence_subscription()
        _presence_generation = generation
        sequence = 0
        previous = object()
        from _dream_native import thread_presence as publish

        def changed(task):
            nonlocal sequence, previous
            if _presence_generation != generation or task == previous:
                return
            previous = task
            sequence += 1
            publish(json.dumps({
                "ownerId": actor, "generation": generation, "sequence": sequence,
                "hasActiveThread": task is not None,
                "threadId": task.thread_id if task else None,
                "phase": task.phase if task else None,
                "observedAt": time.time() * 1000,
            }))

        _presence_subscription = _factory_owner.factory.observe_thread_task(actor, changed)
        return "{}"

    return _submit(configure())


def native_chat_submission(payload: str) -> str:
    """Private host operations, serialized on the original Factory event loop."""
    return json.dumps(_submit(apply_submission(json.loads(payload))))


@contextmanager
def _startup_phase(phase):
    """Measure fixed startup operations; process CPU includes concurrent native threads."""
    wall, cpu = time.perf_counter_ns(), time.process_time_ns()
    succeeded = False
    try:
        yield
        succeeded = True
    finally:
        # Diagnostic output cannot replace an original startup result or exception.
        try:
            print("DREAM_STARTUP " + json.dumps({
                "layer": "python", "phase": phase, "outcome": "ok" if succeeded else "failed",
                "elapsedMs": (time.perf_counter_ns() - wall) / 1_000_000,
                "processCpuMs": (time.process_time_ns() - cpu) / 1_000_000,
                "timestampMs": time.time_ns() // 1_000_000, "pid": os.getpid(),
            }), file=sys.stderr, flush=True)
        except Exception:
            pass


def _submit(coroutine):
    if _loop is None:
        coroutine.close()
        raise RuntimeError("Dream Python backend has not started")
    return asyncio.run_coroutine_threadsafe(coroutine, _loop).result()


async def _initialize():
    global _app, _lifespan, _transport, _traced_app
    if sys.platform == "ios":
        # Match the original backend process's default directory using bundled
        # sources. Workspace Mode still owns its separate optional per-turn cwd.
        os.chdir(Path(__file__).parents[1])
    with (Path(__file__).parents[1] / "pyproject.toml").open("rb") as source:
        version = tomllib.load(source)["project"]["version"]
    _app = FastAPI(title=f"{APP_NAME} API", docs_url=None, redoc_url=None, openapi_url=None)
    _app.state.resolve_native_chat_submission = resolve_submission
    _app.state.previous_native_dispatch = previous_dispatch
    _app.include_router(create_public_router(backend_version=version, cors_allow_origins=[],
                                              public_base_url="/", backend_public_base_url="/"))
    _lifespan = _app.router.lifespan_context(_app)
    await _lifespan.__aenter__()
    _traced_app = TraceMiddleware(_app)
    _transport = NativeASGITransport(_traced_app, _contract)


async def _bind_runtime(endpoint):
    global _claude_endpoint, _factory_owner, _admin_request_owner, _business_routers, _http_owner, _web_origin
    if _claude_endpoint is not None:
        if endpoint != _claude_endpoint:
            raise RuntimeError("DREAM_AGENT_OWNER_ALREADY_BOUND")
    else:
        from .ios_claude_transport import read_native_endpoint
        native = read_native_endpoint(endpoint)
        root = Path(native["workspaceRoot"])
        # These values are owned by this application sandbox before any router or
        # storage singleton imports them. Files stay in this application's sandbox.
        os.environ["AGENT_CWD"] = str(root)
        storage = root.parent / "files"
        storage.mkdir(mode=0o700, exist_ok=True)
        os.chmod(storage, 0o700)
        os.environ["FILE_STORAGE_LOCAL_DIR"] = str(storage)
        os.environ["INK_CLAUDE_PLUGIN_RUNTIME_ROOT"] = str(root.parent / "claude-plugin-runtime")
        with _startup_phase("plugin_prepare"):
            from .ios_plugin_runtime import prepare_plugin_runtime
            prepare_plugin_runtime(endpoint)
        with _startup_phase("notion_prepare"):
            from .ios_notion_runtime import prepare_notion_runtime
            prepare_notion_runtime(endpoint)
        if _admin_request_owner is None:
            with _startup_phase("admin_auth_prepare"):
                from services.admin_data import AdminDataConfig
                from services.admin_data.request_auth import create_production_admin_request_auth
                from claude_mcp.service import configure_default_claude_mcp_service
                admin_config = AdminDataConfig.from_env()
                if sys.platform == "ios":
                    from _dream_native import admin_http
                    from .ios_admin_http import install_admin_http
                    install_admin_http(admin_config, admin_http)
                owner = create_production_admin_request_auth(admin_config)
                try:
                    configure_default_claude_mcp_service(owner.client)
                except BaseException:
                    owner.close()
                    raise
                _admin_request_owner = owner
                _app.state.admin_request_auth = owner
        with _startup_phase("factory_prepare"):
            from .ios_factory import IOSFactoryOwner
            from claude_agent.runtime_owner import bind_thread_factory
            if _factory_owner is None:
                _factory_owner = IOSFactoryOwner(endpoint)
                bind_thread_factory(_factory_owner.factory)
            if _factory_owner.endpoint != endpoint:
                raise RuntimeError("DREAM_AGENT_OWNER_ALREADY_BOUND")
        with _startup_phase("business_routes_prepare"):
            from routers import load_business_routers
            modules = load_business_routers()
            for module in modules:
                _app.include_router(module.router)
            from services.deck.story_workflow_application import story_workspace_get_dream_confirmation_coordinator
            story_workspace_get_dream_confirmation_coordinator().bind_worker(
                _admin_request_owner.story_workspace_confirmation_worker()
            )
            _factory_owner.start()
        _business_routers = modules
        _claude_endpoint = endpoint
    with _startup_phase("asgi_listener_start"):
        from .ios_http import IOSHTTPServer
        if _http_owner is None:
            _http_owner = IOSHTTPServer(_traced_app)
        await _http_owner.start()
    with _startup_phase("next_web_ready"):
        from .ios_claude_transport import start_native_web
        _web_origin = await start_native_web(endpoint, _http_owner.origin)


async def _complete(value):
    owner = "native_" + uuid4().hex
    try:
        head = await _transport.open(owner, {**value, "clientRequestId": uuid4().hex})
        body = bytearray()
        while True:
            chunk = await _transport.read(owner, {"requestId": head["requestId"], "streamId": head["streamId"]})
            body.extend(base64.b64decode(chunk["dataBase64"]))
            if chunk["done"]:
                break
        return {"status": head["status"], "headers": head["headers"], "body": body.decode("utf-8")}
    finally:
        await _transport.cancel_owner(owner)


def _observe_startup(started, ended, failed):
    try:
        # Private app container configuration provisioned onto the developer device.
        # Keep credentials out of the app bundle, process environment and children.
        path = Path(os.environ['HOME']) / 'Library/Application Support/dream-otel.json'
        with path.open('rb') as source:
            config = json.loads(source.read(4097))
        endpoint = config['endpoint']
        if not isinstance(endpoint, str) or not endpoint.startswith('https://'):
            return
        configure_tracing({
            'INK_TRACE_ENABLED': 'true', 'OTEL_SERVICE_NAME': 'ink-memory-dream-native',
            'OTEL_EXPORTER_OTLP_TRACES_ENDPOINT': endpoint,
            'OTEL_EXPORTER_OTLP_TRACES_HEADERS': config['headers'],
        }, signed_parent=False)
        record_startup('ios.runtime', started, ended_ns=ended, failed=failed)
    except Exception:
        pass


def start(payload: str | None = None) -> str:
    started = time.time_ns()
    failed = True
    try:
        result = _start(payload)
        failed = False
        return result
    finally:
        if sys.platform == 'ios' and payload is not None:
            try:
                runtime_started = json.loads(payload).get('runtimeStartedNs')
                if type(runtime_started) is int and 0 < runtime_started <= started:
                    started = runtime_started
                threading.Thread(target=_observe_startup, args=(started, time.time_ns(), failed),
                                 name='DreamStartupTrace', daemon=True).start()
            except Exception:
                pass


def _start(payload: str | None) -> str:
    global _loop
    with _startup_lock:
        if _loop is None:
            _loop = asyncio.new_event_loop()
            threading.Thread(target=_loop.run_forever, name="DreamASGI", daemon=True).start()
            try:
                with _startup_phase("public_app_initialize"):
                    _submit(_initialize())
            except BaseException:
                _loop.call_soon_threadsafe(_loop.stop)
                _loop = None
                raise
    with _startup_phase("public_health_read"):
        health = _submit(_complete({"method": "GET", "path": "/api/health"}))
        if health["status"] != 200:
            raise RuntimeError("Dream health handler did not return HTTP 200")
    runtime = None
    if payload is not None:
        from .ios_claude_transport import query_native_status
        endpoint = json.loads(payload)["runtimeEndpoint"]
        with _startup_phase("node_status_read"):
            runtime = _submit(query_native_status(endpoint))
        with _startup_lock:
            _submit(_bind_runtime(endpoint))
    return json.dumps({
        "pythonVersion": platform.python_version(), "platform": sys.platform,
        "simulator": platform.ios_ver().is_simulator if sys.platform == "ios" else None,
        "health": json.loads(health["body"]),
        "routes": sorted(route.path for route in _app.routes),
        "businessRouterModules": [module.__name__ for module in _business_routers],
        "businessReady": False,
        "resourcePolicyStatus": _factory_owner.policy.status if _factory_owner else None,
        "localBackendOrigin": _http_owner.origin if _http_owner else None,
        "localWebOrigin": _web_origin,
        "embeddedNode": runtime,
    })


def request(payload: str) -> str:
    if _transport is None:
        raise RuntimeError("Dream Python backend has not started")
    return json.dumps(_submit(_complete(json.loads(payload))))


def bridge(payload: str) -> str:
    """Native-owned envelope dispatch; no new HTTP endpoint is registered."""
    if _transport is None:
        raise RuntimeError("Dream Python backend has not started")
    value = json.loads(payload)
    operation = {"runtime.request": _transport.open, "runtime.response.read": _transport.read,
                 "runtime.cancel": _transport.cancel}.get(value["method"])
    if operation is None:
        raise ValueError("Invalid native transport operation")
    return json.dumps(_submit(operation(value["pageGeneration"], value["params"])))


def close_document(payload: str) -> str:
    value = json.loads(payload)
    _submit(_transport.cancel_owner(value["pageGeneration"]))
    return "{}"
