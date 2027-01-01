# [Sync] 2027-01-01: Keep confirmation grants open until the Factory settles the input after the stream ends.
# [Input] Registry120 DTO fakes, immutable Workflow Run facts and shared-file projections.
# [Output] Provider-free proof for validation, Admin handoff and same-Thread delivery recovery.
# [Pos] Deterministic confirmation contract/application/coordinator test stage; no database fixture.
# [Sync] 2026-09-16: replace legacy SQLite/SQL tests with Admin DTO boundary coverage.
# [Sync] 2026-10-26: carry the existing current-user gateway owner after exact claim, preserve scope denial and close both owners.
"""Focused tests for the Admin-owned Dream confirmation state machine."""

from __future__ import annotations

import asyncio
from datetime import UTC, datetime
import hashlib
import json
from pathlib import Path
from types import SimpleNamespace
from unittest.mock import MagicMock, Mock, patch

import pytest

from claude_agent.service import ClaudeAgentRunRequest
from models.workflow_run import RunStatus, WorkflowRun
from services.admin_data.story_workspace_confirmation_data import (
    AdminStoryWorkspaceConfirmationTurnOwner,
    StoryWorkspaceConfirmationAckOutputDTO,
    StoryWorkspaceConfirmationClaimOutputDTO,
    StoryWorkspaceConfirmationDispatchDTO,
    StoryWorkspaceConfirmationLeaseOutputDTO,
    StoryWorkspaceConfirmationSubmitOutputDTO,
)
from services.deck.story_workflow_application import DreamConfirmationApplicationService
from services.story_workspace.dream_confirmation_service import (
    StoryWorkspaceDreamConfirmationCoordinator,
    StoryWorkspaceDreamConfirmationDispatch,
    StoryWorkspaceDreamConfirmationError,
    story_workspace_build_dream_confirmation_turn_dispatcher,
    story_workspace_confirmation_command_json,
    story_workspace_dream_confirmation_message_id,
    story_workspace_validate_confirmation_projection,
)
from story_workspace.contracts import (
    StoryWorkspaceDreamConfirmationCommand,
    StoryWorkspaceDreamFilesResponse,
    StoryWorkspaceDreamSourceResponse,
    StoryWorkspaceDreamStage,
    StoryWorkspaceDreamStageResponse,
)


RUN_ID = "run_" + "a" * 32
THREAD_ID = "thread-dream-confirmation"
WORKSPACE_ID = "workspace-dream-confirmation"
ACTOR_ID = "41"
REQUEST_ID = "request-confirmation-1"
CLAIM_ID = "claim-confirmation-1"
NOW = datetime(2026, 8, 4, 12, 0, tzinfo=UTC)


def canonical(value: object) -> str:
    return json.dumps(value, ensure_ascii=False, allow_nan=False,
                      separators=(",", ":"), sort_keys=True)


def make_run() -> WorkflowRun:
    return WorkflowRun(
        workflow_run_id=RUN_ID,
        deck_plugin_id="ink.dream.story-workflow",
        deck_plugin_version="1.0.0",
        workflow_definition_ref="deck://ink.dream/workflow.json",
        deck_runtime_snapshot_id="drs_" + "5" * 32,
        status=RunStatus.RUNNING,
        deck_plugin_manifest_hash="sha256:" + "c" * 64,
        deck_plugin_binding_id="dpb_" + "2" * 32,
        binding_revision=1,
        runtime_plugin_lock_id="rpl_" + "1" * 32,
        runtime_load_receipt_id="rlr_" + "4" * 32,
        workflow_preflight_id="pf_" + "3" * 32,
        agent_session_id="as_" + "6" * 32,
        workspace_id=WORKSPACE_ID,
        idempotency_key="run-key",
        input_hash="sha256:" + "d" * 64,
        semantic_fingerprint="sha256:" + "e" * 64,
        status_version=2,
        created_by=ACTOR_ID,
        created_at=NOW,
        started_at=NOW,
        source_voice_thread_id=THREAD_ID,
    )


