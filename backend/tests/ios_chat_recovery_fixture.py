# [Sync] 2026-12-18: stream the input in uppercase and keep receipts in the isolated app container.
# [Sync] 2026-12-18: exercise production Service claim checkpoints, stale dispatch settlement and a subsequent ordinary send.
# [Input] An explicitly prepared Simulator-only bundle and its private native workspace.
# [Output] Deterministic Chat provider receipts through the production routes and Factory.
# [Pos] Isolated test composition. The packaging harness includes this module only in the qualification copy.
import asyncio
from datetime import datetime, timezone
import json
import os
from pathlib import Path
import platform
from types import SimpleNamespace
from uuid import uuid4

from claude_agent.thread_factory import ClaudeAgentThreadFactory, NormalizedAgentEvent
from claude_agent.service import ClaudeAgentService, _TurnExecution, _TurnContext
from claude_agent.tool_confirmation_store import ToolConfirmationStore
from services.admin_data.agent_turn_persistence import AdminAgentTurnPersistence
from services.admin_data.continuation_data import ProgressInput
from ios_recovery_storage import UnitContinuationStorage
from mobile_runtime import ios
from mobile_runtime.ios_claude_transport import read_native_endpoint, start_native_web
from mobile_runtime.ios_http import IOSHTTPServer
from claude_agent.runtime_owner import bind_thread_factory
from services.admin_data import chat_models as dto
from services.admin_data.errors import AdminDataError
from services.admin_data.request_auth import AdminRequestActor


ACTOR = AdminRequestActor("ios-recovery-fixture", "7", "ios-recovery-fixture",
                         frozenset({"dream:read", "dream:write"}), 1, 9999999999, "fixture")
CONFIG = {"workspace_enabled": False, "im_full_access_enabled": False}


def timestamp():
    return datetime.now(timezone.utc).isoformat(timespec="seconds")


class AdminFixture:
    def __init__(self, path):
        self.path = path
        self.data = json.loads(path.read_text()) if path.exists() else {
            "threads": {}, "messages": {}, "inputs": {}, "calls": [], "stops": [], "writes": []
        }

    def save(self):
        target = self.path.with_suffix(".tmp")
        target.write_text(json.dumps(self.data), encoding="utf-8")
        target.replace(self.path)

    def create_thread(self, request):
        thread_id = str(uuid4())
        row = dto.ChatThreadDTO(id=thread_id, user_id=ACTOR.canonical_user_id, title=request.title,
                               deck_id=None, voice_id=None, created_at=timestamp(), updated_at=timestamp(),
                               claude_session_id=None, agent_contract_version=None)
        self.data["threads"][thread_id] = row.model_dump()
        self.save()
        return dto.ThreadCreateResultDTO(thread_id=thread_id, deck_id=None, voice_id=None)

    def get_thread(self, request):
        return dto.ThreadResultDTO(thread=self.data["threads"].get(request.thread_id))

    def list_threads(self, _request):
        return dto.ThreadListResultDTO(threads=[
            dto.ChatThreadSummaryDTO(**{key: value for key, value in item.items()
                                        if key in dto.ChatThreadSummaryDTO.model_fields})
            for item in self.data["threads"].values()
        ])

    def list_messages(self, request):
        return dto.MessageListResultDTO(messages=self.data["messages"].get(request.thread_id, []))

    def message_page(self, request):
        messages = self.list_messages(request).messages
        return dto.MessagePageResultDTO(messages=messages, has_more=False,
                                        latest_message_id=messages[-1].id if messages else None)

    def latest_message(self, request):
        return dto.LatestMessageResultDTO(message_id=self.message_page(request).latest_message_id)

    def list_task_session_links(self, _request):
        return dto.TaskSessionLinksResultDTO(source=None, created=[])

    def list_inputs(self, request):
        return dto.QueueListResultDTO(entries=self.data["inputs"].get(request.thread_id, []))

    def record_message(self, thread_id, identity, role, parts, metadata=None, final=None):
        row = dto.ChatMessageDTO(id=identity, role=role, parts=parts, metadata=metadata,
                                 created_at=timestamp(), metadata_decode_error=False, history_final_text=final,
                                 history_process_available=False, history_projection_version=1 if final else None)
        rows = self.data["messages"].setdefault(thread_id, [])
        assert all(item["id"] != identity for item in rows)
        rows.append(row.model_dump())
        self.save()


    def continuation_progress(self, request):
        entry = next(row for row in self.data["inputs"][request.thread_id]
                     if row["message_id"] == request.message_id)
        assert entry["dispatch_turn_id"] == request.dispatch_turn_id
        assert self.data["owners"][request.message_id] == request.owner
        assert entry["revision"] == request.expected_revision and entry["status"] == "dispatching"
        entry.update(revision=entry["revision"] + 1, status={
            "arm_query": "dispatching", "complete": "consumed", "fail_after_query": "failed",
            "fail_before_query": "failed", "mark_unknown": "state_unknown",
        }[request.action])
        self.data.setdefault("progress", []).append([request.message_id, request.action])
        self.save()
        return dto.QueueEntryResultDTO(entry=entry)


