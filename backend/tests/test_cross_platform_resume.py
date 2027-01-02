# [Sync] 2027-01-02: Stop during claim and arm writes, and verify the Gateway's 502 through the installed Runtime.
# [Sync] 2027-01-01: Cover Dream confirmation ACK, legacy markers and receipt checks for interrupted tools.
# [Sync] 2026-12-21: Verify first-turn Gateway failures and a fresh session with the installed Runtime.
# [Sync] 2026-11-27: 覆盖同端与异端对孤立工具调用的历史恢复。
# [Sync] 2026-11-26: restore stopped tool history and a confirmed failed user input through the installed Runtime.
# [Sync] 2026-11-25: verify a synthetic API error leaves the native transcript intact and out of reply comparison.
# [Input] Canonical synthetic history, isolated workspaces and the installed production SDK/Runtime.
# [Output] Mapping/no-follow/corruption checks and actual same-ID cross-cwd resume receipts.
# [Pos] Provider-free contract; no normal database, real account or external model traffic.
# [Sync] 2026-11-04: prove Admin-history JSONL is read by the installed Runtime.
# [Sync] 2026-11-08: qualify parallel tool recovery, skill meta rows and saved stopped text without replay.
import asyncio
import copy
import json
import os
import tempfile
import threading
import unittest
from pathlib import Path
from unittest.mock import AsyncMock, patch
from uuid import uuid4

from libs.claude_agent_kit.server.resume_transcript import ResumeTranscriptLease, history_records, validate_transcript
from libs.claude_agent_kit.server.session_files import ClaudeResumeStorageError


def history(tool=False):
    parts = [{"type": "text", "text": "Historical agreement: cobalt-seven."}]
    if tool:
        parts.insert(0, {"type": "tool-invocation", "toolCallId": "historical_tool_1", "toolName": "Bash", "input": {"command": "touch historical-tool-must-not-run"}, "state": "output-available", "output": "historical completed output"})
    return [{"id": "user-1", "role": "user", "parts": [{"type": "text", "text": "Remember cobalt-seven."}], "metadata": None, "created_at": "2026-11-01T00:00:00Z"}, {"id": "assistant-1", "role": "assistant", "parts": parts, "metadata": {"turnStatus": "completed", "turnId": "old-turn"}, "created_at": "2026-11-01T00:00:01Z"}]


def ended_turn_history():
    first, stopped = history(True)
    first_call = stopped["parts"][0]
    first_call["output"] = {"notion_fixture": ["closed", {"ok": True}]}
    stopped["parts"] = [first_call]
    stopped["metadata"].update(turnStatus="cancelled", is_partial=True)
    next_user, complete = history()
    next_user.update(id="user-2", created_at="2026-11-01T00:00:02Z",
                     parts=[{"type": "text", "text": "Check the record again."}])
    complete.update(id="assistant-2", created_at="2026-11-01T00:00:03Z")
    complete["parts"][0:0] = [
        {**first_call, "toolCallId": "historical_tool_2", "output": "fixture second result"},
        {**first_call, "toolCallId": "historical_tool_3", "output": {"complete": True}},
    ]
    failed = {**first, "id": "failed-input", "created_at": "2026-11-01T00:00:04Z",
              "parts": [{"type": "text", "text": "Historical failed input."}]}
    return [first, stopped, next_user, complete, failed]


def parallel_native_history(sid, cwd, *, stopped=False):
    """The locked Runtime's same-message siblings and off-parent-path results."""
    shared = history(True)
    original = history_records(shared, thread_id="thread", session_id=sid, cwd=cwd)
    records = [original[0]]
    calls, results, parts = [], [], []
    for index in range(3):
        call, result = copy.deepcopy(original[1]), copy.deepcopy(original[2])
        call.update(uuid=str(uuid4()), parentUuid=calls[-1]["uuid"] if calls else original[0]["uuid"])
        call["message"]["content"][0]["id"] = f"historical_tool_{index + 1}"
        call["timestamp"] = f"2026-11-01T00:00:0{index + 1}Z"
        result.update(uuid=str(uuid4()), parentUuid=call["uuid"], timestamp=f"2026-11-01T00:00:0{index + 4}Z")
        result["message"]["content"][0]["tool_use_id"] = call["message"]["content"][0]["id"]
        calls.append(call); results.append(result)
        parts.append({**copy.deepcopy(shared[1]["parts"][0]), "toolCallId": call["message"]["content"][0]["id"]})
    records.extend(calls + results)
    meta = {**copy.deepcopy(original[0]), "uuid": str(uuid4()), "parentUuid": results[1]["uuid"], "isMeta": True,
            "timestamp": "2026-11-01T00:00:08Z", "message": {"role": "user", "content": [{"type": "text", "text": "Base directory for this skill: fixture skill instructions"}]}}
    final = {**original[-1], "parentUuid": meta["uuid"], "timestamp": "2026-11-01T00:00:09Z"}
    records.extend([meta, final])
    shared[1]["parts"] = parts + shared[1]["parts"][1:]
    if stopped:
        user = {**copy.deepcopy(original[0]), "uuid": str(uuid4()), "parentUuid": final["uuid"], "timestamp": "2026-11-01T00:00:10Z",
                "message": {"role": "user", "content": [{"type": "text", "text": "Continue the agreement."}]}}
        thinking = {**copy.deepcopy(final), "uuid": str(uuid4()), "parentUuid": user["uuid"], "timestamp": "2026-11-01T00:00:11Z"}
        thinking["message"].update(id=str(uuid4()), content=[{"type": "thinking", "thinking": "fixture", "signature": "fixture"}])
        interrupt = {**copy.deepcopy(user), "uuid": str(uuid4()), "parentUuid": thinking["uuid"], "timestamp": "2026-11-01T00:00:12Z",
                     "message": {"role": "user", "content": "[Request interrupted by user]"}}
        records.extend([user, thinking, interrupt])
        shared.extend([{"id": "user-stop", "role": "user", "parts": [{"type": "text", "text": "Continue the agreement."}], "metadata": None, "created_at": user["timestamp"]},
                       {"id": "assistant-stop", "role": "assistant", "parts": [{"type": "text", "text": "Saved partial response."}], "metadata": {"turnStatus": "cancelled", "is_partial": True}, "created_at": interrupt["timestamp"]}])
    return records, shared