def complete_projection(
    *, revisions: tuple[int, int, int] = (2, 3, 4)
) -> StoryWorkspaceDreamFilesResponse:
    source_files = {
        StoryWorkspaceDreamStage.CHARACTERS: "assets/characters/lead.md",
        StoryWorkspaceDreamStage.SCENES: "assets/scenes/opening.md",
        StoryWorkspaceDreamStage.STORYBOARDS: "stories/demo/episodes/EP01/storyboard.yaml",
    }
    titles = {
        StoryWorkspaceDreamStage.CHARACTERS: "人物",
        StoryWorkspaceDreamStage.SCENES: "场景",
        StoryWorkspaceDreamStage.STORYBOARDS: "分镜",
    }
    routes = {
        StoryWorkspaceDreamStage.CHARACTERS: f"/story-workspace/characters?run={RUN_ID}",
        StoryWorkspaceDreamStage.SCENES: f"/story-workspace/scenes?run={RUN_ID}",
        StoryWorkspaceDreamStage.STORYBOARDS: f"/story-workspace/runs/{RUN_ID}/execution",
    }
    stages = {}
    for stage, revision in zip(StoryWorkspaceDreamStage, revisions):
        stages[stage] = StoryWorkspaceDreamStageResponse(
            stage=stage,
            revision=revision,
            source_files=[source_files[stage]],
            page={"title": titles[stage], "entry_route": routes[stage]},
            items=[{
                "entity_id": f"{stage.value}-entity",
                "display_name": stage.value,
                "summary": "summary",
                "source_file": source_files[stage],
                "relations": [],
            }],
        )
    return StoryWorkspaceDreamFilesResponse(
        story_workspace_run_id=RUN_ID,
        thread_id=THREAD_ID,
        source=StoryWorkspaceDreamSourceResponse(
            deck_plugin_binding_id="dpb_" + "2" * 32,
            binding_revision=1,
            deck_plugin_version="1.0.0",
            deck_runtime_snapshot_id="drs_" + "5" * 32,
            runtime_plugin_lock_id="rpl_" + "1" * 32,
        ),
        required_stages=list(StoryWorkspaceDreamStage),
        run_revision=1,
        stages=stages,
        can_confirm=True,
    )


def command(**overrides: object) -> StoryWorkspaceDreamConfirmationCommand:
    body: dict[str, object] = {
        "storyWorkspaceRunId": RUN_ID,
        "threadId": THREAD_ID,
        "baseRevisions": {"characters": 2, "scenes": 3, "storyboards": 4},
        "edits": [{
            "stage": "characters",
            "entityId": "characters-entity",
            "fields": {
                "displayName": "新主角",
                "summary": None,
                "relations": ["scenes-entity"],
            },
        }],
        "idempotencyKey": "swc_test-key",
    }
    body.update(overrides)
    return StoryWorkspaceDreamConfirmationCommand.model_validate(body)


def claimed_dispatch() -> StoryWorkspaceConfirmationDispatchDTO:
    payload = command()
    command_value = payload.model_dump(mode="json", by_alias=True)
    fingerprint = "sha256:" + hashlib.sha256(
        canonical({"actor": ACTOR_ID, "command": command_value}).encode()
    ).hexdigest()
    metadata = {
        "kind": "story-workspace-dream-confirmation",
        "actor": ACTOR_ID,
        "story_workspace_run_id": RUN_ID,
        "thread_id": THREAD_ID,
        "base_revisions": {"characters": 2, "scenes": 3, "storyboards": 4},
        "edit_count": 1,
        "command_fingerprint": fingerprint,
        "idempotency_key": "swc_test-key",
        "request_id": REQUEST_ID,
        "dispatch_status": "dispatching",
        "dispatch_claim_id": CLAIM_ID,
        "dispatch_claim_lease_until": 100.0,
    }
    return StoryWorkspaceConfirmationDispatchDTO(
        thread_id=THREAD_ID,
        actor_id=ACTOR_ID,
        message_id=story_workspace_dream_confirmation_message_id(
            ACTOR_ID, RUN_ID, "swc_test-key"
        ),
        parts_json=canonical([{"type": "text", "text": canonical({
            "kind": "story-workspace-dream-confirmation",
            "instruction": "continue",
            "command": command_value,
        })}]),
        metadata_json=canonical(metadata),
    )


def test_projection_requires_exact_revisions_and_scoped_edit_entities() -> None:
    story_workspace_validate_confirmation_projection(complete_projection(), command())
    with pytest.raises(StoryWorkspaceDreamConfirmationError) as drift:
        story_workspace_validate_confirmation_projection(
            complete_projection(revisions=(3, 3, 4)), command()
        )
    assert (drift.value.code, drift.value.status_code) == ("CONFIG_VERSION_DRIFT", 409)
    with pytest.raises(StoryWorkspaceDreamConfirmationError) as invalid:
        story_workspace_validate_confirmation_projection(
            complete_projection(),
            command(edits=[{
                "stage": "characters", "entityId": "missing-entity",
                "fields": {"displayName": "unknown"},
            }]),
        )
    assert (invalid.value.code, invalid.value.status_code) == (
        "OUTPUT_CONTRACT_INVALID", 422
    )


