# [Sync] 2026-11-27: project an account-scoped current task and phase for the native lock screen.
# [Sync] 2026-11-27: 按输入端限制并发提交，授权到期时结束本地执行。
# [Sync] 2026-11-26: bind native acceptance to the owned producer and scope expiry and reconnect to its turn.
# [Sync] 2026-11-13: queued inputs replace MCP names with their own submission selection, including empty.
# [Sync] 2026-11-04: 排队输入独立保存tools选择并按本次消息传递，缺省不继承上一条端侧工具。
# [Sync] 2026-11-04: avoid a second terminal transition for Service-owned continuation claims.
# [Sync] 2026-11-08: queued input stays pending through setup; Service alone claims it after transcript preparation.
# [Sync] 2026-11-03: expose account-scoped read-only running presence to local host observers; task ownership and dispatch remain unchanged.
# [Sync] 2026-10-26: retain current SDK observation while a verified committed reply completes its original queue lifecycle.
# [Sync] 2026-09-28: use the Admin-bound scheduled turn ID under the ordinary Thread lock before entering the shared Service.
# [Sync] 2026-10-25: accept a composition-owned Runner constructor for the iOS in-process transport.
# [Sync] 2026-10-25: send Stop cancellation once and shield pending cleanup from the bounded response wait.
# [Sync] 2026-09-27: bind a claimed task-result source turn to its persisted Admin identity.
# [Sync] 2026-09-28: expose source-input generations so wait_threads wakes when a user queues new input.
# [Sync] 2026-09-28: expose the owning Factory task's completion so task-result grants remain live through queued follow-up turns.
# [Sync] 2026-09-28: resolve owner completion on prelaunch stream rejection so result claims can settle after cleanup.
# [Sync] 2026-09-28: refresh Thread Tool authorization before settling an authenticated confirmation.
# [Sync] 2026-09-26: own the process-local durable input queue claim and selected-message interrupt path.
# [Sync] 2026-09-28: scope an acknowledged selected-input interrupt to its current turn.
# [Input] Consume claude_agent/thread_pool.py, claude_agent/service.py,
#         claude_agent/event_bus.py, claude_agent/admission.py,
#         libs/claude_agent_kit/runner.py, claude_agent/observer.py.
# [Output] Provide ClaudeAgentThreadFactory, build_session_id
#          to HTTP route handlers in server.py.
# [Pos] factory-entry node in backend/claude_agent
# [Sync] 2026-09-16: own Admin gateway-cli renewal and cleanup with each turn.
# [Sync] 2026-09-15: start server-only grant renewal under the existing turn owner and drain its separate Phase 4 cleanup.
# [Sync] 2026-09-15: start active Editor brokers after admission and drain every turn owner in Phase 4.
# [Sync] 2026-05-22: adapted from Pawkeyland application/claude_agent/thread_factory.py.
#                    session_id = user_id (no persona).
#                    Removed pet/persona/mem0/IdentityService/volcresource dependencies.
# [Sync] 2026-06-09: EventBus reconnect — SSE disconnect no longer cancels bg_task;
#                    subscribe_stream / run_streaming(reconnect) replay live frames;
#                    per-session lock held until bg_task completes.
# [Sync] 2026-06-25: add stop_thread() for frontend-initiated current-turn
#                    cancellation without destroying the chat thread.
# [Sync] 2026-08-03: assemble_context failure (e.g. WorkspacePackError from
#                    workspace plugin pack) now emits an SSE error frame +
#                    sentinel via the EventBus and resets lifecycle to IDLE,
#                    instead of a bare SSE disconnect + stuck RUNNING session.
# [Sync] 2026-08-22: acquire one process-local concurrency/memory admission
#                    lease before context/SDK startup and release it in every terminal path.
# [Sync] 2026-08-28: inject the last-known-good global Claude Code Runtime snapshot
#                    into every service-built turn without querying PostgreSQL on-path.
# [Sync] 2026-08-31: emit safe public text beside structured codes for binding-integrity failures.
# [Sync] 2026-09-01: execute one persisted Dream auto-repair user message as a
#                    normal continuation under the same lock, EventBus, and admission lease.

"""Claude Agent Thread Factory — 四阶段会话编排入口."""
from __future__ import annotations

import asyncio
import json
from collections import deque
from dataclasses import dataclass, replace
import logging
import os
from typing import Any, AsyncGenerator, AsyncIterator, Callable, Mapping, Optional
from uuid import uuid4

from services.admin_data import chat_models as chat_dto
from services.admin_data.chat_data import AdminChatData

from claude_agent.admission import (
    AgentAdmissionLease,
    ClaudeAgentAdmissionController,
)
from claude_agent.event_bus import IEventBus, create_event_bus
from claude_agent.chat_stream_adapter import ChatStreamAdapter
from claude_agent.observer import LoggingObserver, SessionObserverRegistry
from claude_agent.stream_events import NormalizedAgentEvent
from claude_agent.tool_confirmation_store import ToolConfirmationResolution
from libs.claude_agent_kit.server.agent_runner import ClaudeAgentRunner
from claude_agent.service import (
    ClaudeAgentRunRequest,
    ClaudeAgentService,
    ClaudeAgentTurnContinuation,
    _format_exception_for_sse,
)
from claude_agent.thread_pool import (
    AgentRunLifecycle,
    AgentRunState,
    AgentRunStatePool,
    AgentRunStateSweeper,
    _validate_session_id,
)
try:
    from services.story_workspace.dream_lifecycle_observer import (
        DreamObserver,
    )
except ModuleNotFoundError:
    from backend.services.story_workspace.dream_lifecycle_observer import (
        DreamObserver,
    )

logger = logging.getLogger(__name__)

_MAX_TOOL_CONFIRMATION_SNAPSHOT_IDS = 256
_MAX_TOOL_CALL_ID_LENGTH = 255


async def _publish_failure_terminal(
    bus: IEventBus,
    error_text: str,
    *,
    error_code: str | None = None,
    retryable: bool | None = None,
    retry_after_seconds: int | None = None,
) -> None:
    """Close one still-open turn with the existing Chat failure contract.

    Normal execution remains owned by ``ClaudeAgentService.execute_session``.
    This helper is only for factory failures that occur outside that method's
    normal runner-result path.  ``IEventBus.is_done`` keeps the fallback from
    adding a second terminal after a service already closed the stream.
    """

    if bus.is_done:
        return
    error_data: dict[str, Any] = {"errorText": error_text}
    if error_code:
        error_data["errorCode"] = error_code
    if retryable is not None:
        error_data["retryable"] = retryable
    if retry_after_seconds is not None:
        error_data["retryAfterSeconds"] = retry_after_seconds
    await bus.publish(NormalizedAgentEvent.create("error", error_data))
    await bus.publish_terminal(
        NormalizedAgentEvent.create("finish", {"finishReason": "error"})
    )


