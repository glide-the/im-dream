# [Input] Logged-in Dream user, typed token settings and the Admin authentication client.
# [Output] Own metadata, one-time issued secret, or the confirmed updated entry.
# [Pos] Personal credentials management requires a normal login on every operation.
# [Sync] 2026-12-26: expose list/create/renew/revoke without accepting caller identity.
from uuid import UUID, uuid4

from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import JSONResponse
from starlette.concurrency import run_in_threadpool

from services.admin_data import personal_tokens as dto
from services.admin_data.errors import AdminDataError
from services.admin_data.request_auth import AdminRequestAuth
from .deps import SafeRequestValidationRoute, get_admin_request_auth, get_current_user

router = APIRouter(prefix="/api/settings/tokens", route_class=SafeRequestValidationRoute)


async def _manage(owner, user, command):
    try:
        result = await run_in_threadpool(owner.client.personal_tokens, command,
                                         access_token=user["_admin_actor"].access_token)
    except AdminDataError as exc:
        raise HTTPException(status_code=exc.status_code, detail=exc.code) from None
    return JSONResponse(result.model_dump(mode="json"), headers={"Cache-Control": "no-store"})


@router.get("")
async def list_tokens(user: dict = Depends(get_current_user),
                      owner: AdminRequestAuth = Depends(get_admin_request_auth)):
    return await _manage(owner, user, dto.ListTokens(request_id=str(uuid4())))


@router.post("")
async def issue_token(body: dto.CreateToken, user: dict = Depends(get_current_user),
                      owner: AdminRequestAuth = Depends(get_admin_request_auth)):
    return await _manage(owner, user, dto.Issue(request_id=str(uuid4()), **body.model_dump()))


@router.post("/{token_id}/renew")
async def renew_token(token_id: UUID, body: dto.Lifetime, user: dict = Depends(get_current_user),
                      owner: AdminRequestAuth = Depends(get_admin_request_auth)):
    return await _manage(owner, user, dto.Renew(request_id=str(uuid4()), id=str(token_id), days=body.days))


@router.post("/{token_id}/revoke")
async def revoke_token(token_id: UUID, user: dict = Depends(get_current_user),
                       owner: AdminRequestAuth = Depends(get_admin_request_auth)):
    return await _manage(owner, user, dto.Revoke(request_id=str(uuid4()), id=str(token_id)))