def test_command_json_is_canonical_and_lossless_for_admin_transport() -> None:
    value = story_workspace_confirmation_command_json(command())
    assert value == canonical(json.loads(value))
    assert json.loads(value)["baseRevisions"]["characters"] == 2
    assert "新主角" in value


class RecordingWorker:
    def __init__(self, dispatch: StoryWorkspaceConfirmationDispatchDTO) -> None:
        self.dispatch = dispatch
        self.claims = []
        self.leases = []
        self.acks = []
        self.owner = AdminStoryWorkspaceConfirmationTurnOwner(
            persistence=RecordingPersistence(),
            workflow=object(),
            deck=object(),
        )

    def claim_turn(self, input_dto, request_id):
        self.claims.append((input_dto, request_id))
        return SimpleNamespace(dispatch=self.dispatch, grant=object())

    def turn_owner(self, claim, request_id):
        assert claim.dispatch == self.dispatch
        assert request_id == REQUEST_ID
        return self.owner

    def lease(self, input_dto, request_id):
        self.leases.append((input_dto, request_id))
        return StoryWorkspaceConfirmationLeaseOutputDTO(
            renewed=True, lease_until=200.0
        )

    def ack(self, input_dto, request_id):
        self.acks.append((input_dto, request_id))
        return StoryWorkspaceConfirmationAckOutputDTO(acked=True)


class RecordingPersistence:
    def __init__(self) -> None:
        self.started = 0
        self.closed = 0

    def start(self) -> None:
        self.started += 1

    def close(self) -> None:
        self.closed += 1


@pytest.mark.asyncio
async def test_coordinator_claims_exact_message_and_acks_after_runtime_completion() -> None:
    raw_dispatch = claimed_dispatch()
    worker = RecordingWorker(raw_dispatch)
    delivered = []

    def dispatcher_factory():
        async def dispatch(thread_id, actor_id, message_id, parts, metadata, owner):
            delivered.append((thread_id, actor_id, message_id, parts, metadata, owner))
            return True
        return dispatch

    coordinator = StoryWorkspaceDreamConfirmationCoordinator(
        worker,
        dispatcher_factory=dispatcher_factory,
        lease_renew_interval_s=60,
        claim_id_factory=lambda: CLAIM_ID,
        request_id_factory=lambda: REQUEST_ID,
    )
    assert coordinator.schedule(
        StoryWorkspaceDreamConfirmationDispatch.from_admin(raw_dispatch)
    )
    await coordinator.wait_for_idle()
    assert worker.claims[0][0].message_id == raw_dispatch.message_id
    assert worker.claims[0][0].claim_id == CLAIM_ID
    assert delivered[0][:3] == (THREAD_ID, ACTOR_ID, raw_dispatch.message_id)
    assert delivered[0][5] is worker.owner
    assert worker.acks[0][0].claim_id == CLAIM_ID


@pytest.mark.asyncio
@pytest.mark.parametrize("outcome", ["completed", "denied", "unclaimed"])
async def test_gateway_owner_is_created_only_after_exact_claim_and_scope_denial_stops_runtime(outcome):
    raw = claimed_dispatch()
    worker = RecordingWorker(raw)
    gateway = RecordingPersistence()
    factory = Mock(return_value=gateway)
    delivered = []
    if outcome == "unclaimed":
        worker.claim_turn = Mock(return_value=None)
    elif outcome == "denied":
        from services.admin_data.errors import AdminDataError
        factory.side_effect = AdminDataError("INSUFFICIENT_SCOPE", 403, REQUEST_ID)

    def dispatcher_factory():
        async def dispatch(thread_id, actor_id, message_id, parts, metadata, owner):
            delivered.append(owner)
            assert owner.persistence is worker.owner.persistence
            assert owner.gateway is gateway
            owner.close()
            return True
        return dispatch

    coordinator = StoryWorkspaceDreamConfirmationCoordinator(
        worker, dispatcher_factory=dispatcher_factory, lease_renew_interval_s=60,
        claim_id_factory=lambda: CLAIM_ID, request_id_factory=lambda: REQUEST_ID,
    )
    coordinator.schedule(StoryWorkspaceDreamConfirmationDispatch.from_admin(raw), gateway_runtime_factory=factory)
    await coordinator.wait_for_idle()
    if outcome == "unclaimed":
        factory.assert_not_called()
    else:
        factory.assert_called_once_with(worker.owner.workflow)
    assert len(delivered) == (1 if outcome == "completed" else 0)
    assert len(worker.acks) == (1 if outcome == "completed" else 0)
    assert worker.owner.persistence.closed == (0 if outcome == "unclaimed" else 1)
    assert gateway.closed == (1 if outcome == "completed" else 0)