class FixturePersistence(AdminAgentTurnPersistence):
    def __init__(self, admin, grant_id):
        self.admin = admin
        self.continuation_grant_id = grant_id

    def start(self): pass
    def close(self): pass
    def bind_memory_provider(self, provider): pass
    def bind_thread_tool_provider(self, provider): pass

    def continuation_snapshot(self, *, actor_id, thread_id, message_id, dispatch_turn_id):
        assert actor_id == ACTOR.canonical_user_id
        messages = self.admin.list_messages(dto.ThreadIdInputDTO(thread_id=thread_id)).messages
        return SimpleNamespace(thread=dto.ChatThreadDTO(**self.admin.data["threads"][thread_id]),
                               messages=messages, history_digest="e" * 64)

    def continuation_claim(self, *, actor_id, input_dto):
        thread_id, message_id = input_dto.thread_id, input_dto.message_id
        entries = self.admin.data["inputs"].setdefault(thread_id, [])
        assert not any(row["status"] in {"dispatching", "state_unknown"} for row in entries)
        parts = json.loads(input_dto.parts_json)
        self.admin.record_message(thread_id, message_id, "user", parts)
        entry = dto.QueueEntryDTO(thread_id=thread_id, message_id=message_id, status="dispatching",
                                  queue_sequence=str(len(entries) + 1), revision=2,
                                  dispatch_turn_id=input_dto.dispatch_turn_id,
                                  created_at=timestamp(), text=parts[0]["text"])
        entries.append(entry.model_dump())
        self.admin.data.setdefault("owners", {})[message_id] = input_dto.owner
        self.admin.save()
        return entry

    def continuation_progress(self, *, actor_id, input_dto):
        return self.admin.continuation_progress(input_dto).entry


class TurnFixture(ClaudeAgentService):
    def __init__(self, admin):
        super().__init__(continuation_storage_factory=UnitContinuationStorage)
        self.admin = admin

    async def assemble_context(self, request, *, state, bus, runner):
        execution = _TurnExecution(request=request, state=state, runner=runner,
            run_options=SimpleNamespace(cwd=None, claude_config_home=None, claude_tmp_workspace=None),
            turn_context=_TurnContext(queue=asyncio.Queue(), confirmation_store=ToolConfirmationStore()))
        execution.bus = bus
        return execution

    async def _execute_session_inner(self, execution):
        request, state, bus = execution.request, execution.state, execution.bus
        thread_id, message_id, turn_id = request.thread_id, request.message_id, state.current_turn_id
        text = request.message_parts[0]["text"]
        execution.continuation_armed = True
        execution.continuation_claim = request.admin_turn_persistence.continuation_progress(
            actor_id=request.user_id, input_dto=ProgressInput(thread_id=thread_id, message_id=message_id,
            owner=execution.continuation_owner, dispatch_turn_id=turn_id,
            expected_revision=execution.continuation_claim.revision, action="arm_query"))
        self.admin.data["calls"].append({"thread": thread_id, "message": message_id, "turn": turn_id, "text": text})
        self.admin.save()
        assistant_id = str(uuid4())
        await bus.publish(NormalizedAgentEvent.create("start", {"messageId": assistant_id}))
        await bus.publish(NormalizedAgentEvent.create("message-metadata", {"turnId": turn_id}))
        await bus.publish(NormalizedAgentEvent.create("text-start", {"id": "fixture-text"}))
        final = text.upper()
        prefix = final.partition(" ")[0]
        await bus.publish(NormalizedAgentEvent.create("text-delta", {"id": "fixture-text", "delta": prefix}))
        try:
            # Leave time for Home, Stop and termination. The fourth turn follows the restart.
            await asyncio.sleep(3 if execution.continuation_claim.queue_sequence == "4" else 20)
        except asyncio.CancelledError:
            execution.continuation_stopped = True
            self.admin.data["stops"].append(turn_id)
            self.admin.record_message(thread_id, assistant_id, "assistant",
                                      [{"type": "text", "text": prefix}],
                                      {"turnId": turn_id, "turnStatus": "cancelled", "is_partial": True})
            raise
        if len(final) > len(prefix):
            await bus.publish(NormalizedAgentEvent.create("text-delta", {
                "id": "fixture-text", "delta": final[len(prefix):],
            }))
        await bus.publish(NormalizedAgentEvent.create("text-end", {"id": "fixture-text"}))
        self.admin.record_message(thread_id, assistant_id, "assistant", [{"type": "text", "text": final}],
                                  {"turnId": turn_id, "turnStatus": "completed", "finalPartIndex": 0}, final)
        execution.user_response_committed = True
        execution.sdk_terminal_received = True
        await bus.publish_terminal(NormalizedAgentEvent.create("finish", {"finishReason": "stop"}))

    async def mark_auto_repair_failed(self, _request):
        pass