async def _publish_cancelled_terminal(bus: IEventBus) -> None:
    """Close a cancelled turn when cancellation lands outside Service's runner wait."""

    if bus.is_done:
        return
    await bus.publish_terminal(
        NormalizedAgentEvent.create(
            "finish",
            {"finishReason": "stop", "cancelled": True},
        )
    )


async def _publish_terminal_resilient(
    publisher: Any,
    *,
    task_name: str,
) -> None:
    """Finish one atomic terminal write despite repeated outer cancellation.

    The producer task may receive a second ``cancel()`` while it is already in
    its cancellation/error handler.  Publishing in a separately owned task
    and repeatedly shielding it prevents that second signal from reopening the
    stream without a sentinel.  The EventBus itself enforces first-terminal
    wins, so a racing service terminal remains single-valued.
    """

    terminal_task = asyncio.create_task(publisher, name=task_name)
    while not terminal_task.done():
        try:
            await asyncio.shield(terminal_task)
        except asyncio.CancelledError:
            # Preserve the caller's explicit ``raise`` after the terminal task
            # settles, but consume repeated cancellation at this await seam.
            continue
    await terminal_task


def _stop_wait_seconds() -> float:
    """Return the bounded wait for frontend stop requests."""

    try:
        raw = os.getenv("INK_AGENT_STOP_WAIT_S", "3") or "3"
        return max(0.0, float(raw))
    except (TypeError, ValueError):
        return 3.0


_STOP_WAIT_SECONDS: float = _stop_wait_seconds()


@dataclass(frozen=True, slots=True)
class _ChatTurnCompletion:
    saw_message_final: bool
    saw_finish: bool
    finish_reason: str | None
    cancelled: bool


class _ChatTurnCompletionTracker:
    def __init__(self) -> None:
        self.saw_message_final = False
        self.saw_finish = False
        self.finish_reason: str | None = None
        self.cancelled = False

    def observe(self, event: NormalizedAgentEvent) -> None:
        if event.is_keepalive or self.saw_finish:
            return
        if event.type == "message-final":
            self.saw_message_final = True
            return
        if event.type != "finish":
            return
        self.saw_finish = True
        self.finish_reason = str(event.data.get("finishReason") or "") or None
        self.cancelled = event.data.get("cancelled") is True

    def result(self) -> _ChatTurnCompletion:
        return _ChatTurnCompletion(
            saw_message_final=self.saw_message_final,
            saw_finish=self.saw_finish,
            finish_reason=self.finish_reason,
            cancelled=self.cancelled,
        )


class _ChatTurnStream(AsyncIterator[str]):
    """One Chat SSE iterator plus turn and optional owning task completion."""

    def __init__(
        self,
        source: AsyncGenerator[str, None],
        completion: asyncio.Future[_ChatTurnCompletion],
        owner_completion: asyncio.Future[None] | None,
    ) -> None:
        self._source = source
        self.completion = completion
        self.owner_completion = owner_completion

    def __aiter__(self) -> _ChatTurnStream:
        return self

    async def __anext__(self) -> str:
        return await anext(self._source)

    async def aclose(self) -> None:
        await self._source.aclose()


def build_session_id(request: ClaudeAgentRunRequest) -> str:
    """Return a stable session_id for *request*."""
    sid = request.thread_id
    _validate_session_id(sid)
    return sid


@dataclass(frozen=True)
class _QueuedThreadInput:
    message_id: str
    parts: list[dict[str, Any]]
    metadata: dict[str, Any] | None
    tool_choice: str
    queue_sequence: int
    tools: tuple[str, ...] = ()
    mcp_server_names: tuple[str, ...] = ()


@dataclass(frozen=True)
class ObservedThreadTask:
    """Private display identity for the most recently active local thread."""

    thread_id: str
    phase: str