def test_confirmation_gateway_close_failure_still_closes_original_persistence():
    persistence = RecordingPersistence()
    gateway = Mock()
    gateway.close.side_effect = RuntimeError("fixture close failure")
    owner = AdminStoryWorkspaceConfirmationTurnOwner(persistence, object(), object(), gateway)
    with pytest.raises(RuntimeError, match="fixture close failure"):
        owner.close()
    assert persistence.closed == 1


@pytest.mark.asyncio
@pytest.mark.parametrize("cancelled", [False, True])
async def test_dispatcher_keeps_prepersisted_confirmation_open_through_queue_settlement(cancelled) -> None:
    loop = asyncio.get_running_loop()
    stream = MagicMock()
    stream.completion = loop.create_future()
    stream.owner_completion = loop.create_future()
    factory = Mock()
    factory.run_streaming.return_value = stream
    dispatcher = story_workspace_build_dream_confirmation_turn_dispatcher(factory)
    parsed = StoryWorkspaceDreamConfirmationDispatch.from_admin(claimed_dispatch())
    persistence = RecordingPersistence()
    gateway = RecordingPersistence()
    owner = AdminStoryWorkspaceConfirmationTurnOwner(
        persistence=persistence,
        workflow=object(),
        deck=object(),
        gateway=gateway,
    )
    # The SSE terminal precedes continuation-progress (complete or fail_after_query).
    stream.completion.set_result(SimpleNamespace(
        saw_message_final=not cancelled, saw_finish=True, finish_reason="stop", cancelled=cancelled,
    ))
    drained = asyncio.Event()

    async def frames():
        yield 'data: [DONE]\n\n'
        drained.set()

    stream.__aiter__.side_effect = frames
    task = dispatcher(parsed.thread_id, parsed.actor_id, parsed.message_id, parsed.parts, parsed.metadata, owner)
    await asyncio.wait_for(drained.wait(), timeout=1)
    try:
        done, _ = await asyncio.wait([task], timeout=0.05)
        assert not done
        assert gateway.closed == persistence.closed == 0
    finally:
        stream.owner_completion.set_result(None)
        completed = await asyncio.wait_for(task, timeout=1)
    assert completed is (not cancelled)
    factory.run_streaming.assert_called_once()
    request = factory.run_streaming.call_args.args[0]
    assert isinstance(request, ClaudeAgentRunRequest)
    assert request.resume is True
    assert request.user_message_pre_persisted is True
    assert request.admin_turn_persistence is persistence
    assert request.admin_workflow_resolution is owner.workflow
    assert request.admin_deck_chat_context is owner.deck
    assert request.admin_gateway_runtime is gateway
    assert gateway.started == 1
    assert gateway.closed == 1
    assert persistence.started == 1
    assert persistence.closed == 1


@pytest.mark.asyncio
async def test_application_reads_projection_twice_then_uses_admin_submit(
    tmp_path: Path,
) -> None:
    workspace = tmp_path / THREAD_ID
    workspace.mkdir()
    reader = Mock()
    reader.workspace_root = workspace.resolve()
    reader.read.side_effect = [complete_projection(), complete_projection()]
    run_data = Mock()
    run_data.read.return_value = make_run().model_dump(mode="json")
    result = StoryWorkspaceConfirmationSubmitOutputDTO(
        message_id=story_workspace_dream_confirmation_message_id(
            ACTOR_ID, RUN_ID, "swc_test-key"
        ),
        story_workspace_run_id=RUN_ID,
        thread_id=THREAD_ID,
        status="accepted",
        replayed=True,
        dispatched=True,
        request_id=REQUEST_ID,
        dispatch=None,
    )
    confirmation_data = Mock()
    confirmation_data.submit_recovering.return_value = result
    coordinator = Mock()
    service = DreamConfirmationApplicationService(
        dream_confirmation_coordinator=coordinator
    )
    with (
        patch.object(service, "_thread_workspace", return_value=workspace),
        patch(
            "services.deck.story_workflow_application.StoryWorkspaceDreamFileReader",
            return_value=reader,
        ),
    ):
        accepted = await service.submit_dream_confirmation(
            RUN_ID,
            command(),
            actor={"actor_id": ACTOR_ID, "workspace_id": WORKSPACE_ID},
            run_data=run_data,
            confirmation_data=confirmation_data,
            access_token="oauth-access-token",
        )
    assert accepted.dispatched is True
    assert reader.read.call_count == 2
    assert confirmation_data.submit_recovering.call_count == 1
    assert coordinator.schedule.call_count == 0
