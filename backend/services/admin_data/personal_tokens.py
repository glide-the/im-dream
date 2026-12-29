# [Input] Verified OAuth owner or restricted personal Bearer, and server-chosen command.
# [Output] Strict Admin DTOs that keep access credentials out of list responses and repr.
# [Pos] Dream personal token contract shared by the resource and settings boundaries.
# [Sync] 2026-12-26: personal token management and per-request authorization.
from typing import Literal
from uuid import UUID

from pydantic import AwareDatetime, Field, field_validator

from .models import RequestDTO, StrictDTO


class Lifetime(StrictDTO):
    days: Literal[7, 30, 90]


class CreateToken(Lifetime):
    label: str = Field(min_length=1, max_length=64)
    permission: Literal["read", "agent"]

    @field_validator("label")
    @classmethod
    def clean_label(cls, label: str) -> str:
        if not label.strip() or not label.isprintable():
            raise ValueError("Invalid label")
        return label.strip()


class Issue(CreateToken, RequestDTO):
    action: Literal["create"] = "create"


class Renew(Lifetime, RequestDTO):
    id: str
    action: Literal["renew"] = "renew"


class Revoke(RequestDTO):
    id: str
    action: Literal["revoke"] = "revoke"


class ListTokens(RequestDTO):
    action: Literal["list"] = "list"


class Resolve(RequestDTO):
    action: Literal["resolve"] = "resolve"
    write: bool


class TokenMetadata(StrictDTO):
    id: UUID
    label: str
    permission: Literal["read", "agent"]
    created_at: AwareDatetime
    expires_at: AwareDatetime
    last_used_at: AwareDatetime | None
    revoked_at: AwareDatetime | None


class TokenList(StrictDTO):
    items: list[TokenMetadata]


class Updated(StrictDTO):
    item: TokenMetadata


class Issued(Updated):
    token: str = Field(pattern=r"^dpt_[A-Za-z0-9_-]{43}$", repr=False)


class Resolved(StrictDTO):
    access_token: str = Field(min_length=1, max_length=16_384, repr=False)


REPLIES = {ListTokens: TokenList, Issue: Issued, Renew: Updated, Revoke: Updated, Resolve: Resolved}

# FastAPI's matched route templates, never prefixes or user-supplied URLs.
PERSONAL_ROUTES = {
    "GET": frozenset({
        "/api/me", "/auth/me", "/api/claude-agent/threads",
        "/api/claude-agent/threads/{thread_id}/messages",
        "/api/claude-agent/threads/{thread_id}/status",
        "/api/claude-agent/threads/{thread_id}/stream",
    }),
    "POST": frozenset({
        "/api/claude-agent", "/api/claude-agent/threads",
        "/api/claude-agent/threads/{thread_id}/inputs",
    }),
}