class TranscriptContract(unittest.TestCase):
    def test_gateway_error_marker_is_not_compared_as_an_assistant_reply(self):
        with tempfile.TemporaryDirectory(prefix="ink-cross-resume-api-error-") as tmp:
            root = Path(tmp).resolve()
            sid = str(uuid4())
            lease = ResumeTranscriptLease(thread_id="thread", session_id=sid, cwd=str(root),
                                         config_home=str(root / "home"), lock_root=str(root))
            try:
                shared = history()
                user, diagnostic = history_records(shared, thread_id="thread", session_id=sid, cwd=str(root))
                diagnostic["isApiErrorMessage"] = True
                diagnostic["error"] = "unknown"
                diagnostic["message"]["stop_reason"] = "stop_sequence"
                diagnostic["message"]["content"] = [{"type": "text", "text": "API Error: 409 REQUEST_IN_PROGRESS"}]
                target = sid + ".jsonl"
                raw = ("\n".join(json.dumps(row) for row in (user, diagnostic)) + "\n").encode()
                lease._write(target, raw)

                lease.prepare(shared[:1], "known-failed-turn")

                self.assertEqual(lease._read(target), raw)
                self.assertTrue(lease._read(target + ".ink-continuation.json"))
            finally:
                lease.close()

    def test_parallel_results_and_meta_rows_adopt_native_bytes(self):
        from libs.claude_agent_kit.server.resume_transcript import _projection
        with tempfile.TemporaryDirectory(prefix="ink-cross-resume-parallel-") as tmp:
            root = Path(tmp).resolve(); sid = str(uuid4())
            lease = ResumeTranscriptLease(thread_id="thread", session_id=sid, cwd=str(root), config_home=str(root / "home"), lock_root=str(root))
            try:
                records, shared = parallel_native_history(sid, str(root))
                raw = ("\n".join(json.dumps(v) for v in records) + "\n").encode()
                lease._write(sid + ".jsonl", raw)
                projected = _projection(validate_transcript(raw, sid))
                self.assertEqual(len(projected), 1)
                self.assertEqual(len(projected[0][2]), 3)
                self.assertEqual(len(projected[0][3]), 3)
                lease.prepare(shared, "parallel")
                self.assertEqual(lease._read(sid + ".jsonl"), raw)
                shared[1]["parts"][0]["output"] = "different result"
                next((root / "home/projects").glob("*/" + sid + ".jsonl.ink-continuation.json")).unlink()
                with self.assertRaisesRegex(ClaudeResumeStorageError, "HISTORY_DIVERGED"):
                    lease.prepare(shared, "changed")
                self.assertEqual(lease._read(sid + ".jsonl"), raw)
            finally:
                lease.close()

    def test_saved_stopped_text_is_appended_once_with_original_archive(self):
        with tempfile.TemporaryDirectory(prefix="ink-cross-resume-stopped-") as tmp:
            root = Path(tmp).resolve(); sid = str(uuid4())
            lease = ResumeTranscriptLease(thread_id="thread", session_id=sid, cwd=str(root), config_home=str(root / "home"), lock_root=str(root))
            try:
                records, shared = parallel_native_history(sid, str(root), stopped=True)
                raw = ("\n".join(json.dumps(v) for v in records) + "\n").encode()
                lease._write(sid + ".jsonl", raw)
                lease.prepare(shared, "stopped")
                restored = lease._read(sid + ".jsonl")
                self.assertTrue(restored.startswith(raw))
                self.assertEqual(len(list((root / "home/projects").glob("*/*.archive-*"))), 1)
                self.assertEqual(next((root / "home/projects").glob("*/*.archive-*")).read_bytes(), raw)
                self.assertEqual(validate_transcript(restored, sid)[-1]["message"]["content"], [{"type": "text", "text": "Saved partial response."}])
                lease.prepare(shared, "stopped")
                self.assertEqual(lease._read(sid + ".jsonl"), restored)
            finally:
                lease.close()

    def test_mapping_and_complete_tool_pair(self):
        sid = str(uuid4())
        records = history_records(history(True), thread_id="thread", session_id=sid, cwd="/fixture")
        raw = ("\n".join(json.dumps(v) for v in records)).encode()
        self.assertEqual(len(validate_transcript(raw, sid)), 4)
        self.assertEqual(records, history_records(history(True), thread_id="thread", session_id=sid, cwd="/fixture"))
        broken = records.copy()
        broken[-1] = {**broken[-1], "parentUuid": "missing"}
        with self.assertRaises(ClaudeResumeStorageError):
            validate_transcript("\n".join(json.dumps(v) for v in broken).encode(), sid)

    def test_reject_incomplete_and_structured_tool_output(self):
        for mutate in (lambda v: v[1]["metadata"].update(turnStatus="failed"),
                       lambda v: v[1]["parts"][0].update(output=[{"type": "image"}])):
            value = history(True)
            mutate(value)
            with self.assertRaises(ClaudeResumeStorageError):
                history_records(value, thread_id="thread", session_id=str(uuid4()), cwd="/fixture")

    def test_ended_history_requires_failed_receipt_and_closed_tool_results(self):
        history = ended_turn_history()
        sid = str(uuid4())
        args = {"thread_id": "thread", "session_id": sid, "cwd": "/fixture"}
        with self.assertRaisesRegex(ClaudeResumeStorageError, "HISTORY_UNSUPPORTED"):
            history_records(history, **args, failed_input_ids=frozenset({"different-input"}))
        records = history_records(history, **args, failed_input_ids=frozenset({"failed-input"}))
        tool_results = [block for row in records for block in row["message"]["content"] if block["type"] == "tool_result"]
        self.assertEqual([block["tool_use_id"] for block in tool_results], ["historical_tool_1", "historical_tool_2", "historical_tool_3"])
        self.assertEqual(json.loads(tool_results[0]["content"]), history[1]["parts"][0]["output"])
        self.assertEqual(records[-1]["message"]["content"], history[-1]["parts"])
        history[1]["parts"][0]["state"] = "call"
        with self.assertRaisesRegex(ClaudeResumeStorageError, "HISTORY_UNSUPPORTED"):
            history_records(history, **args, failed_input_ids=frozenset({"failed-input"}))

    def test_lost_tool_owner_restores_saved_history_on_either_device(self):
        sid = str(uuid4())
        for original in (True, False):
            with self.subTest(original=original), tempfile.TemporaryDirectory() as tmp:
                root = Path(tmp).resolve()
                tmp = str(root)
                lease = ResumeTranscriptLease(thread_id="thread", session_id=sid, cwd=tmp,
                                             config_home=str(root / "home"), lock_root=tmp)
                try:
                    shared = history(True)[:1]
                    if original:
                        lease.prepare(history(True), "previous")
                        path = next((root / "home/projects").glob("*/*.jsonl"))
                        native = history_records(history(True), thread_id="thread", session_id=sid, cwd=tmp)[:2]
                        original_bytes = ("\n".join(json.dumps(row) for row in native) + "\n").encode()
                        path.write_bytes(original_bytes)
                    failed = frozenset({shared[0]["id"]})
                    lease.prepare(shared, "new-history", failed_input_ids=failed)
                    path = next((root / "home/projects").glob("*/*.jsonl"))
                    records = validate_transcript(path.read_bytes(), sid, allow_user_tail=True)
                    self.assertEqual(len(records), 1)
                    self.assertEqual(records[0]["message"]["content"], shared[0]["parts"])
                    if original:
                        self.assertEqual(next(path.parent.glob("*.archive-*")).read_bytes(), original_bytes)
                finally:
                    lease.close()

    def test_dream_ack_preserves_native_history_and_rejects_tool_changes(self):
        with tempfile.TemporaryDirectory(prefix="ink-dream-ack-") as tmp:
            root = Path(tmp).resolve()
            sid = str(uuid4())
            lease = ResumeTranscriptLease(thread_id="thread", session_id=sid, cwd=str(root),
                                          config_home=str(root / "home"), lock_root=str(root))
            try:
                records, shared = parallel_native_history(sid, str(root))
                raw = b"".join(json.dumps(row).encode() + b"\n" for row in records)
                target = sid + ".jsonl"
                lease._write(target, raw)
                lease.checkpoint("before-ack")
                shared[0]["metadata"] = {"kind": "story-workspace-dream-confirmation", "dispatch_status": "dispatched"}
                lease.prepare(shared, "after-ack")
                self.assertEqual(lease._read(target), raw)
                marker = lease._read(target + ".ink-continuation.json")
                self.assertEqual(json.loads(marker)["history_digest"], "after-ack")
                self.assertFalse(list(root.rglob("*.archive-*")))
                shared[1]["parts"][0]["output"] = "changed"
                with self.assertRaises(ClaudeResumeStorageError):
                    lease.prepare(shared, "different-answer")
                self.assertEqual(lease._read(target), raw)
                self.assertEqual(lease._read(target + ".ink-continuation.json"), marker)
            finally:
                lease.close()

    def test_stop_after_dream_confirmation_preserves_completed_native_prefix(self):
        for started in (False, True):
            with self.subTest(started=started), tempfile.TemporaryDirectory(prefix="ink-dream-stop-") as tmp:
                root = Path(tmp).resolve()
                sid = str(uuid4())
                args = dict(thread_id="thread", session_id=sid, cwd=str(root))
                lease = ResumeTranscriptLease(**args, config_home=str(root / "home"), lock_root=str(root))
                try:
                    records, shared = parallel_native_history(sid, str(root))
                    shared[0]["metadata"] = {"kind": "story-workspace-dream-launch", "dispatchStatus": "dispatched"}
                    raw = b"".join(json.dumps(row).encode() + b"\n" for row in records)
                    target = sid + ".jsonl"
                    lease._write(target, raw)
                    lease.checkpoint("completed")
                    if started:
                        marker = target + ".ink-continuation.json"
                        old = json.loads(lease._read(marker))
                        del old["file_size"]
                        lease._write(marker, json.dumps(old).encode())
                        lease.prepare(shared, "completed")
                        self.assertEqual(json.loads(lease._read(marker))["file_size"], len(raw))
                    user, answer = history(True)
                    user.update(id="new-input", created_at="2026-11-02T00:00:00Z")
                    answer.update(id="new-reply", created_at="2026-11-02T00:00:01Z")
                    answer["parts"][0]["toolCallId"] = "unfinished-tool"
                    if started:
                        tail = history_records([user, answer], **args)[:2]
                        tail[0]["parentUuid"] = records[-1]["uuid"]
                        lease._write(target, raw + b"".join(json.dumps(row).encode() + b"\n" for row in tail))
                        answer["metadata"].update(turnStatus="cancelled", is_partial=True)
                        answer["parts"] = [{**answer["parts"][0], "state": "partial-call", "input": {}}]
                        del answer["parts"][0]["output"]
                    # An unsaved reply cannot be dropped on another input's failure receipt.
                    with self.assertRaises(ClaudeResumeStorageError):
                        lease.prepare(shared + [user], "stopped", failed_input_ids=frozenset({"other"}))
                    saved = shared + ([user, answer] if started else [user])
                    # Service first tries without receipts. Trimming a native
                    # call whose input was only partly saved requires one.
                    with self.assertRaisesRegex(ClaudeResumeStorageError, "HISTORY_(UNSUPPORTED|DIVERGED)"):
                        lease.prepare(saved, "stopped")
                    lease.prepare(saved, "stopped", failed_input_ids=frozenset({user["id"]}))
                    restored = lease._read(target)
                    self.assertTrue(restored.startswith(raw))
                    self.assertNotIn(b"unfinished-tool", restored)
                    chain = validate_transcript(restored, sid, allow_user_tail=True)
                    self.assertEqual(chain[-1]["message"]["content"], user["parts"])
                    self.assertEqual(chain[-1]["parentUuid"], records[-1]["uuid"])
                finally:
                    lease.close()

    def test_atomic_reuse_archive_and_symlink(self):
        with tempfile.TemporaryDirectory(prefix="ink-cross-resume-contract-") as tmp:
            root = Path(tmp).resolve()
            sid = str(uuid4())
            kwargs = dict(thread_id="thread", session_id=sid, cwd=str(root), config_home=str(root / "home"), lock_root=str(root / "thread"))
            with_lease = ResumeTranscriptLease(**kwargs)
            try:
                with_lease.prepare(history(), "first")
                with_lease.prepare(history(), "first")
                with self.assertRaisesRegex(ClaudeResumeStorageError, "CHAT_CONTINUATION_BUSY"):
                    ResumeTranscriptLease(**kwargs)
                extended = history() + [{**item, "id": "next-" + item["id"]} for item in history()]
                with_lease.prepare(extended, "second")
                self.assertEqual(len(list((root / "home" / "projects").glob("*/*.archive-*"))), 1)
            finally:
                with_lease.close()
            (root / "evil").symlink_to(root / "home", target_is_directory=True)
            with self.assertRaisesRegex(ClaudeResumeStorageError, "SYMLINK_DENIED"):
                ResumeTranscriptLease(**{**kwargs, "lock_root": str(root / "evil" / "thread")})

    def test_storage_failures_and_session_path_are_classified(self):
        with tempfile.TemporaryDirectory(prefix="ink-cross-resume-storage-") as tmp:
            root = Path(tmp).resolve()
            kwargs = dict(thread_id="thread", session_id=str(uuid4()), cwd=str(root), config_home=str(root / "home"), lock_root=str(root / "thread"))
            with self.assertRaisesRegex(ClaudeResumeStorageError, "INVALID_SESSION_ID"):
                ResumeTranscriptLease(**{**kwargs, "session_id": "../../outside"})
            with patch("libs.claude_agent_kit.server.resume_transcript._directory", side_effect=PermissionError()):
                with self.assertRaisesRegex(ClaudeResumeStorageError, "PERMISSION_DENIED"):
                    ResumeTranscriptLease(**kwargs)

    def test_native_structured_result_adopts_without_synthesizing_blocks(self):
        with tempfile.TemporaryDirectory(prefix="ink-cross-resume-native-") as tmp:
            root = Path(tmp).resolve()
            sid = str(uuid4())
            lease = ResumeTranscriptLease(thread_id="thread", session_id=sid, cwd=str(root), config_home=str(root / "home"), lock_root=str(root / "thread"))
            try:
                lease.prepare(history(True), "first")
                target = next((root / "home/projects").glob("*/*.jsonl"))
                records = [json.loads(line) for line in target.read_text().splitlines()]
                records[2]["message"]["content"][0]["content"] = [{"type": "text", "text": '{"saved":true}'}]
                native = "\n".join(json.dumps(record) for record in records) + "\n"
                target.write_text(native)
                target.with_name(target.name + ".ink-continuation.json").unlink()
                shared = history(True)
                shared[1]["parts"][0]["output"] = {"saved": True}
                lease.prepare(shared, "structured-native")
                self.assertEqual(target.read_text(), native)
            finally:
                lease.close()