class NoNetworkClient:
    def capabilities_snapshot(self, _request_id):
        return None

    def supports(self, *args, **kwargs):
        return False

    def capabilities(self, request_id):
        raise AdminDataError("FIXTURE_CAPABILITY_UNAVAILABLE", 503, request_id)


class TurnOwner:
    client = NoNetworkClient()
    session_broker_settings = SimpleNamespace(timeout_seconds=3)

    def workflow_context(self, *args):
        return SimpleNamespace(context=None)

    def gateway_runtime(self, *args):
        return None

    def editor_runtime(self, *args, **kwargs):
        return None

    def turn_persistence(self, actor, resolution, request_id):
        return FixturePersistence(self.admin, request_id)


async def bind(endpoint):
    if platform.ios_ver().is_simulator is not True:
        raise RuntimeError("The recovery fixture requires a Simulator")
    if ios._claude_endpoint is not None:
        return
    workspace = Path(read_native_endpoint(endpoint)["workspaceRoot"])
    os.environ["AGENT_CWD"] = str(workspace)
    root = workspace.parent
    root.mkdir(parents=True, exist_ok=True)
    fixture = AdminFixture(root / "ios-chat-recovery-receipts.json")
    TurnOwner.admin = fixture
    factory = ClaudeAgentThreadFactory(runner_factory=object)
    factory._service = TurnFixture(fixture)
    bind_thread_factory(factory)
    from routers import claude_agent as chat
    ios._factory_owner = SimpleNamespace(factory=factory, policy=SimpleNamespace(status="fixture"))
    ios._app.dependency_overrides[chat.get_current_user] = lambda: {"user_id": 7, "_admin_actor": ACTOR}
    ios._app.dependency_overrides[chat.get_admin_request_auth] = TurnOwner
    ios._app.dependency_overrides[chat.get_admin_chat_data] = lambda: fixture

    async def invoke(_user, operation, request, **_kwargs):
        return operation(request)

    async def model(*_args, **_kwargs):
        return "fixture-model"

    async def bindings(_user):
        return {}

    chat._chat_invoke = invoke
    async def invoke_config_or_tasks(_user, _operation, request):
        from services.admin_data.scheduled_task_data import ScheduledTaskThreadInputDTO, ScheduledTaskThreadV3ResultDTO
        if isinstance(request, ScheduledTaskThreadInputDTO):
            return ScheduledTaskThreadV3ResultDTO(created=[], source=None)
        return CONFIG

    chat.invoke_admin_operation = invoke_config_or_tasks
    chat._resolve_platform_model_selection = model
    chat._load_current_user_mcp_app_resource_bindings = bindings
    chat.claude_agent_thread_factory = factory

    @ios._app.get("/auth/session")
    async def session():
        return {"csrf_token": "a" * 43, "user": {
            "id": "7", "email": "ios-recovery@example.test", "display_name": None,
            "avatar_url": None, "role": "user", "created_at": None,
        }}

    @ios._app.get("/api/system-config")
    async def config():
        return CONFIG

    @ios._app.get("/api/gateway/models")
    async def models():
        return {"defaultModelAlias": "fixture-model", "data": [{
            "modelAlias": "fixture-model", "displayName": "Uppercase", "protocol": "anthropic",
            "capabilities": {"chat": True}, "contextWindow": None, "maxOutputTokens": None,
            "enabled": True, "callable": True, "availability": "included",
            "requiredPlanCode": None, "upgradeHint": None,
        }]}

    @ios._app.get("/api/decks/catalog")
    async def decks():
        return {"decks": []}

    ios._app.include_router(chat.router)
    factory.start()
    async def observe(scope, receive, send):
        if scope["type"] == "http" and scope["method"] == "POST":
            path = scope["path"]
            if path == "/api/claude-agent" or path.endswith(("/stop", "/tool-confirm")):
                fixture.data.setdefault("writes", []).append(path)
                fixture.save()
        await ios._traced_app(scope, receive, send)

    ios._http_owner = IOSHTTPServer(observe)
    await ios._http_owner.start()
    ios._web_origin = await start_native_web(endpoint, ios._http_owner.origin)
    ios._claude_endpoint = endpoint