class ClaudeAgentThreadFactory:
    """Entry point for all Claude Agent streaming requests."""

    def __init__(
        self,
        *,
        dream_observer: DreamObserver | None = None,
        admission_controller: ClaudeAgentAdmissionController | None = None,
        claude_code_runtime_env_provider: (
            Callable[[], Mapping[str, str]] | None
        ) = None,
        runner_factory: Callable[[], ClaudeAgentRunner] | None = None,
    ) -> None:
        self._runner_factory = runner_factory
        self._pool = AgentRunStatePool()
        self._presence_observers: dict[object, tuple[str, Callable[[ObservedThreadTask | None], None]]] = {}
        self._observers = SessionObserverRegistry()
        self._service = ClaudeAgentService(
            on_confirmation_change=self._notify_thread_presence,
            claude_code_runtime_env_provider=claude_code_runtime_env_provider,
        )
        self._sweeper = AgentRunStateSweeper(
            self._pool,
            on_evicted=self._on_sessions_evicted,
        )
        self._observers.register(LoggingObserver())
        self._dream_observer = dream_observer or DreamObserver()
        self._observers.register(self._dream_observer)
        self._admission = admission_controller or ClaudeAgentAdmissionController()
        self._closing_turn_tasks: set[asyncio.Task[Any]] = set()
        self._phase4_tasks: set[asyncio.Task[Any]] = set()
        self._closing = False
        self._closed = False
        self._close_task: asyncio.Task[None] | None = None
        self._input_queues: dict[str, deque[_QueuedThreadInput]] = {}
        self._input_locks: dict[str, asyncio.Lock] = {}
        self._input_accepting: set[str] = set()
        self._input_templates: dict[str, ClaudeAgentRunRequest] = {}
        self._input_generations: dict[str, int] = {}
        self._input_events: dict[str, asyncio.Event] = {}

    def start(self) -> None:
        self._require_accepting_runs()
        self._sweeper.start()
        logger.info(
            "ClaudeAgentThreadFactory started; admission=%s",
            self._admission.stats(),
        )

    async def aclose(self) -> None:
        """Drain the factory once and reject new work before the first await."""

        if self._closed:
            return
        close_task = self._close_task
        if close_task is None:
            # This assignment intentionally precedes task creation/any await.
            # A turn queued behind a per-thread lock will observe the gate when
            # it eventually acquires that lock and cannot resurrect the pool.
            self._closing = True
            close_task = asyncio.create_task(
                self._aclose_impl(),
                name="claude-agent-factory-close",
            )
            self._close_task = close_task
        await asyncio.shield(close_task)

    async def _aclose_impl(self) -> None:
        await self._sweeper.stop()
        running_tasks = [
            state.bg_task
            for session_id in self._pool.list_session_ids()
            if (state := self._pool.get(session_id)) is not None
            and state.bg_task is not None
            and not state.bg_task.done()
        ]
        running_tasks.extend(
            task for task in self._closing_turn_tasks if not task.done()
        )
        # The same turn can still be present in the pool and close tracker.
        running_tasks = list(dict.fromkeys(running_tasks))
        destroyed = self._pool.destroy_all()
        self._notify_thread_presence()
        if running_tasks:
            for task in running_tasks:
                task.cancel()
            await asyncio.gather(*running_tasks, return_exceptions=True)
        while self._phase4_tasks:
            phase4 = list(self._phase4_tasks)
            await asyncio.gather(*phase4, return_exceptions=True)
            for task in phase4:
                self._owned_task_done(self._phase4_tasks, task)
        await self._observers.aclose()
        if destroyed:
            for sid in destroyed:
                await self._fire_session_ended(
                    sid, reason="factory_aclose", turn_count=None
                )
        self._closed = True
        logger.info("ClaudeAgentThreadFactory closed; destroyed %d session(s)", len(destroyed))

    def _require_accepting_runs(self) -> None:
        if self._closing or self._closed:
            raise RuntimeError("ClaudeAgentThreadFactory is closing")

    # ------------------------------------------------------------------
    # Primary API: streaming turn / reconnect
    # ------------------------------------------------------------------

    def run_streaming(
        self,
        request: ClaudeAgentRunRequest,
    ) -> _ChatTurnStream:
        """Return the sole public Agent turn stream and its completion handle."""

        completion: asyncio.Future[_ChatTurnCompletion] = (
            asyncio.get_running_loop().create_future()
        )
        owner_completion: asyncio.Future[None] | None = (
            None if request.reconnect else asyncio.get_running_loop().create_future()
        )
        return _ChatTurnStream(
            self._run_streaming_frames(request, completion, owner_completion),
            completion,
            owner_completion,
        )

    async def _run_streaming_frames(
        self,
        request: ClaudeAgentRunRequest,
        completion: asyncio.Future[_ChatTurnCompletion],
        owner_completion: asyncio.Future[None] | None,
    ) -> AsyncGenerator[str, None]:
        """Private implementation for the canonical Chat turn stream."""

        try:
            self._require_accepting_runs()
        except BaseException:
            if owner_completion is not None and not owner_completion.done():
                owner_completion.set_result(None)
            raise
        tracker = _ChatTurnCompletionTracker()
        try:
            session_id = build_session_id(request)
        except BaseException:
            if owner_completion is not None and not owner_completion.done():
                owner_completion.set_result(None)
            raise
        if request.reconnect:
            adapter = ChatStreamAdapter()
            try:
                async for event in self._subscribe_events(session_id):
                    tracker.observe(event)
                    yield adapter.encode(event)
            finally:
                if not completion.done():
                    completion.set_result(tracker.result())
            return

        adapter = ChatStreamAdapter()
        lock = self._pool.get_lock(session_id)
        if request.chat_client_id and lock.locked():
            # Two HTTP requests can both pass the initial queue read. Reject the
            # competing ordinary submission before it can wait for a later turn.
            try:
                events = (
                    NormalizedAgentEvent.create("error", {
                        "errorText": "Conversation is busy",
                        "errorCode": "CHAT_CONTINUATION_BUSY",
                        "retryable": True,
                    }),
                    NormalizedAgentEvent.create("finish", {"finishReason": "error"}),
                )
                for event in events:
                    tracker.observe(event)
                    yield adapter.encode(event)
            finally:
                try:
                    for owner in (request.admin_turn_persistence, request.admin_gateway_runtime, request.admin_editor_runtime):
                        if owner is not None:
                            try:
                                await asyncio.to_thread(owner.close)
                            except Exception:
                                logger.exception("Unable to close competing turn grant: thread_id=%s", session_id)
                finally:
                    if not completion.done():
                        completion.set_result(tracker.result())
                    if owner_completion is not None and not owner_completion.done():
                        owner_completion.set_result(None)
            return
        try:
            await lock.acquire()
        except BaseException:
            if owner_completion is not None and not owner_completion.done():
                owner_completion.set_result(None)
            raise
        release_lock_on_exit = True
        state: AgentRunState | None = None
        try:
            # ``aclose`` can start while this request is queued behind another
            # turn. Recheck after acquisition before creating/reviving state.
            self._require_accepting_runs()
            state = self._pool.get_or_create(session_id)
            if state.lifecycle == AgentRunLifecycle.RUNNING:
                raise RuntimeError(
                    f"Session {session_id!r} is already running; use reconnect instead"
                )


            if request.native_submission is not None and not request.native_submission.can_start:
                for owner in (request.admin_turn_persistence, request.admin_gateway_runtime, request.admin_editor_runtime):
                    if owner is not None:
                        await asyncio.to_thread(owner.close)
                return

            if request.task_result_turn_id is not None:
                metadata = request.message_metadata
                if (
                    not request.user_message_pre_persisted
                    or not isinstance(metadata, dict)
                    or metadata.get("kind") != "task-session-result"
                    or metadata.get("sourceTurnId") != request.task_result_turn_id
                    or not isinstance(metadata.get("taskResultNotificationId"), str)
                    or not isinstance(metadata.get("claimId"), str)
                ):
                    raise ValueError("Invalid claimed task-result turn")
            if request.scheduled_turn_id is not None:
                metadata = request.message_metadata
                if (
                    request.task_result_turn_id is not None
                    or not request.user_message_pre_persisted
                    or not isinstance(metadata, dict)
                    or metadata.get("kind") != "scheduled-chat"
                    or not isinstance(metadata.get("triggerId"), str)
                    or not isinstance(metadata.get("claimId"), str)
                ):
                    raise ValueError("Invalid scheduled turn binding")
            state.current_turn_id = request.scheduled_turn_id or request.task_result_turn_id or str(uuid4())
            state.current_dream_context = None
            state.current_message_metadata = (
                dict(request.message_metadata)
                if isinstance(request.message_metadata, dict)
                else None
            )
            state.current_message_id = request.message_id
            state.current_user_id = str(request.user_id)
            bus = create_event_bus(session_id, state.current_turn_id)
            state.event_bus = bus

            # No await is permitted between RUNNING and bg_task ownership:
            # every externally observable running turn is therefore stoppable.
            state.mark_running()
            bg_task = asyncio.create_task(
                self._run_turn_task(request, state, bus, lock),
                name=f"claude-agent-session-{session_id}",
            )
            if owner_completion is not None:
                bg_task.add_done_callback(
                    lambda _task: owner_completion.set_result(None)
                    if not owner_completion.done() else None
                )
            state.bg_task = bg_task
            self._notify_thread_presence()
            # _run_turn_task releases the lock when the turn ends (or on early
            # disconnect the task keeps running and still owns lock release).
            release_lock_on_exit = False
            if request.native_submission is not None:
                accepted_turn = state.current_turn_id

                async def stop_native_turn():
                    return await self.stop_thread(session_id, expected=(accepted_turn, bg_task))

                request.native_submission.accept(accepted_turn, bg_task, stop_native_turn)

            token = await bus.subscribe()
            try:
                async for event in bus.read(token):
                    tracker.observe(event)
                    yield adapter.encode(event)
            finally:
                await bus.unsubscribe(token)
        finally:
            if release_lock_on_exit:
                if state is not None and state.bg_task is None:
                    state.current_dream_context = None
                    state.current_message_metadata = None
                    state.current_message_id = None
                    state.current_user_id = None
                    state.event_bus = None
                    if state.lifecycle == AgentRunLifecycle.RUNNING:
                        state.mark_idle()
                    self._notify_thread_presence()
                lock.release()
                if owner_completion is not None and not owner_completion.done():
                    owner_completion.set_result(None)
            if not completion.done():
                completion.set_result(tracker.result())

    def _input_lock(self, thread_id: str) -> asyncio.Lock:
        lock = self._input_locks.get(thread_id)
        if lock is None:
            lock = asyncio.Lock()
            self._input_locks[thread_id] = lock
        return lock

    async def enqueue_input(
        self, *, thread_id: str, user_id: str, message_id: str,
        parts: list[dict[str, Any]], title_candidate: str, tool_choice: str,
        chat: AdminChatData, access_token: str,
        chat_client_id: str | None = None,
        tools: tuple[str, ...] = (),
        mcp_server_names: tuple[str, ...] = (),
    ) -> chat_dto.QueueEntryDTO:
        """Atomically persist a message before notifying its local owner."""

        _validate_session_id(thread_id)
        async with self._input_lock(thread_id):
            template = self._input_templates.get(thread_id)
            if template is not None and template.chat_client_id != chat_client_id:
                raise AdminDataError("CHAT_CONTINUATION_BUSY", 409)
            existing = await asyncio.to_thread(
                chat.list_inputs, chat_dto.ThreadIdInputDTO(thread_id=thread_id),
                str(uuid4()), access_token=access_token,
            )
            for item in existing.entries:
                if item.message_id == message_id:
                    if item.text != title_candidate:
                        raise RuntimeError("CHAT_MESSAGE_IDENTITY_CONFLICT")
                    return item
            template = self._input_templates.get(thread_id)
            state = self._pool.get(thread_id)
            if (thread_id not in self._input_accepting or template is None
                or state is None or state.lifecycle != AgentRunLifecycle.RUNNING
                or template.user_id != user_id):
                raise RuntimeError("CHAT_INPUT_OWNER_UNAVAILABLE")
            metadata = template.message_metadata
            input_dto = chat_dto.QueueEnqueueInputDTO(
                thread_id=thread_id, message_id=message_id,
                parts_json=json.dumps(parts, ensure_ascii=False, separators=(",", ":"), allow_nan=False),
                metadata_json=(json.dumps(metadata, ensure_ascii=False, separators=(",", ":"), allow_nan=False)
                               if metadata is not None else None),
                title_candidate=title_candidate,
            )
            result = await asyncio.to_thread(
                chat.enqueue_input, input_dto, str(uuid4()), access_token=access_token,
            )
            entry = result.entry
            if entry.status == "queued":
                queue = self._input_queues.setdefault(thread_id, deque())
                if not any(item.message_id == message_id for item in queue):
                    queue.append(_QueuedThreadInput(
                        message_id=message_id, parts=parts,
                        metadata=metadata, tool_choice=tool_choice, tools=tools,
                        mcp_server_names=mcp_server_names,
                        queue_sequence=int(entry.queue_sequence),
                    ))
                    self._input_generations[thread_id] = (
                        self._input_generations.get(thread_id, 0) + 1
                    )
                    self._input_events.setdefault(thread_id, asyncio.Event()).set()
            return entry

    def input_generation(self, thread_id: str) -> int:
        """Return the process-local count of newly accepted inputs for one owner."""

        _validate_session_id(thread_id)
        return self._input_generations.get(thread_id, 0)

    async def wait_for_input_after(
        self,
        thread_id: str,
        generation: int,
        *,
        timeout_seconds: float,
    ) -> bool:
        """Wait until a new input is accepted after ``generation``.

        The generation check before and after clearing the event closes the
        enqueue-between-snapshot-and-wait race. This signal never claims that an
        input was consumed; the durable queue state remains authoritative.
        """

        _validate_session_id(thread_id)
        if self._input_generations.get(thread_id, 0) > generation:
            return True
        event = self._input_events.setdefault(thread_id, asyncio.Event())
        event.clear()
        if self._input_generations.get(thread_id, 0) > generation:
            return True
        if timeout_seconds <= 0:
            return False
        try:
            await asyncio.wait_for(event.wait(), timeout=timeout_seconds)
        except asyncio.TimeoutError:
            return False
        return self._input_generations.get(thread_id, 0) > generation

    async def _claim_next_input(
        self, request: ClaudeAgentRunRequest, state: AgentRunState,
    ) -> tuple[_QueuedThreadInput, chat_dto.QueueEntryDTO] | None:
        thread_id = request.thread_id
        async with self._input_lock(thread_id):
            queued = self._input_queues.get(thread_id)
            if not queued:
                self._input_accepting.discard(thread_id)
                return None
            persistence = request.admin_turn_persistence
            if persistence is None:
                self._input_accepting.discard(thread_id)
                raise RuntimeError("CHAT_INPUT_PERSISTENCE_UNAVAILABLE")
            entries = await asyncio.to_thread(
                persistence.list_queued_inputs,
                actor_id=request.user_id, thread_id=thread_id,
            )
            by_id = {entry.message_id: entry for entry in entries}
            candidates = [
                (item, by_id[item.message_id])
                for item in queued
                if item.message_id in by_id
                and by_id[item.message_id].status in ("queued", "selected")
            ]
            if not candidates:
                self._input_accepting.discard(thread_id)
                return None
            selected = [pair for pair in candidates if pair[1].status == "selected"]
            item, entry = min(selected or candidates, key=lambda pair: pair[0].queue_sequence)
            turn_id = str(uuid4())
            # Reserve only the local attempt identity. Service's atomic
            # continuation claim owns the durable transition after prepare.
            claim = entry.model_copy(update={"dispatch_turn_id": turn_id})
            queued.remove(item)
            return item, claim

    async def select_input(
        self, *, thread_id: str, user_id: str, message_id: str,
        expected_revision: int,
    ) -> tuple[chat_dto.QueueEntryDTO, bool]:
        """Select one queued input and request an SDK interrupt from its owner."""

        _validate_session_id(thread_id)
        async with self._input_lock(thread_id):
            state = self._pool.get(thread_id)
            template = self._input_templates.get(thread_id)
            queued = self._input_queues.get(thread_id)
            if (
                thread_id not in self._input_accepting or state is None
                or state.lifecycle != AgentRunLifecycle.RUNNING
                or template is None or template.user_id != user_id
                or queued is None
                or not any(item.message_id == message_id for item in queued)
            ):
                raise RuntimeError("CHAT_INPUT_OWNER_UNAVAILABLE")
            persistence = template.admin_turn_persistence
            if persistence is None:
                raise RuntimeError("CHAT_INPUT_PERSISTENCE_UNAVAILABLE")
            entry = await asyncio.to_thread(
                persistence.transition_queued_input,
                actor_id=user_id, thread_id=thread_id,
                message_id=message_id, expected_revision=expected_revision,
                action="select", dispatch_turn_id=None,
            )
            try:
                if state.runner is None:
                    raise RuntimeError("CHAT_INPUT_SDK_OWNER_UNAVAILABLE")
                await state.runner.interrupt()
                state.guide_interrupt_turn_id = state.current_turn_id
            except Exception:
                logger.exception("Selected input interrupt not confirmed: thread_id=%s", thread_id)
                try:
                    entry = await asyncio.to_thread(
                        persistence.transition_queued_input,
                        actor_id=user_id, thread_id=thread_id,
                        message_id=message_id, expected_revision=entry.revision,
                        action="fail", dispatch_turn_id=None,
                    )
                    queued = self._input_queues.get(thread_id)
                    if queued is not None:
                        queued = deque(item for item in queued if item.message_id != message_id)
                        self._input_queues[thread_id] = queued
                except Exception:
                    # The outcome is uncertain; do not dispatch any more local inputs.
                    self._input_accepting.discard(thread_id)
                    logger.exception("Selected input failure state could not be persisted: thread_id=%s", thread_id)
                return entry, False
            return entry, True

    async def subscribe_stream(self, session_id: str, *, expected_turn_id: str | None = None) -> AsyncGenerator[str, None]:
        """Subscribe to an in-flight turn using the public Chat SSE adapter."""

        adapter = ChatStreamAdapter()
        async for event in self._subscribe_events(session_id, expected_turn_id=expected_turn_id):
            yield adapter.encode(event)

    async def _subscribe_events(
        self,
        session_id: str,
        *,
        expected_turn_id: str | None = None,
    ) -> AsyncGenerator[NormalizedAgentEvent, None]:
        """Subscribe to protocol-neutral replay and live events."""

        self._require_accepting_runs()
        _validate_session_id(session_id)
        state = self._pool.get(session_id)
        if state is None or state.lifecycle != AgentRunLifecycle.RUNNING:
            if expected_turn_id is not None:
                return
            raise RuntimeError(f"No running session for {session_id!r}")
        if expected_turn_id is not None and state.current_turn_id != expected_turn_id:
            return
        bus = state.event_bus
        if bus is None:
            raise RuntimeError(f"Session {session_id!r} has no active EventBus")

        token = await bus.subscribe()
        try:
            # A Redis/in-memory subscription may itself yield control while
            # shutdown starts.  Do not open a reconnect reader after the gate.
            self._require_accepting_runs()
            async for event in bus.read(token):
                yield event
        finally:
            await bus.unsubscribe(token)

    async def _run_turn_task(
        self,
        request: ClaudeAgentRunRequest,
        state: AgentRunState,
        bus: IEventBus,
        lock: asyncio.Lock,
    ) -> None:
        """Own context assembly plus execution so every RUNNING turn is cancellable."""
        session_id = state.session_id
        turn_id = state.current_turn_id
        expiry_timer: asyncio.TimerHandle | None = None
        turn_task = asyncio.current_task()
        lease_remaining = getattr(type(request.admin_turn_persistence), "execution_lease_remaining", None)

        def check_execution_lease() -> None:
            nonlocal expiry_timer
            try:
                remaining = lease_remaining(
                    request.admin_turn_persistence, actor_id=request.user_id, thread_id=session_id,
                )
            except AdminDataError:
                remaining = 0
            if remaining > 0:
                expiry_timer = asyncio.get_running_loop().call_later(remaining, check_execution_lease)
            elif turn_task is not None:
                turn_task.cancel()

        session_started = False
        admission_lease: AgentAdmissionLease | None = None
        current_request = request
        active_queue_claim: chat_dto.QueueEntryDTO | None = None
        execution = None
        try:
            admission_lease = self._admission.try_acquire(session_id)
            if request.admin_turn_persistence is not None:
                request.admin_turn_persistence.start()
                if callable(lease_remaining):
                    check_execution_lease()
            if request.admin_gateway_runtime is not None:
                request.admin_gateway_runtime.start()
            if request.admin_editor_runtime is not None and (
                request.editor_state is not None or state.editor_state is not None
            ):
                request.admin_editor_runtime.start()
            async with self._input_lock(session_id):
                self._input_templates[session_id] = request
                self._input_accepting.add(session_id)
            await self._observers.emit_before_context_assembly(
                session_id,
                {"resume": current_request.resume},
            )
            if state.runner is None:
                await self._observers.emit_before_runner_created(session_id)
                runner = self._runner_factory() if self._runner_factory is not None else ClaudeAgentRunner()
                state.with_runner(runner)
                await self._observers.emit_after_runner_created(session_id, runner)
            else:
                runner = state.runner
            first_execution = True
            while True:
                execution = None
                state.current_message_metadata = (
                    dict(current_request.message_metadata)
                    if isinstance(current_request.message_metadata, dict)
                    else None
                )
                state.current_message_id = current_request.message_id
                state.current_user_id = str(current_request.user_id)
                if not first_execution:
                    self._notify_thread_presence()
                execution = await self._service.assemble_context(
                    current_request,
                    state=state,
                    bus=bus,
                    runner=runner,
                )
                state.current_dream_context = execution.dream_context
                if first_execution:
                    # Observers classify the externally visible workflow once;
                    # repair is a second logical message within that same
                    # EventBus lifecycle, not a second admission/session.
                    await self._observers.emit_after_context_assembly(
                        session_id,
                        {
                            "system_prompt_len": len(state.system_prompt),
                            "turn_id": turn_id,
                            "actor_id": str(current_request.user_id),
                            "event_bus": bus,
                            "dream_context": execution.dream_context,
                        },
                    )
                    await self._observers.emit_before_session_started(
                        session_id,
                        {"resume": current_request.resume},
                    )
                    session_started = True
                    first_execution = False
                try:
                    continuation: ClaudeAgentTurnContinuation | None = (
                        await self._service.execute_session(execution)
                    )
                finally:
                    if getattr(execution, "continuation_managed", False):
                        active_queue_claim = None
                if active_queue_claim is not None and active_queue_claim.status == "dispatching":
                    if execution.user_response_committed:
                        queue_action = "consume"
                    elif execution.queue_result_failed:
                        queue_action = "fail"
                    else:
                        queue_action = "mark_unknown"
                    await asyncio.to_thread(
                        request.admin_turn_persistence.transition_queued_input,
                        actor_id=request.user_id,
                        thread_id=session_id,
                        message_id=active_queue_claim.message_id,
                        expected_revision=active_queue_claim.revision,
                        action=queue_action,
                        dispatch_turn_id=active_queue_claim.dispatch_turn_id,
                    )
                    active_queue_claim = None
                if current_request.native_submission is not None:
                    current_request.native_submission.finish()
                if continuation is None:
                    if (
                        not execution.sdk_terminal_received
                        and getattr(execution, "committed_response_recovered", False) is not True
                    ):
                        # A missing SDK terminal leaves consumption uncertain.  Keep
                        # the durable queue intact for explicit reconciliation.
                        self._input_accepting.discard(session_id)
                        break
                    next_input = await self._claim_next_input(request, state)
                    if next_input is None:
                        break
                    item, active_queue_claim = next_input
                    state.mark_turn_continued()
                    state.current_turn_id = active_queue_claim.dispatch_turn_id
                    bus = create_event_bus(session_id, state.current_turn_id)
                    state.event_bus = bus
                    current_request = replace(
                        request,
                        resume=True,
                        message_id=item.message_id,
                        message_parts=item.parts,
                        message_metadata=item.metadata,
                        tool_choice=item.tool_choice,
                        tools=item.tools,
                        mcp_server_names=item.mcp_server_names,
                        user_message_pre_persisted=True,
                        queued_input_claim=active_queue_claim,
                        native_submission=None,
                        attachments=None,
                    )
                    continue
                state.mark_turn_continued()
                # The EventBus remains the externally observed workflow stream,
                # while tool confirmations and diagnostics receive a fresh
                # logical Turn identity for the persisted repair message.
                state.current_turn_id = str(uuid4())
                current_request = continuation.request
        except asyncio.CancelledError:
            logger.info("Turn cancelled for session_id=%s", session_id)
            try:
                await self._service.mark_auto_repair_failed(current_request)
            except Exception:
                logger.exception(
                    "Dream auto-repair cancellation status could not be persisted "
                    "session_id=%s message_id=%s",
                    session_id,
                    current_request.message_id,
                )
            if bus is not None and not bus.is_done:
                try:
                    await _publish_terminal_resilient(
                        _publish_cancelled_terminal(bus),
                        task_name=f"claude-agent-cancel-terminal-{session_id}",
                    )
                except Exception:
                    logger.exception(
                        "Failed to publish cancellation terminal for session_id=%s",
                        session_id,
                    )
            raise
        except Exception as exc:
            logger.exception("Turn setup/execution failed for session_id=%s", session_id)
            try:
                await self._service.mark_auto_repair_failed(current_request)
            except Exception:
                logger.exception(
                    "Dream auto-repair setup failure status could not be persisted "
                    "session_id=%s message_id=%s",
                    session_id,
                    current_request.message_id,
                )
            if not bus.is_done:
                try:
                    raw_public_message = getattr(exc, "public_message", None)
                    public_message = (
                        raw_public_message
                        if isinstance(raw_public_message, str)
                        and raw_public_message.strip()
                        else None
                    )
                    error_text = public_message or _format_exception_for_sse(exc)
                    raw_error_code = getattr(exc, "code", None)
                    error_code = (
                        raw_error_code
                        if isinstance(raw_error_code, str) and raw_error_code
                        else None
                    )
                    if error_code and public_message is None:
                        error_text = f"[{error_code}] {error_text}"
                    retryable = getattr(exc, "retryable", None)
                    if not isinstance(retryable, bool):
                        retryable = None
                    retry_after_seconds = getattr(
                        exc, "retry_after_seconds", None
                    )
                    if not isinstance(retry_after_seconds, int):
                        retry_after_seconds = None
                    await _publish_terminal_resilient(
                        _publish_failure_terminal(
                            bus,
                            error_text,
                            error_code=error_code,
                            retryable=retryable,
                            retry_after_seconds=retry_after_seconds,
                        ),
                        task_name=f"claude-agent-failure-terminal-{session_id}",
                    )
                except Exception:
                    # A broken external EventBus must not prevent lifecycle and
                    # per-session lock cleanup below.
                    logger.exception(
                        "Failed to publish fallback terminal for session_id=%s",
                        session_id,
                    )
        finally:
            if expiry_timer is not None:
                expiry_timer.cancel()
            if active_queue_claim is not None and active_queue_claim.status == "dispatching" and request.admin_turn_persistence is not None:
                try:
                    # Service owns every possible SDK invocation after its
                    # continuation handoff. A legacy queue claim left here
                    # failed during assembly/preparation, before that handoff.
                    action = ("fail" if execution is None or (
                        not getattr(execution, "continuation_managed", False)
                        and not getattr(execution, "continuation_armed", False)
                    ) else "mark_unknown")
                    await asyncio.to_thread(
                        request.admin_turn_persistence.transition_queued_input,
                        actor_id=request.user_id, thread_id=session_id,
                        message_id=active_queue_claim.message_id,
                        expected_revision=active_queue_claim.revision,
                        action=action,
                        dispatch_turn_id=active_queue_claim.dispatch_turn_id,
                    )
                except Exception:
                    logger.exception("Unable to reconcile dispatched queue input: thread_id=%s message_id=%s", session_id, active_queue_claim.message_id)
            async with self._input_lock(session_id):
                self._input_accepting.discard(session_id)
                self._input_templates.pop(session_id, None)
                self._input_queues.pop(session_id, None)
                self._input_locks.pop(session_id, None)
                self._input_generations.pop(session_id, None)
                self._input_events.pop(session_id, None)
            if request.admin_turn_persistence is not None:
                # Cleanup belongs to Phase 4 and survives SSE disconnect or
                # repeated cancellation. Register before dropping bg ownership
                # so shutdown drains its own renewal thread/client as well.
                cleanup_task = asyncio.create_task(asyncio.to_thread(request.admin_turn_persistence.close),
                    name=f"claude-agent-persistence-close-{session_id}")
                self._track_owned_task(self._phase4_tasks, cleanup_task)
            if request.admin_gateway_runtime is not None:
                gateway_cleanup_task = asyncio.create_task(
                    asyncio.to_thread(request.admin_gateway_runtime.close),
                    name=f"claude-agent-gateway-runtime-close-{session_id}",
                )
                self._track_owned_task(self._phase4_tasks, gateway_cleanup_task)
            if request.admin_editor_runtime is not None:
                editor_cleanup_task = asyncio.create_task(
                    asyncio.to_thread(request.admin_editor_runtime.close),
                    name=f"claude-agent-editor-runtime-close-{session_id}",
                )
                self._track_owned_task(self._phase4_tasks, editor_cleanup_task)
            if admission_lease is not None:
                admission_lease.release()
            state.turn_context = None
            state.current_dream_context = None
            state.current_message_metadata = None
            state.current_message_id = None
            state.current_user_id = None
            state.event_bus = None
            state.bg_task = None
            if state.lifecycle == AgentRunLifecycle.RUNNING:
                state.mark_idle()
            self._notify_thread_presence()
            try:
                if session_started:
                    await self._observers.emit_after_session_started(session_id)
            finally:
                try:
                    lock.release()
                except RuntimeError:
                    logger.debug(
                        "Lock already released for session_id=%s", session_id
                    )

    # ------------------------------------------------------------------
    # Tool confirmation
    # ------------------------------------------------------------------

    async def confirm_tool(
        self,
        session_id: str,
        tool_call_id: str,
        approved: bool,
        reason: Optional[str] = None,
        answers: Optional[dict[str, Any]] = None,
        *,
        actor_id: str,
        authorization_context: dict[str, Any] | None = None,
    ) -> ToolConfirmationResolution | None:
        _validate_session_id(session_id)
        state = self._pool.get(session_id)
        if (
            state is None
            or state.lifecycle != AgentRunLifecycle.RUNNING
            or str(state.current_user_id or "") != str(actor_id)
        ):
            logger.warning(
                "confirm_tool: session %s is not an actor-owned running turn",
                session_id,
            )
            return None
        turn_id = state.current_turn_id
        if not turn_id:
            return None
        if authorization_context is not None:
            template = self._input_templates.get(session_id)
            persistence = template.admin_turn_persistence if template is not None else None
            refresh = getattr(persistence, "refresh_thread_tool_authorization", None)
            if callable(refresh):
                refresh(authorization_context)
        return await self._service.confirm_tool(
            state,
            tool_call_id,
            approved,
            reason,
            answers,
            thread_id=session_id,
            turn_id=turn_id,
        )

    # ------------------------------------------------------------------
    # Session management
    # ------------------------------------------------------------------

    def close_thread(self, session_id: str) -> None:
        state = self._pool.get(session_id)
        turn_count = state.turn_count if state else None
        if state is not None:
            bg_task = state.bg_task
            if bg_task is not None and not bg_task.done():
                bg_task.cancel()
                self._track_owned_task(self._closing_turn_tasks, bg_task)
        self._pool.destroy(session_id)
        self._notify_thread_presence()
        phase4_task = asyncio.create_task(
            self._fire_session_ended(
                session_id,
                reason="explicit_close",
                turn_count=turn_count,
            ),
            name=f"claude-agent-phase4-{session_id}",
        )
        self._track_owned_task(self._phase4_tasks, phase4_task)

    async def stop_thread(
        self, session_id: str, *, expected: tuple[str, asyncio.Task] | None = None,
    ) -> dict[str, Any]:
        """Cancel the currently running turn without destroying the thread.

        This is intentionally narrower than ``close_thread``: it stops the
        in-flight ``bg_task`` while preserving the chat thread and reusable
        flyweight session for future turns.
        """

        _validate_session_id(session_id)
        state = self._pool.get(session_id)
        if state is None:
            return {
                "stop_requested": False,
                "running": False,
                "lifecycle": "not_found",
            }

        bg_task = state.bg_task
        if expected is not None and (state.current_turn_id != expected[0] or bg_task is not expected[1]):
            return {"stop_requested": False, "running": False, "lifecycle": "changed"}
        if (
            state.lifecycle != AgentRunLifecycle.RUNNING
            or bg_task is None
            or bg_task.done()
        ):
            snapshot = state.snapshot()
            return {
                "stop_requested": False,
                "running": False,
                "lifecycle": snapshot.get("lifecycle", "idle"),
            }

        if not bg_task.cancelling():
            bg_task.cancel()
            self._notify_thread_presence()
        if _STOP_WAIT_SECONDS > 0:
            try:
                await asyncio.wait_for(asyncio.shield(bg_task), timeout=_STOP_WAIT_SECONDS)
            except asyncio.CancelledError:
                pass
            except asyncio.TimeoutError:
                logger.warning(
                    "stop_thread timed out waiting for cancellation: session_id=%s",
                    session_id,
                )
            except Exception:
                logger.exception(
                    "stop_thread observed task failure while stopping: session_id=%s",
                    session_id,
                )

        snapshot = self.session_snapshot(session_id)
        lifecycle = snapshot.get("lifecycle", "not_found") if snapshot else "not_found"
        return {
            "stop_requested": True,
            "running": lifecycle == AgentRunLifecycle.RUNNING.value,
            "lifecycle": lifecycle,
        }

    def session_snapshot(self, session_id: str) -> Optional[dict[str, Any]]:
        return self._pool.snapshot_session(session_id)

    def active_turn_identity(self, session_id: str, actor_id: str) -> dict[str, str]:
        state = self._pool.get(session_id)
        if (state is None or state.lifecycle != AgentRunLifecycle.RUNNING
                or state.current_user_id != actor_id or not state.current_turn_id
                or not state.current_message_id):
            return {}
        return {"active_turn_id": state.current_turn_id, "active_message_id": state.current_message_id}

    def accepting_input(self, thread_id: str) -> bool:
        return thread_id in self._input_accepting

    def owns_client_input(self, thread_id: str, client_id: str | None) -> bool:
        template = self._input_templates.get(thread_id)
        return self.accepting_input(thread_id) and template is not None and template.chat_client_id == client_id

    def tool_confirmation_snapshot(self, session_id: str) -> dict[str, Any]:
        """Return the Generic Chat runtime's pending confirmation identities.

        A non-running thread has no runtime-owned confirmations, so its empty
        observation is authoritative. A running turn is authoritative only
        when its confirmation store can be read successfully; missing or
        failing runtime state must remain unknown so a browser never treats a
        transport failure as proof that a historical confirmation was settled.
        """

        _validate_session_id(session_id)
        state = self._pool.get(session_id)
        if state is None or state.lifecycle != AgentRunLifecycle.RUNNING:
            return {
                "pending_tool_call_ids": [],
                "tool_confirmation_observation": "known",
            }

        turn_context = getattr(state, "turn_context", None)
        store = getattr(turn_context, "confirmation_store", None)
        pending_ids = getattr(store, "pending_ids", None)
        if not callable(pending_ids):
            return {
                "pending_tool_call_ids": [],
                "tool_confirmation_observation": "unknown",
            }

        try:
            observed = pending_ids()
            unique_ids: list[str] = []
            seen: set[str] = set()
            overflow = False
            for item in observed:
                if (
                    not isinstance(item, str)
                    or not item
                    or len(item) > _MAX_TOOL_CALL_ID_LENGTH
                    or item in seen
                ):
                    continue
                if len(unique_ids) >= _MAX_TOOL_CONFIRMATION_SNAPSHOT_IDS:
                    overflow = True
                    break
                seen.add(item)
                unique_ids.append(item)
        except Exception:
            logger.exception(
                "Failed to read Chat runtime confirmations for session_id=%s",
                session_id,
            )
            return {
                "pending_tool_call_ids": [],
                "tool_confirmation_observation": "unknown",
            }

        if overflow:
            return {
                "pending_tool_call_ids": [],
                "tool_confirmation_observation": "unknown",
            }

        return {
            "pending_tool_call_ids": unique_ids,
            "tool_confirmation_observation": "known",
        }

    def list_session_snapshots(self) -> list[dict[str, Any]]:
        return self._pool.snapshot_all()

    def observe_thread_presence(self, actor_id: str, callback: Callable[[bool], None]) -> Callable[[], None]:
        """Observe this actor's complete local running set on the Factory event loop.

        Internal composition only. No public diagnostic DTO includes turn identity.
        Register and deliver the initial value without yielding between them.
        """
        return self.observe_thread_task(actor_id, lambda task: callback(task is not None))

    def observe_thread_task(self, actor_id: str, callback: Callable[[ObservedThreadTask | None], None]) -> Callable[[], None]:
        """Bind one local task display to its authenticated account."""
        key = object()
        self._presence_observers[key] = (actor_id, callback)
        self._notify_thread_presence(key)
        return lambda: self._presence_observers.pop(key, None)

    def _notify_thread_presence(self, only: object | None = None) -> None:
        if not self._presence_observers:
            return
        running = [
            state for session_id in self._pool.list_session_ids()
            if (state := self._pool.get(session_id)) is not None
            and state.lifecycle == AgentRunLifecycle.RUNNING
        ]
        for key, (actor_id, callback) in tuple(self._presence_observers.items()):
            if only is not None and key is not only:
                continue
            try:
                selected = min((state for state in running if state.current_user_id == actor_id),
                               key=lambda state: state.idle_seconds, default=None)
                if selected is None:
                    callback(None)
                    continue
                phase = "running"
                if selected.bg_task is not None and selected.bg_task.cancelling():
                    phase = "stopping"
                elif self.tool_confirmation_snapshot(selected.session_id)["pending_tool_call_ids"]:
                    phase = "waiting"
                callback(ObservedThreadTask(selected.session_id, phase))
            except Exception:
                # A display observer must never change admission, task or Stop outcomes.
                logger.warning("Local Thread presence observer failed")

    def sweep_stats(self) -> dict[str, Any]:
        stats = self._sweeper.sweep_stats()
        stats["admission"] = self._admission.stats()
        return stats

    def dream_lifecycle_diagnostics(self) -> dict[str, int]:
        """Return bounded process diagnostics, never workflow or Chat state."""

        return self._dream_observer.diagnostics()

    def dream_workflow_activity_projection(self) -> list[Any]:
        """Return the bounded, non-authoritative latest Dream activity hints."""

        return self._dream_observer.projection_snapshot()

    def register_observer(self, observer: Any) -> None:
        self._observers.register(observer)

    def unregister_observer(self, observer: Any) -> None:
        self._observers.unregister(observer)

    async def _fire_session_ended(
        self,
        session_id: str,
        *,
        reason: str,
        turn_count: Optional[int],
    ) -> None:
        await self._observers.emit_before_session_ended(session_id)
        result: dict[str, Any] = {
            "session_id": session_id,
            "reason": reason,
            "destroyed": True,
        }
        if turn_count is not None:
            result["turn_count"] = turn_count
        await self._observers.emit_after_session_ended(session_id, result)

    def _track_owned_task(
        self,
        registry: set[asyncio.Task[Any]],
        task: asyncio.Task[Any],
    ) -> None:
        registry.add(task)
        task.add_done_callback(
            lambda completed: self._owned_task_done(registry, completed)
        )

    @staticmethod
    def _owned_task_done(
        registry: set[asyncio.Task[Any]],
        task: asyncio.Task[Any],
    ) -> None:
        if task not in registry:
            return
        registry.discard(task)
        if task.cancelled():
            return
        try:
            failure = task.exception()
        except asyncio.CancelledError:
            return
        if failure is not None:
            logger.error(
                "Claude Agent owned cleanup task failed",
                exc_info=(type(failure), failure, failure.__traceback__),
            )

    async def _on_sessions_evicted(
        self, session_ids: list[str], reason: str
    ) -> None:
        for sid in session_ids:
            await self._fire_session_ended(
                sid,
                reason=reason,
                turn_count=None,
            )
