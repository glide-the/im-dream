# [Input] Simulator-only recovery host and Admin DTOs sent by the original Chat routes and Factory.
# [Output] Queued input, related Thread, launch claim and per-Thread replies in the private QA receipts.
# [Pos] Optional --side-chat and --side-chat-single adapter. Both messages originate in the installed app's UI.
# [Sync] 2026-12-20: exercise the same controller with one slot for rejection and two for concurrent replies.
import json
import platform
from dataclasses import replace
from functools import partial
from threading import Lock
from uuid import uuid4

import ios_chat_recovery_fixture as recovery
from claude_agent.admission import AgentAdmissionConfig, ClaudeAgentAdmissionController
from claude_agent.thread_factory import ClaudeAgentThreadFactory
from services.admin_data import chat_models as dto


class SideChatAdmin(recovery.AdminFixture):
    def __init__(self, path):
        super().__init__(path)
        self.tasks = self.data.setdefault("tasks", {})
        self._write_lock = Lock()

    def save(self):
        # Parent and child turn callbacks can write the same temporary receipt.
        with self._write_lock:
            owner = recovery.ios._factory_owner
            if owner:
                stats = owner.factory.sweep_stats()["admission"]
                self.data["admission"] = {key: stats[key] for key in (
                    "max_concurrent_runs", "capacity_denials", "memory_denials",
                )}
            super().save()

    def list_inputs(self, request, request_id=None, *, access_token=None):
        if request_id is not None:
            assert access_token == recovery.ACTOR.access_token
        return super().list_inputs(request)

    def enqueue_input(self, request, request_id, *, access_token):
        assert access_token == recovery.ACTOR.access_token
        entries = self.data["inputs"][request.thread_id]
        parts = json.loads(request.parts_json)
        assert parts == [{"type": "text", "text": request.title_candidate}]
        entry = dto.QueueEntryDTO(
            thread_id=request.thread_id, message_id=request.message_id, text=request.title_candidate,
            status="queued", revision=1, queue_sequence=str(len(entries) + 1),
            dispatch_turn_id=None, created_at=recovery.timestamp(),
        )
        entries.append(entry.model_dump())
        self.record_message(request.thread_id, request.message_id, "user", parts,
                            json.loads(request.metadata_json) if request.metadata_json else None)
        return dto.QueueEntryResultDTO(entry=entry)

    def create_task_session(self, request):
        assert request.source_message_id and request.request_key == f"side:{request.source_message_id}"
        existing = self.tasks.get(request.request_key)
        if existing:
            assert existing["source_thread_id"] == request.source_thread_id
            assert existing["initial_message"] == request.initial_message
            return dto.TaskSessionResultDTO(task=existing)
        queued = next(row for row in self.data["inputs"][request.source_thread_id]
                      if row["message_id"] == request.source_message_id)
        assert queued["status"] == "queued" and queued["revision"] == request.expected_revision
        assert queued["text"] == request.initial_message == request.title
        child = self.create_thread(dto.ThreadCreateInputDTO(title=request.title, deck_id=None, voice_id=None))
        task = dto.TaskSessionDTO(
            task_id=str(uuid4()), source_thread_id=request.source_thread_id, thread_id=child.thread_id,
            title=request.title, initial_message_id=str(uuid4()), initial_message=request.initial_message,
            launch_status="pending", launch_error_code=None, created_at=recovery.timestamp(),
        )
        queued.update(status="cancelled", revision=queued["revision"] + 1)
        self.tasks[request.request_key] = task.model_dump()
        self.record_message(child.thread_id, task.initial_message_id, "user",
                            [{"type": "text", "text": task.initial_message}])
        return dto.TaskSessionResultDTO(task=task)

    def record_message(self, thread_id, identity, role, parts, metadata=None, final=None):
        # Admin stores the initial child message before the Service claims it.
        if role == "user" and any(task["initial_message_id"] == identity and task["thread_id"] == thread_id
                                  for task in self.tasks.values()):
            rows = self.data["messages"].get(thread_id, [])
            if rows:
                assert rows[0]["id"] == identity and rows[0]["parts"] == parts and rows[0]["role"] == role
                return
        super().record_message(thread_id, identity, role, parts, metadata, final)

    def _task(self, request):
        return next((item for item in self.tasks.values() if item["task_id"] == request.task_id
                     and item["source_thread_id"] == request.source_thread_id), None)

    def get_task_session(self, request):
        return dto.TaskSessionResultDTO(task=self._task(request))

    def launch_task_session(self, request):
        task = self._task(request)
        assert task is not None
        claim = request.action == "claim"
        changed = task["launch_status"] == ("pending" if claim else "starting")
        if changed:
            task.update(launch_status="starting" if claim else "failed", launch_error_code=request.error_code)
            self.save()
        return dto.TaskSessionLaunchResultDTO(task=task, changed=changed)

    def list_task_session_links(self, request):
        source, created = None, []
        for task in self.tasks.values():
            link = {key: task[key] for key in dto.TaskSessionLinkDTO.model_fields}
            if task["source_thread_id"] == request.thread_id:
                created.append(link)
            if task["thread_id"] == request.thread_id:
                source = {**link, "source_title": self.data["threads"][task["source_thread_id"]]["title"]}
        return dto.TaskSessionLinksResultDTO(source=source, created=created)


class SideChatPersistence(recovery.FixturePersistence):
    def list_queued_inputs(self, *, actor_id, thread_id):
        assert actor_id == recovery.ACTOR.canonical_user_id
        return self.admin.list_inputs(dto.ThreadIdInputDTO(thread_id=thread_id)).entries


async def bind(endpoint, *, single=False):
    if platform.ios_ver().is_simulator is not True:
        raise RuntimeError("The side-chat fixture requires a Simulator")
    # The production controller still evaluates live memory and owns every lease.
    policy = replace(AgentAdmissionConfig.from_env(), max_concurrent_runs=1 if single else 2)
    recovery.ClaudeAgentThreadFactory = partial(
        ClaudeAgentThreadFactory, admission_controller=ClaudeAgentAdmissionController(policy)
    )
    recovery.AdminFixture = SideChatAdmin
    recovery.FixturePersistence = SideChatPersistence
    await recovery.bind(endpoint)