class PreparationFailureContract(unittest.IsolatedAsyncioTestCase):
    async def test_stop_during_claim_or_arm_settles_the_acknowledged_revision_before_runner(self):
        from types import SimpleNamespace
        from claude_agent.service import ClaudeAgentService, ClaudeAgentRunRequest, _TurnExecution, _TurnContext
        from claude_agent.thread_pool import AgentRunState
        from claude_agent.tool_confirmation_store import ToolConfirmationStore
        from services.admin_data.agent_turn_persistence import AdminAgentTurnPersistence
        from tests.fixtures.continuation_persistence import UnitContinuationStorage

        for pause, expected in (
            ("claim", [("claim", None), ("fail_before_query", 2)]),
            ("arm_query", [("claim", None), ("arm_query", 2), ("fail_after_query", 3)]),
        ):
            with self.subTest(pause=pause):
                started, release = asyncio.Event(), threading.Event()
                loop = asyncio.get_running_loop()
                phases = []

                class Persistence(AdminAgentTurnPersistence):
                    def continuation_snapshot(self, **kwargs):
                        return SimpleNamespace(thread=SimpleNamespace(claude_session_id=None), messages=[], history_digest="e" * 64)

                    def continuation_claim(self, *, actor_id, input_dto):
                        return self.record("claim", input_dto)

                    def continuation_progress(self, *, actor_id, input_dto):
                        return self.record(input_dto.action, input_dto)

                    def record(self, action, dto):
                        phases.append((action, getattr(dto, "expected_revision", None)))
                        if action == pause:
                            loop.call_soon_threadsafe(started.set)
                            if not release.wait(timeout=5):
                                raise TimeoutError("missing fixture release")
                        return SimpleNamespace(dispatch_turn_id=dto.dispatch_turn_id, revision=len(phases) + 1)

                state = AgentRunState(session_id="stop-thread")
                state.current_turn_id = str(uuid4())
                execution = _TurnExecution(
                    request=ClaudeAgentRunRequest(user_id="1", thread_id=state.session_id, message_id="stopped-message",
                        message_parts=[{"type": "text", "text": "stop now"}], admin_turn_persistence=Persistence()),
                    state=state, runner=SimpleNamespace(run_streaming=AsyncMock()),
                    run_options=SimpleNamespace(cwd=None, claude_config_home=None, claude_tmp_workspace=None),
                    turn_context=_TurnContext(queue=asyncio.Queue(), confirmation_store=ToolConfirmationStore()),
                )
                service = ClaudeAgentService(continuation_storage_factory=UnitContinuationStorage)
                task = asyncio.create_task(service.execute_session(execution))
                try:
                    await asyncio.wait_for(started.wait(), timeout=5)
                    task.cancel()
                    await asyncio.sleep(0)
                    task.cancel()
                finally:
                    release.set()
                with self.assertRaises(asyncio.CancelledError):
                    await task
                execution.runner.run_streaming.assert_not_awaited()
                self.assertEqual(phases, expected)

    async def test_armed_failure_retains_unknown_outcome(self):
        from types import SimpleNamespace
        from claude_agent.service import ClaudeAgentService, ClaudeAgentRunRequest, _TurnExecution, _TurnContext
        from claude_agent.thread_pool import AgentRunState
        from claude_agent.tool_confirmation_store import ToolConfirmationStore
        from services.admin_data.agent_turn_persistence import AdminAgentTurnPersistence
        from tests.fixtures.continuation_persistence import UnitContinuationStorage
        phases = []
        class Persistence(AdminAgentTurnPersistence):
            def continuation_snapshot(self, **kwargs):
                return SimpleNamespace(thread=SimpleNamespace(claude_session_id=None), messages=[], history_digest="e" * 64)
            def continuation_claim(self, **kwargs):
                return SimpleNamespace(dispatch_turn_id=kwargs["input_dto"].dispatch_turn_id, revision=1)
            def continuation_progress(self, **kwargs):
                phases.append(kwargs["input_dto"].action)
                return SimpleNamespace(revision=2)
        state = AgentRunState(session_id="armed-thread"); state.current_turn_id = str(uuid4())
        execution = _TurnExecution(request=ClaudeAgentRunRequest(user_id="1", thread_id=state.session_id, message_id="armed-message",
            message_parts=[{"type": "text", "text": "submitted once"}], admin_turn_persistence=Persistence()), state=state, runner=None,
            run_options=SimpleNamespace(cwd=None, claude_config_home=None, claude_tmp_workspace=None),
            turn_context=_TurnContext(queue=asyncio.Queue(), confirmation_store=ToolConfirmationStore()))
        service = ClaudeAgentService(continuation_storage_factory=UnitContinuationStorage)
        async def uncertain(_execution):
            _execution.continuation_armed = True
            raise RuntimeError("fixture query outcome unknown")
        service._execute_session_inner = uncertain
        with self.assertRaisesRegex(RuntimeError, "query outcome unknown"):
            await service.execute_session(execution)
        self.assertEqual(phases, ["mark_unknown"])

    async def test_claimed_pre_query_failure_authorizes_retry_only_after_admin_ack(self):
        from types import SimpleNamespace
        from claude_agent.service import ClaudeAgentService, ClaudeAgentRunRequest, _TurnExecution, _TurnContext
        from claude_agent.thread_pool import AgentRunState
        from claude_agent.tool_confirmation_store import ToolConfirmationStore
        from services.admin_data.agent_turn_persistence import AdminAgentTurnPersistence
        from tests.fixtures.continuation_persistence import UnitContinuationStorage

        phases = []
        class Persistence(AdminAgentTurnPersistence):
            def continuation_snapshot(self, **kwargs):
                return SimpleNamespace(thread=SimpleNamespace(claude_session_id=None), messages=[], history_digest="e" * 64)
            def continuation_claim(self, **kwargs):
                phases.append("claim")
                return SimpleNamespace(dispatch_turn_id=kwargs["input_dto"].dispatch_turn_id, revision=1)
            def continuation_progress(self, **kwargs):
                phases.append(kwargs["input_dto"].action)
                return SimpleNamespace(revision=2)
        state = AgentRunState(session_id="preparation-thread")
        state.current_turn_id = str(uuid4())
        execution = _TurnExecution(
            request=ClaudeAgentRunRequest(user_id="1", thread_id=state.session_id, message_id="preparation-message", message_parts=[{"type": "text", "text": "retained draft"}], admin_turn_persistence=Persistence()),
            state=state, runner=None,
            run_options=SimpleNamespace(cwd=None, claude_config_home=None, claude_tmp_workspace=None),
            turn_context=_TurnContext(queue=asyncio.Queue(), confirmation_store=ToolConfirmationStore()),
        )
        service = ClaudeAgentService(continuation_storage_factory=UnitContinuationStorage)
        failure = RuntimeError("fixture failure before Runner")
        service._execute_session_inner = AsyncMock(side_effect=failure)
        with self.assertRaises(RuntimeError) as raised:
            await service.execute_session(execution)
        self.assertIs(raised.exception, failure)
        self.assertTrue(failure.retryable)
        self.assertEqual(phases, ["claim", "fail_before_query"])
        self.assertFalse(execution.continuation_armed)
        execution.continuation_claim = None
        execution.continuation_managed = False
        unacknowledged = RuntimeError("fixture failure with unknown Admin settlement")
        service._execute_session_inner.side_effect = unacknowledged
        with patch.object(execution.request.admin_turn_persistence, "continuation_progress", side_effect=RuntimeError("fixture lost acknowledgement")):
            with self.assertRaisesRegex(RuntimeError, "lost acknowledgement"):
                await service.execute_session(execution)
        self.assertFalse(getattr(unacknowledged, "retryable", False))


