# [Sync] 2026-12-19: consume bounded search pages with precise update cursors and optional SQL scores.
# [Sync] 2026-09-27: project owner-filtered task-session source/created navigation DTOs.
# [Sync] 2026-09-27: project strict independent task-session create/get/launch DTOs.
# [Sync] 2026-09-26: project strict queued input statuses, revisions and text previews.
# [Sync] 2026-09-15: share the existing present-fields serializer for optional Editor/Voice wire DTOs.
# [Input] Admin chatThreadDto.ts closed wire projections and the shared final-history validator.
# [Output] Strict Thread/message DTOs, preserving ISO microseconds and decimal canonical IDs.
# [Pos] Chat domain consumer schema boundary; no ORM row, SQL or runtime state machine.
# [Sync] 2026-09-14: consume the 14 published-shape candidates without changing Dream public response projection.

from __future__ import annotations

from datetime import datetime
from math import ceil
import re
from typing import Annotated, Literal

from pydantic import ConfigDict, Field, JsonValue, field_validator, model_serializer, model_validator

from chat_message_projection import validate_chat_history_final_projection
from .models import CanonicalUserId, PrincipalDTO, StrictDTO

EntityId = Annotated[str, Field(min_length=1)]
PositiveSafeInteger = Annotated[int, Field(ge=1, le=9_007_199_254_740_991)]
NonnegativeSafeInteger = Annotated[int, Field(ge=0, le=9_007_199_254_740_991)]


class ChatStrictDTO(StrictDTO):
    model_config = ConfigDict(allow_inf_nan=False)


class PresentFieldsDTO(ChatStrictDTO):
    @model_serializer(mode="wrap")
    def serialize_present_fields(self, handler):
        # Optional wire fields are omitted; an explicitly supplied null is
        # retained when allowed by that domain's field declaration.
        return {key: value for key, value in handler(self).items() if key in self.model_fields_set}


def validate_timestamp_text(value: str | None) -> str | None:
    if value is None:
        return None
    if re.fullmatch(r"[0-9]{4}-[0-9]{2}-[0-9]{2}T[0-9]{2}:[0-9]{2}(?::[0-9]{2}(?:\.[0-9]+)?)?(?:Z|[+-][0-9]{2}:[0-9]{2})", value) is None:
        raise ValueError("Timestamp must be an ISO string with a timezone")
    try:
        parsed = datetime.fromisoformat(value.replace("Z", "+00:00"))
    except ValueError:
        raise ValueError("Timestamp is invalid") from None
    if parsed.tzinfo is None or parsed.utcoffset() is None:
        raise ValueError("Timestamp must have a timezone")
    return value


class ChatThreadSummaryDTO(ChatStrictDTO):
    id: EntityId
    title: str | None
    deck_id: str | None
    voice_id: str | None
    created_at: str | None
    updated_at: str | None
    _timestamps = field_validator("created_at", "updated_at")(validate_timestamp_text)


class ChatThreadDTO(ChatThreadSummaryDTO):
    user_id: CanonicalUserId
    claude_session_id: str | None
    agent_contract_version: str | None

    @field_validator("user_id")
    @classmethod
    def validate_user_id(cls, value: str) -> str:
        return PrincipalDTO.validate_canonical_id(value)


THREAD_SEARCH_PAGE_SIZE = 100
THREAD_SEARCH_FUZZY_CHARS = 8192
THREAD_SEARCH_TEXT_BUDGET = 128 * 1024
THREAD_SEARCH_EXCERPT_CHARS = 512


