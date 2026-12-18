# [Sync] 2026-12-18: verify old iOS process ownership and fail closed across identity or revision changes.
# [Input] Original ThreadFactory, native submission owner and a deterministic held runner.
# [Output] Exact acceptance, observer detach and late expiry assertions.
# [Pos] Provider-free technical test. No device, system time grant or Admin database.
import asyncio
from types import SimpleNamespace
from uuid import uuid4

import pytest

from claude_agent.thread_factory import ClaudeAgentRunRequest, ClaudeAgentThreadFactory, NormalizedAgentEvent
from mobile_runtime import ios_chat_submission


class HeldService:
    async def assemble_context(self, request, *, state, bus, runner):
        return SimpleNamespace(dream_context=None, bus=bus)

    async def execute_session(self, execution):
        await execution.bus.publish(NormalizedAgentEvent.create("text-start", {"id": "held"}))
        await asyncio.Event().wait()

    async def mark_auto_repair_failed(self, request):
        pass


@pytest.mark.asyncio
async def test_native_acceptance_detach_and_expiry_are_bound_to_one_turn():
    factory = ClaudeAgentThreadFactory(runner_factory=object)
    factory._service = HeldService()
    factory.start()
    thread = str(uuid4())
    user = "7"

    async def register(message):
        token = str(uuid4())
        await ios_chat_submission.apply_submission({
            "action": "register", "token": token, "threadId": thread, "messageId": message, "owner": user,
        })
        assert ios_chat_submission.resolve_submission(token, "8", thread, message) is None
        binding = ios_chat_submission.resolve_submission(token, user, thread, message)
        assert binding is not None
        assert ios_chat_submission.resolve_submission(token, user, thread, message) is None
        return token, binding

    async def turn(message, binding):
        return factory.run_streaming(ClaudeAgentRunRequest(
            user_id=user, thread_id=thread, message_id=message, native_submission=binding,
        ))

    async def action(name, token):
        return await ios_chat_submission.apply_submission({"action": name, "token": token})

    try:
        early, early_binding = await register("early")
        await action("expire", early)
        stream = await turn("early", early_binding)
        assert [frame async for frame in stream] == []
        assert factory.active_turn_identity(thread, user) == {}

        first, first_binding = await register("first")
        stream = await turn("first", first_binding)
        await asyncio.wait_for(anext(stream), timeout=2)
        await stream.aclose()
        await action("unaccepted", first)  # A reader's disconnect after acceptance.
        assert factory.active_turn_identity(thread, user)["active_message_id"] == "first"
        assert (await action("expire", first))["stop_requested"] is True
        await asyncio.wait_for(stream.owner_completion, timeout=2)

        second, second_binding = await register("second")
        stream = await turn("second", second_binding)
        await asyncio.wait_for(anext(stream), timeout=2)
        assert await action("expire", first) == {}
        assert (await first_binding.stop())["stop_requested"] is False
        assert factory.active_turn_identity(thread, user)["active_message_id"] == "second"
        assert (await factory.stop_thread(thread))["stop_requested"] is True
        await asyncio.wait_for(stream.owner_completion, timeout=2)
        await stream.aclose()
        assert await action("expire", second) == {}
    finally:
        await factory.aclose()


def test_previous_claim_requires_exact_dead_process_actor_and_attempt(tmp_path, monkeypatch):
    monkeypatch.setenv("AGENT_CWD", str(tmp_path / "workspace"))
    thread, turn, owner = str(uuid4()), str(uuid4()), str(uuid4())
    binding = ios_chat_submission._NativeChatSubmission("token", "7", thread, "original")
    binding.turn_id = turn
    entry = SimpleNamespace(thread_id=thread, message_id="original", dispatch_turn_id=turn,
                            status="dispatching", revision=2)
    binding.remember_claim(owner)
    assert ios_chat_submission.previous_dispatch("7", entry) is None
    old_process = ios_chat_submission._process_id
    monkeypatch.setattr(ios_chat_submission, "_process_id", str(uuid4()))
    assert ios_chat_submission.previous_dispatch("7", entry).action == "fail_before_query"
    monkeypatch.setattr(ios_chat_submission, "_process_id", old_process)
    binding.remember_claim(owner, 2)
    monkeypatch.setattr(ios_chat_submission, "_process_id", str(uuid4()))
    assert ios_chat_submission.previous_dispatch("7", entry).action == "fail_before_query"
    entry.revision = 3
    assert ios_chat_submission.previous_dispatch("7", entry).action == "fail_after_query"
    assert ios_chat_submission.previous_dispatch("8", entry) is None
    for changes in ({"thread_id": "another"}, {"message_id": "different"},
                    {"dispatch_turn_id": "other"}, {"status": "consumed"},
                    {"revision": 4}, {"status": "state_unknown"}):
        assert ios_chat_submission.previous_dispatch("7", SimpleNamespace(**(vars(entry) | changes))) is None
    binding.forget_claim()
    assert ios_chat_submission.previous_dispatch("7", entry).owner == owner
    path = ios_chat_submission._claim_path("7", thread)
    assert path.stat().st_mode & 0o777 == 0o600
    path.write_text("{")
    assert ios_chat_submission.previous_dispatch("7", entry) is None