class InstalledRuntimeContract(unittest.TestCase):
    def test_failed_gateway_stream_is_not_replayed_and_new_chat_completes(self):
        from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
        from claude_agent.service import ClaudeAgentService
        from libs.claude_agent_kit import AgentRunOptions, AgentStreamingCallbacks
        from libs.claude_agent_kit.server.agent_runner import ClaudeAgentRunner
        from tests.fixtures.claude_agent_sandbox_fake_provider import _response

        keys = [f"dream-turn-{char * 64}" for char in "abcd"]
        received = []

        class Gateway(BaseHTTPRequestHandler):
            def log_message(self, *args):
                pass

            def do_POST(self):
                self.rfile.read(int(self.headers["content-length"]))
                key = self.headers.get("x-ink-turn-idempotency-key")
                received.append(key)
                if key == keys[3]:
                    status = 200
                    payload = _response(request_number=len(received), use_tool=False, final_text="Received")
                elif key == keys[2]:
                    status = 502
                    payload = json.dumps({
                        "type": "error",
                        "error": {"type": "upstream_error", "message": "The upstream model provider could not be reached",
                                  "code": "UPSTREAM_CONNECTION_ERROR"},
                        "request_id": "req_fixture",
                    }, separators=(",", ":")).encode()
                else:
                    # The first key fails before a reply. Reusing it would
                    # replace the original 503 with the Gateway replay error.
                    status = 503 if key == keys[0] and received.count(key) == 1 else 409
                    code = "PROVIDER_NETWORK_ERROR" if status == 503 else "STREAM_REPLAY_NOT_SUPPORTED"
                    payload = json.dumps({
                        "type": "error", "request_id": "req_fixture",
                        "error": {"type": "upstream_error" if status == 503 else "invalid_request_error",
                                  "code": code, "message": "fixture failure"},
                    }).encode()
                self.send_response(status)
                self.send_header("content-type", "text/event-stream" if status == 200 else "application/json")
                self.send_header("content-length", str(len(payload)))
                self.end_headers()
                self.wfile.write(payload)

        async def send(cwd, key):
            cwd.mkdir()
            errors = asyncio.Queue()
            options = AgentRunOptions(
                thread_id=None, user_message="Please reply with Received.", model="fixture-model",
                cwd=str(cwd), claude_config_home=str(cwd / ".claude-home"),
                claude_tmp_workspace=str(cwd), tool_choice="none", max_turns=1,
                gateway_access_token="idg_" + "d" * 43, gateway_idempotency_key=key,
            )
            callbacks = AgentStreamingCallbacks(
                on_text_delta=lambda _: None, on_error=ClaudeAgentService._make_error_cb(errors),
            )
            async with asyncio.timeout(45):
                result = await ClaudeAgentRunner().run_streaming(options, callbacks)
            self.assertTrue(result.sdk_terminal_received)
            if key == keys[3]:
                self.assertTrue(result.success)
                self.assertEqual(result.full_text, "Received")
                self.assertTrue(errors.empty())
            else:
                self.assertFalse(result.success)
                self.assertEqual(errors.qsize(), 1)
                event = errors.get_nowait()
                expected = "GATEWAY_STREAM_REPLAY_BLOCKED" if key == keys[1] else "GATEWAY_PROVIDER_UNREACHABLE"
                self.assertEqual(event.data["errorCode"], expected)
                self.assertNotIn("req_fixture", event.data["errorText"])

        with ThreadingHTTPServer(("127.0.0.1", 0), Gateway) as server, tempfile.TemporaryDirectory(
            prefix="ink-fresh-gateway-",
        ) as tmp, patch.dict(os.environ, {
            "INK_GATEWAY_ENABLED": "1", "INK_GATEWAY_SERVICE_KEY": "gw_" + "x" * 43,
            "INK_GATEWAY_BASE_URL": f"http://127.0.0.1:{server.server_port}",
            "CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC": "1", "INK_LOAD_DATABASE_URL_FROM_ENV_FILE": "0",
        }):
            worker = threading.Thread(target=server.serve_forever, daemon=True)
            worker.start()
            try:
                for index, key in enumerate(keys):
                    asyncio.run(send(Path(tmp).resolve() / str(index), key))
                    self.assertEqual(received, keys[:index + 1])
            finally:
                server.shutdown()
                worker.join(5)

    def test_parallel_meta_and_saved_stopped_text_resume_without_replay(self):
        self._resume(False, stopped_text=True)
    def test_text_resume(self):
        self._resume(False)

    def test_closed_tool_resume_without_replay(self):
        self._resume(True)

    def test_service_prepares_before_claim_and_submits_once(self):
        self._resume(False, service=True)

    def test_service_restores_stopped_tools_and_failed_input_without_replay(self):
        self._resume(False, service=True, ended=True)

    def test_interrupted_native_tail_resumes_without_tool_replay(self):
        self._resume(False, interrupted=True)

    def test_dream_confirmation_then_stopped_followup_resumes_same_session(self):
        self._resume(True, service=True, dream=True)

    def _resume(self, tool, service=False, interrupted=False, stopped_text=False, ended=False, dream=False):
        from http.server import ThreadingHTTPServer
        from libs.claude_agent_kit import AgentRunOptions, AgentStreamingCallbacks
        from libs.claude_agent_kit.server.agent_runner import ClaudeAgentRunner
        from tests.fixtures.claude_agent_sandbox_fake_provider import build_handler
        requests = []
        server = ThreadingHTTPServer(("127.0.0.1", 0), build_handler(command="pwd", final_text="cross-platform fixture complete", requests_seen=requests, announce_requests=False))
        worker = threading.Thread(target=server.serve_forever, daemon=True)
        worker.start()
        try:
            with tempfile.TemporaryDirectory(prefix="ink-cross-resume-runtime-") as tmp:
                root = Path(tmp).resolve()
                cwd = root / "web-workspace"
                cwd.mkdir()
                original = root / "mobile-workspace"
                original.mkdir()
                (original / "keep.txt").write_text("original mobile file")
                sid = str(uuid4())
                home = str(cwd / ".claude-home")
                env = {"INK_LOAD_DATABASE_URL_FROM_ENV_FILE": "0", "INK_GATEWAY_ENABLED": "0", "INK_GATEWAY_CLAUDE_AGENT_ENABLED": "0", "ANTHROPIC_API_KEY": "", "CLAUDE_CODE_OAUTH_TOKEN": "", "CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC": "1", "ANTHROPIC_BASE_URL": f"http://127.0.0.1:{server.server_port}", "ANTHROPIC_AUTH_TOKEN": "isolated-cross-resume-fixture", "CLAUDE_CONFIG_DIR": home}
                with patch.dict(os.environ, env):
                    lease = ResumeTranscriptLease(thread_id="original-thread", session_id=sid, cwd=str(cwd), config_home=home, lock_root=str(cwd))
                    try:
                        if not ended:
                            lease.prepare(history(tool or interrupted), "fixture-history")
                        if stopped_text:
                            records, shared = parallel_native_history(sid, str(cwd), stopped=True)
                            target = next((cwd / ".claude-home/projects").glob("*/*.jsonl"))
                            target.write_text("\n".join(json.dumps(v) for v in records) + "\n")
                            lease.prepare(shared, "stopped-text-history")
                        if interrupted:
                            records = history_records(history(True), thread_id="original-thread", session_id=sid, cwd=str(cwd))[:2]
                            target = next((cwd / ".claude-home/projects").glob("*/*.jsonl"))
                            target.write_text("\n".join(json.dumps(v) for v in records) + "\n")
                            stopped = history(True)
                            stopped[1]["parts"] = [stopped[1]["parts"][0]]
                            stopped[1]["parts"][0].update(state="call")
                            stopped[1]["parts"][0].pop("output")
                            stopped[1]["metadata"].update(turnStatus="cancelled", is_partial=True)
                            lease.prepare(stopped, "stopped-history")
                        async def run():
                            async with asyncio.timeout(60):
                                return await ClaudeAgentRunner().run_streaming(AgentRunOptions(thread_id=sid, resume=True, require_existing_session=True, model="fixture-model", user_message="Current message exactly once.", cwd=str(cwd), claude_tmp_workspace=str(cwd), claude_config_home=home, max_turns=3, user_sdk_env={"ANTHROPIC_BASE_URL": env["ANTHROPIC_BASE_URL"], "ANTHROPIC_AUTH_TOKEN": env["ANTHROPIC_AUTH_TOKEN"]}), AgentStreamingCallbacks(on_text_delta=lambda _: None))
                        if service:
                            from types import SimpleNamespace
                            from claude_agent.service import ClaudeAgentService, ClaudeAgentRunRequest, _TurnExecution, _TurnContext, _AGENT_RUNTIME_CONTRACT_VERSION
                            from claude_agent.thread_pool import AgentRunState
                            from claude_agent.tool_confirmation_store import ToolConfirmationStore
                            from services.admin_data.agent_turn_persistence import AdminAgentTurnPersistence
                            from services.admin_data.continuation_data import Snapshot
                            from services.admin_data.chat_models import ChatMessageDTO, ChatThreadDTO
                            events = []
                            saved_history = ended_turn_history() if ended else history()
                            if dream:
                                saved_history = history(True)
                                saved_history[0]["metadata"] = {
                                    "kind": "story-workspace-dream-confirmation", "dispatch_status": "dispatched",
                                }
                                lease.prepare(saved_history, "confirmation-ack")
                                saved_history.append(ended_turn_history()[-1])
                            user = {"id": "current", "role": "user", "parts": [{"type": "text", "text": "Current message exactly once."}], "metadata": None, "created_at": "2026-11-02T00:00:00Z"}
                            def message(value):
                                return ChatMessageDTO(**value, metadata_decode_error=False, history_final_text=None, history_process_available=False, history_projection_version=None)
                            bound = ChatThreadDTO(id="original-thread", user_id="1", title=None, deck_id=None, voice_id=None, claude_session_id=sid, agent_contract_version=_AGENT_RUNTIME_CONTRACT_VERSION, created_at=None, updated_at=None)
                            class Persistence(AdminAgentTurnPersistence):
                                saved = None
                                def continuation_claim(self, **kwargs):
                                    events.append("claim")
                                    self_outer.assertTrue(list((cwd / ".claude-home/projects").glob("*/*.jsonl")))
                                    return SimpleNamespace(dispatch_turn_id=kwargs["input_dto"].dispatch_turn_id, revision=1)
                                def continuation_progress(self, **kwargs):
                                    value = kwargs["input_dto"]
                                    events.append(value.action)
                                    return SimpleNamespace(dispatch_turn_id=value.dispatch_turn_id, revision=value.expected_revision + 1)
                                def continuation_snapshot(self, **kwargs):
                                    return Snapshot(thread=bound, messages=[message(v) for v in saved_history] + ([message(user), self.saved] if self.saved else []), history_digest=("f" if self.saved else "e") * 64)
                                def list_queued_inputs(self, **kwargs):
                                    self_outer.assertEqual(kwargs, {"actor_id": "1", "thread_id": "original-thread"})
                                    events.append("read_input_receipts")
                                    return [SimpleNamespace(message_id="failed-input", status="failed", dispatch_turn_id="prior-turn")]
                                def persist_user(self, **kwargs):
                                    raise AssertionError("The atomic claim owns input persistence")
                                def persist_assistant(self, **kwargs):
                                    events.append("assistant_saved")
                                    self.saved = message({"id":kwargs["message_id"], "role":"assistant", "parts":kwargs["parts"], "metadata":kwargs["metadata"], "created_at":"2026-11-02T00:00:01Z"})
                                def update_session(self, **kwargs):
                                    self_outer.assertEqual(kwargs["session_id"], sid)
                            self_outer = self
                            persistence = Persistence()
                            state = AgentRunState(session_id="original-thread")
                            state.current_turn_id = str(uuid4())
                            options = AgentRunOptions(thread_id=sid, resume=True, require_existing_session=True, model="fixture-model", user_message="Current message exactly once.", cwd=str(cwd), claude_tmp_workspace=str(cwd), claude_config_home=home, max_turns=3, user_sdk_env={"ANTHROPIC_BASE_URL": env["ANTHROPIC_BASE_URL"], "ANTHROPIC_AUTH_TOKEN": env["ANTHROPIC_AUTH_TOKEN"]})
                            execution = _TurnExecution(request=ClaudeAgentRunRequest(user_id="1",thread_id="original-thread",message_id="current",message_parts=user["parts"],admin_turn_persistence=persistence),state=state,runner=ClaudeAgentRunner(),run_options=options,turn_context=_TurnContext(queue=asyncio.Queue(),confirmation_store=ToolConfirmationStore()),resume_existing_session={"claude_session_id":sid})
                            # Use a separate root lock: this caller releases its qualification lock first.
                            lease.close()
                            asyncio.run(ClaudeAgentService().execute_session(execution))
                            self.assertTrue(execution.user_response_committed)
                            self.assertEqual(events, (["read_input_receipts"] if ended or dream else []) + ["claim", "arm_query", "assistant_saved", "complete"])
                            # An existing pre-upgrade transcript has no Ink marker.
                            # Reuse the real Runtime bytes through its UI projection.
                            lease = ResumeTranscriptLease(thread_id="original-thread", session_id=sid, cwd=str(cwd), config_home=home, lock_root=str(cwd))
                            target = next((cwd / ".claude-home/projects").glob("*/*.jsonl"))
                            target.with_name(target.name + ".ink-continuation.json").unlink()
                            latest = persistence.continuation_snapshot()
                            lease.prepare([item.model_dump() for item in latest.messages], latest.history_digest)
                            result = SimpleNamespace(success=True,error=None,session_id=sid,full_text="cross-platform fixture complete")
                        else:
                            result = asyncio.run(run())
                        self.assertTrue(result.success, str(result.error))
                        self.assertEqual(result.session_id, sid)
                        lease.checkpoint("completed-fixture")
                        self.assertEqual(result.full_text, "cross-platform fixture complete")
                        self.assertTrue(requests)
                        first = json.dumps(requests[0].get("messages"))
                        self.assertIn("cobalt-seven", first)
                        if stopped_text:
                            self.assertIn("Saved partial response.", first)
                        if ended:
                            self.assertIn("notion_fixture", first)
                            self.assertIn("fixture second result", first)
                        if ended or dream:
                            self.assertIn("Historical failed input.", first)
                            self.assertEqual(len(requests), 1)
                        self.assertEqual(first.count("Current message exactly once."), 1)
                        self.assertFalse((cwd / "historical-tool-must-not-run").exists())
                        self.assertEqual((original / "keep.txt").read_text(), "original mobile file")
                        print({"same_session_id": True, "restored_history": True, "current_message_once": True, "historical_tools_replayed": False, "fake_provider_requests": len(requests)})
                    finally:
                        lease.close()
        finally:
            server.shutdown()
            server.server_close()
            worker.join(timeout=5)