def thread_search_page_size(query: str, min_score: float) -> int:
    """Reserve space for JSON escaping and summaries in the Admin response budget."""
    # 2 * len(query) / (len(query) + len(text)) bounds character similarity.
    width = THREAD_SEARCH_FUZZY_CHARS
    if min_score:
        upper = len(query) * (2 - min_score) / min_score
        width = ceil(min(width, upper))
    return min(THREAD_SEARCH_PAGE_SIZE, THREAD_SEARCH_TEXT_BUDGET // max(width, THREAD_SEARCH_EXCERPT_CHARS))


class ChatThreadSearchItemDTO(ChatThreadSummaryDTO):
    messages_text: str = Field(max_length=THREAD_SEARCH_TEXT_BUDGET)
    message_score: float | None = Field(ge=0, le=1)
    more_text: bool


class ChatMessageDTO(ChatStrictDTO):
    id: EntityId
    role: Literal["user", "assistant"]
    parts: list[JsonValue]
    metadata: dict[str, JsonValue] | None
    metadata_decode_error: bool
    created_at: str | None
    history_final_text: str | None
    history_process_available: bool
    history_projection_version: Literal[1] | None
    _timestamp = field_validator("created_at")(validate_timestamp_text)

    @field_validator("history_projection_version", mode="before")
    @classmethod
    def require_integer_projection_version(cls, value):
        if value is not None and type(value) is not int:
            raise ValueError("History projection version must be an integer")
        return value


class ThreadCreateInputDTO(ChatStrictDTO):
    deck_id: str | None
    voice_id: str | None
    title: str | None

    @model_validator(mode="after")
    def require_voice_deck(self) -> ThreadCreateInputDTO:
        if self.voice_id is not None and self.deck_id is None:
            raise ValueError("A selected Voice requires its Deck")
        return self


class ThreadIdInputDTO(ChatStrictDTO):
    thread_id: EntityId


class ThreadListInputDTO(ChatStrictDTO):
    deck_id: str | None
    limit: PositiveSafeInteger | None
    offset: NonnegativeSafeInteger


class ThreadSearchBeforeDTO(PresentFieldsDTO):
    id: EntityId
    updated_at: str | None
    text_offset: PositiveSafeInteger | None = None
    _timestamp = field_validator("updated_at")(validate_timestamp_text)


class ThreadSearchInputDTO(ChatStrictDTO):
    deck_id: str | None
    query: str = Field(pattern=r"^[^\x00]*$")
    search_scope: Literal["all", "messages", "title"]
    min_score: float = Field(ge=0, le=1)
    limit: int = Field(ge=1, le=THREAD_SEARCH_PAGE_SIZE)
    before: ThreadSearchBeforeDTO | None


class ThreadBindDeckInputDTO(ThreadIdInputDTO):
    deck_id: EntityId


class ThreadSelectVoiceInputDTO(ThreadBindDeckInputDTO):
    voice_id: EntityId
    expected_voice_id: str | None


class ThreadTitleInputDTO(ThreadIdInputDTO):
    title: str


class ThreadSessionInputDTO(ThreadIdInputDTO):
    claude_session_id: EntityId
    agent_contract_version: EntityId


class MessagePersistInputDTO(ThreadIdInputDTO):
    message_id: EntityId
    role: Literal["user", "assistant"]
    parts: list[JsonValue]
    metadata: dict[str, JsonValue] | None
    history_final_text: str | None
    history_process_available: bool
    history_projection_version: Literal[1] | None

    @field_validator("history_projection_version", mode="before")
    @classmethod
    def require_integer_projection_version(cls, value):
        if value is not None and type(value) is not int:
            raise ValueError("History projection version must be an integer")
        return value

    @model_validator(mode="after")
    def require_final_projection(self) -> MessagePersistInputDTO:
        validate_chat_history_final_projection(
            role=self.role, parts=self.parts, metadata=self.metadata,
            history_final_text=self.history_final_text,
            history_process_available=self.history_process_available,
            history_projection_version=self.history_projection_version,
        )
        return self


class MessageBeforeDTO(ChatStrictDTO):
    id: EntityId
    created_at: str | None
    _timestamp = field_validator("created_at")(validate_timestamp_text)


class MessagePageInputDTO(ThreadIdInputDTO):
    limit: int = Field(ge=1, le=100)
    before: MessageBeforeDTO | None


class MessageDetailInputDTO(ThreadIdInputDTO):
    message_id: EntityId


QueueStatus = Literal["queued", "selected", "dispatching", "consumed", "cancelled", "failed", "state_unknown"]


class QueueEntryDTO(ChatStrictDTO):
    message_id: EntityId
    thread_id: EntityId
    queue_sequence: Annotated[str, Field(pattern=r"^[1-9][0-9]{0,18}$")]
    status: QueueStatus
    revision: PositiveSafeInteger
    dispatch_turn_id: str | None
    created_at: str
    text: str
    _timestamp = field_validator("created_at")(validate_timestamp_text)


class QueueEnqueueInputDTO(ThreadIdInputDTO):
    message_id: EntityId
    parts_json: str
    metadata_json: str | None
    title_candidate: str


class QueueTransitionInputDTO(ThreadIdInputDTO):
    message_id: EntityId
    expected_revision: PositiveSafeInteger
    action: Literal["select", "claim", "consume", "cancel", "fail", "mark_unknown"]
    dispatch_turn_id: str | None


class QueueEntryResultDTO(ChatStrictDTO):
    entry: QueueEntryDTO


class QueueListResultDTO(ChatStrictDTO):
    entries: list[QueueEntryDTO]


class TaskSessionDTO(ChatStrictDTO):
    task_id: EntityId
    source_thread_id: EntityId
    thread_id: EntityId
    title: str
    initial_message_id: EntityId
    initial_message: str
    launch_status: Literal["pending", "starting", "failed"]
    launch_error_code: str | None
    created_at: str
    _timestamp = field_validator("created_at")(validate_timestamp_text)


class TaskSessionCreateInputDTO(ChatStrictDTO):
    source_thread_id: EntityId
    request_key: EntityId
    title: str = Field(min_length=1)
    initial_message: str = Field(min_length=1)
    source_message_id: EntityId | None
    expected_revision: PositiveSafeInteger | None

    @model_validator(mode="after")
    def require_source_pair(self):
        if (self.source_message_id is None) != (self.expected_revision is None):
            raise ValueError("Source message and revision must appear together")
        return self


class TaskSessionGetInputDTO(ChatStrictDTO):
    source_thread_id: EntityId
    task_id: EntityId


class TaskSessionLaunchInputDTO(TaskSessionGetInputDTO):
    action: Literal["claim", "fail"]
    error_code: str | None

    @model_validator(mode="after")
    def require_error_shape(self):
        if (self.action == "claim") != (self.error_code is None):
            raise ValueError("Launch error code does not match action")
        return self


class TaskSessionResultDTO(ChatStrictDTO):
    task: TaskSessionDTO | None


class TaskSessionLaunchResultDTO(ChatStrictDTO):
    task: TaskSessionDTO
    changed: bool


class TaskSessionLinkDTO(ChatStrictDTO):
    task_id: EntityId
    source_thread_id: EntityId
    thread_id: EntityId
    title: str
    launch_status: Literal["pending", "starting", "failed"]
    launch_error_code: str | None
    created_at: str
    _timestamp = field_validator("created_at")(validate_timestamp_text)


class TaskSessionSourceLinkDTO(TaskSessionLinkDTO):
    source_title: str | None


class TaskSessionLinksResultDTO(ChatStrictDTO):
    source: TaskSessionSourceLinkDTO | None
    created: list[TaskSessionLinkDTO]


class ThreadResultDTO(ChatStrictDTO):
    thread: ChatThreadDTO | None


class ThreadCreateResultDTO(ChatStrictDTO):
    thread_id: EntityId
    deck_id: str | None
    voice_id: str | None


class ThreadListResultDTO(ChatStrictDTO):
    threads: list[ChatThreadSummaryDTO]


class ThreadSearchResultDTO(ChatStrictDTO):
    threads: list[ChatThreadSearchItemDTO] = Field(max_length=THREAD_SEARCH_PAGE_SIZE)
    has_more: bool

    @model_validator(mode="after")
    def validate_progress(self) -> ThreadSearchResultDTO:
        if self.has_more and not self.threads:
            raise ValueError("Missing search cursor")
        return self


class ChangedResultDTO(ChatStrictDTO):
    changed: bool


class MessagePersistResultDTO(ChatStrictDTO):
    message_id: EntityId


class MessageListResultDTO(ChatStrictDTO):
    messages: list[ChatMessageDTO]


class MessagePageResultDTO(MessageListResultDTO):
    has_more: bool
    latest_message_id: EntityId | None


class MessageDetailResultDTO(ChatStrictDTO):
    message: ChatMessageDTO | None


class LatestMessageResultDTO(ChatStrictDTO):
    message_id: EntityId | None
