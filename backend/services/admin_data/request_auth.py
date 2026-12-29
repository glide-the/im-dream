# [Sync] 2026-12-26: bind internal personal grants to one authentication path.
# [Sync] 2026-11-27: 把本轮持久化授权的创建标识交给 Chat 执行端。
# [Sync] 2026-11-16: use client-owned catalog readiness and invalidate only explicit capability failures across all four composition paths.
# [Sync] 2026-11-12: register exact external-share operations; unavailable capabilities fail closed per request.
# [Sync] 2026-11-04: register exact continuation operations.
# [Sync] 2026-10-23: register the five task-scoped Reflections Notion v2 operations in the shared production client.
# [Sync] 2026-10-15: register additive memory artifact/settings contracts.
# [Sync] 2026-10-14: register additive history-page without requiring it for unrelated operations.
# [Sync] 2026-10-10: bind image operation/model ownership and preserve real call identity through original authorization, files and history.
# [Sync] 2026-10-10: request Images only when the authenticated actor already has images:create.
# [Sync] 2026-10-07: register scheduled Chat v3 recurrence, Thread mode and model operations.
# [Sync] 2026-10-07: register frozen Notion ownership operations without changing other domains or delegated authority.
# [Sync] 2026-09-27: register exact task-result operations for optional capability-gated completion handoff.
# [Sync] 2026-09-28: register Admin-owned scheduled Chat definitions and trigger operations without changing ordinary Chat readiness.
# [Sync] 2026-09-27: compose one service-only task-result worker for source Thread continuations.
# [Sync] 2026-09-16: create Admin-owned gateway-cli grants for public Agent turns.
# [Sync] 2026-09-16: register Registry185-191 Story Workspace Artifact operations.
# [Sync] 2026-09-16: register Registry175-184 including service-only builtin reconciliation.
# [Sync] 2026-09-16: register Registry170-174 Deck Plugin control operations.
# [Sync] 2026-09-16: register Registry169 automatic-repair settlement.
# [Sync] 2026-09-16: register Registry148-168 Notion connector data operations.
# [Sync] 2026-09-16: register Registry133 launch replay lookup.
# [Sync] 2026-09-16: register Registry134-147 managed-MCP data operations.
# [Sync] 2026-09-16: register Registry122-126 Deck Plugin binding operations.
# [Sync] 2026-09-16: compose Registry121 confirmation worker with Runtime and Session owner settings.
# [Sync] 2026-09-16: register Registry120 Story confirmation OAuth/background operations.
# [Sync] 2026-09-15: register Registry111 OAuth-only Story Workspace review operations.
# [Sync] 2026-09-15: register the Registry109 standalone Story output operation.
# [Sync] 2026-09-15: register the OAuth-only owner-scoped Preflight read.
# [Sync] 2026-09-15: register the staged OAuth Preflight execute operation.
# [Sync] 2026-09-15: register full Workflow Run read/create/retry OAuth operations.
# [Sync] 2026-09-15: register launch metadata consumers; legacy endpoint wiring remains pending.
# [Sync] 2026-09-15: register nine OAuth-only invitation/friendship operations.
# [Sync] 2026-09-15: register four OAuth-only public Voice operations.
# [Sync] 2026-09-15: register five OAuth-only public Deck mutations.
# [Sync] 2026-09-15: register the OAuth-only owned Deck detail read.
# [Sync] 2026-09-15: register the OAuth-only owned/community Deck list read.
# [Sync] 2026-09-15: construct one OAuth-owned Editor runtime without projecting its credentials to stdio.
# [Sync] 2026-10-13: register additive Reflections content operations separately from Registry99.
# [Sync] 2026-10-28: register the exact deck.catalog read capability alongside unchanged list/detail operations.
# [Input] Server-owned Admin client/verifier and explicit OAuth bearer credentials.
# [Output] Immutable request actors with canonical user IDs and separate typed profile reads.
# [Pos] Request authentication composition; no issuing, renewal, PG or ambient actor context.
# [Sync] 2026-09-15: register five capability-gated public Deck content-version operations.
# [Sync] 2026-09-15: register two OAuth-only user preference operations, separate from system policy.
# [Sync] 2026-09-15: register public refs list/prepare/replace with source-bound local verification.
# [Sync] 2026-09-15: register six typed public Session operations alongside Chat/profile/Workflow consumers.
# [Sync] 2026-09-15: create exact server-persistence purpose grants for immutable Workflow turn bindings.
# [Sync] 2026-09-15: register OAuth-only default Workspace ensure independently of Thread lookup.
# [Sync] 2026-09-15: share the Run operation tuple with the registered public cancel consumer.
# [Sync] 2026-09-15: register fail/envelope consumer types; launch production identity wiring remains pending.
# [Sync] 2026-09-15: provide request-bound Workflow provenance for immutable public Chat turn snapshots.
# [Sync] 2026-09-15: register OAuth and persistence-grant SystemConfig consumers.
# [Sync] 2026-09-15: register the three OAuth-only Reflections section-config operations.
# [Sync] 2026-09-15: derive the turn Session broker transport bounds from Admin HTTP configuration.
# [Sync] 2026-09-15: bind the Registry99 Reflections contract only in the production owner factory.
# [Sync] 2026-09-15: register Registry101 local-data import and first-login completion writes.
# [Sync] 2026-09-15: register Registry103 current-user picture-history reads.
# [Sync] 2026-09-15: register Registry104 default-plugin resolve and three evidence-bound Deck writes.
# [Sync] 2026-09-15: register Registry105 Deck chat-context read for public Chat turns.
# [Sync] 2026-09-15: register Registry107 managed MCP scope for exact Thread/Run grants.
# [Sync] 2026-09-15: register Registry108 atomic Workflow Runtime activation.
# [Sync] 2026-09-14: own production shared request identity/profile connections; full BFF/runtime migration stays active.
from __future__ import annotations

from dataclasses import dataclass, field

from .chat_data import CHAT_OPERATIONS
from .task_session_result_data import TASK_RESULT_OPERATIONS, AdminTaskResultWorkerData
from .scheduled_task_data import SCHEDULED_TASK_OPERATIONS, SCHEDULED_TASK_V2_OPERATIONS, SCHEDULED_TASK_V3_OPERATIONS
from .client import AdminDataClient
from .reflection_analysis_content_data import ANALYSIS_CONTENT_OPERATIONS
from .reflection_notion_scope_data import SCOPE_OPERATIONS
from .memory_data import MEMORY_OPERATIONS
from .reflection_history_data import HISTORY_OPERATIONS
from .config import AdminDataConfig
from .errors import AdminDataError, invalid_response
from .jwt_verifier import AdminJWTVerifier
from .profile_data import AdminProfileData, CURRENT_PROFILE, UserProfileDTO
from .workflow_data import AdminWorkflowData, AdminWorkflowResolution, RESOLVE_WORKFLOW_CONTEXT
from .delegation import AdminDelegationCreator, AdminRuntimeClient, DelegationCreateInputDTO, RuntimeHttpConfig
from .gateway_runtime import AdminGatewayRuntime
from .editor_runtime import AdminEditorRuntime
from .session_projection_broker import SessionProjectionBrokerSettings
from .turn_persistence import AdminTurnPersistence
from .user_message_data import PERSIST_USER_MESSAGE
from .session_data import SESSION_OPERATIONS
from .deck_version_data import DECK_VERSION_OPERATIONS
from .preferences_data import PREFERENCES_OPERATIONS
from .deck_refs_data import DECK_REFS_OPERATIONS
from .social_data import SOCIAL_OPERATIONS
from .voice_data import VOICE_OPERATIONS
from .deck_mutation_data import DECK_MUTATION_OPERATIONS
from .deck_detail_data import READ_DECK_DETAIL
from .deck_list_data import LIST_DECKS, READ_DECK_CATALOG
from .preflight_data import EXECUTE_PREFLIGHT, READ_PREFLIGHT
from .run_data import RUN_OPERATIONS
from .launch_metadata_data import LAUNCH_METADATA_OPERATIONS
from .workspace_data import ENSURE_DEFAULT_WORKSPACE
from .system_config_data import SYSTEM_CONFIG_OPERATIONS
from .image_turn_data import IMAGE_TURN_OPERATIONS
from .external_share_data import EXTERNAL_SHARE_OPERATIONS
from .reflections_config_data import REFLECTIONS_SECTION_CONFIG_OPERATIONS
from .local_data_import import LOCAL_DATA_IMPORT_OPERATIONS
from .picture_history_data import PICTURE_HISTORY_OPERATIONS
from .deck_default_data import DECK_DEFAULT_OPERATIONS
from .deck_chat_context_data import DECK_CHAT_CONTEXT_OPERATIONS
from .deck_workspace_plugins_data import DECK_WORKSPACE_PLUGIN_OPERATIONS
from .workflow_managed_mcp_scope_data import WORKFLOW_MANAGED_MCP_SCOPE_OPERATIONS
from .managed_mcp_data import MANAGED_MCP_OPERATIONS
from .notion_connector_data import NOTION_CONNECTOR_OPERATIONS, NOTION_SYNC_RUN_OPERATIONS
from .workflow_runtime_activation_data import WORKFLOW_RUNTIME_ACTIVATION_OPERATIONS
from .story_workspace_output_data import STORY_WORKSPACE_OUTPUT_OPERATIONS
from .story_workspace_artifact_data import STORY_WORKSPACE_ARTIFACT_OPERATIONS
from .dream_auto_repair_data import DREAM_AUTO_REPAIR_OPERATIONS
from .story_workspace_review_data import STORY_WORKSPACE_REVIEW_OPERATIONS
from .story_workspace_catalog_data import STORY_WORKSPACE_CATALOG_OPERATIONS
from .story_workspace_guidance_data import STORY_WORKSPACE_GUIDANCE_OPERATIONS
from .story_workspace_confirmation_data import (
    STORY_WORKSPACE_CONFIRMATION_OPERATIONS,
    AdminStoryWorkspaceConfirmationWorkerData,
)
from .deck_plugin_binding_data import DECK_PLUGIN_BINDING_OPERATIONS
from .deck_plugin_control_data import DECK_PLUGIN_CONTROL_OPERATIONS
from .claude_plugin_data import (
    CLAUDE_PLUGIN_OPERATIONS,
    AdminClaudePluginBuiltinData,
)
from .reflection_task_data import (
    AdminReflectionsData,
    AdminReflectionsWorkerData,
    FROZEN_REFLECTION_TASK_CONTRACTS,
    ReflectionTaskContracts,
)


@dataclass(frozen=True, slots=True)
class AdminRequestActor:
    subject: str
    canonical_user_id: str
    client_id: str
    scopes: frozenset[str]
    issued_at: int
    expires_at: int
    access_token: str = field(repr=False)

    def current_user_projection(self) -> dict:
        return {
            "user_id": int(self.canonical_user_id),
            "sub": self.subject, "client_id": self.client_id,
            "scopes": self.scopes, "iat": self.issued_at, "exp": self.expires_at,
            "_admin_actor": self,
        }


class AdminRequestAuth:
    """Application-owned connections; each request checks current Admin identity."""

    def __init__(self, config: AdminDataConfig, *, client: AdminDataClient | None = None,
        verifier: AdminJWTVerifier | None = None,
        reflection_task_contracts: ReflectionTaskContracts | None = None) -> None:
        reflection_operations = (
            reflection_task_contracts.operations
            if reflection_task_contracts is not None
            else ()
        )
        self.client = client or AdminDataClient(
            config,
            operations=(
                *CHAT_OPERATIONS,
                *TASK_RESULT_OPERATIONS,
                *SCHEDULED_TASK_OPERATIONS,
                *SCHEDULED_TASK_V2_OPERATIONS,
                *SCHEDULED_TASK_V3_OPERATIONS,
                *SESSION_OPERATIONS,
                *DECK_VERSION_OPERATIONS,
                *PREFERENCES_OPERATIONS,
                *SYSTEM_CONFIG_OPERATIONS,
                *IMAGE_TURN_OPERATIONS,
                *EXTERNAL_SHARE_OPERATIONS,
                *REFLECTIONS_SECTION_CONFIG_OPERATIONS,
                *ANALYSIS_CONTENT_OPERATIONS,
                *SCOPE_OPERATIONS,
                *HISTORY_OPERATIONS,
                *MEMORY_OPERATIONS,
                *LOCAL_DATA_IMPORT_OPERATIONS,
                *PICTURE_HISTORY_OPERATIONS,
                *DECK_DEFAULT_OPERATIONS,
                *DECK_CHAT_CONTEXT_OPERATIONS,
                *DECK_WORKSPACE_PLUGIN_OPERATIONS,
                *WORKFLOW_MANAGED_MCP_SCOPE_OPERATIONS,
                *MANAGED_MCP_OPERATIONS,
                *NOTION_CONNECTOR_OPERATIONS,
                *NOTION_SYNC_RUN_OPERATIONS,
                *WORKFLOW_RUNTIME_ACTIVATION_OPERATIONS,
                *STORY_WORKSPACE_OUTPUT_OPERATIONS,
                *STORY_WORKSPACE_ARTIFACT_OPERATIONS,
                *DREAM_AUTO_REPAIR_OPERATIONS,
                *STORY_WORKSPACE_REVIEW_OPERATIONS,
                *STORY_WORKSPACE_CATALOG_OPERATIONS,
                *STORY_WORKSPACE_GUIDANCE_OPERATIONS,
                *STORY_WORKSPACE_CONFIRMATION_OPERATIONS,
                *DECK_PLUGIN_BINDING_OPERATIONS,
                *DECK_PLUGIN_CONTROL_OPERATIONS,
                *CLAUDE_PLUGIN_OPERATIONS,
                *DECK_REFS_OPERATIONS,
                *SOCIAL_OPERATIONS,
                *VOICE_OPERATIONS,
                *DECK_MUTATION_OPERATIONS,
                *LAUNCH_METADATA_OPERATIONS,
                *RUN_OPERATIONS,
                READ_DECK_DETAIL,
                LIST_DECKS,
                READ_DECK_CATALOG,
                READ_PREFLIGHT,
                EXECUTE_PREFLIGHT,
                ENSURE_DEFAULT_WORKSPACE,
                CURRENT_PROFILE,
                RESOLVE_WORKFLOW_CONTEXT,
                PERSIST_USER_MESSAGE,
                *reflection_operations,
            ),
        )
        self._verifier = verifier or AdminJWTVerifier(config)
        self._owns_client = client is None
        self._owns_verifier = verifier is None
        self._profile = AdminProfileData(self.client)
        self._workflow = AdminWorkflowData(self.client)
        self._delegations = AdminDelegationCreator(self.client)
        self._runtime_http_config = RuntimeHttpConfig.from_server_config(config)
        self._reflection_task_contracts = reflection_task_contracts
        self._session_broker_settings = SessionProjectionBrokerSettings(
            timeout_seconds=self._runtime_http_config.timeout_seconds,
            max_bytes=self._runtime_http_config.max_response_bytes,
        )

    def _ensure_capabilities(self, request_id: str) -> None:
        self.client.capabilities_snapshot(request_id)

    def authenticate_personal(self, token: str, request_id: str, *, required_scopes: frozenset[str]) -> AdminRequestActor:
        from .personal_tokens import Resolve
        resolved = self.client.personal_tokens(
            Resolve(request_id=request_id, write="dream:write" in required_scopes), access_token=token)
        return self._authenticate(resolved.access_token, request_id, required_scopes, personal=True)

    def authenticate(self, access_token: str, request_id: str, *, required_scopes: frozenset[str]) -> AdminRequestActor:
        return self._authenticate(access_token, request_id, required_scopes, personal=False)

    def _authenticate(self, access_token: str, request_id: str, required_scopes: frozenset[str], *, personal: bool) -> AdminRequestActor:
        claims = self._verifier.verify(access_token, required_scopes=required_scopes)
        # A short-lived grant from an internal exchange must never be a login credential.
        if claims.token_id.startswith("dpt:") != personal:
            raise AdminDataError("INVALID_ACCESS_TOKEN", 401, request_id)
        self._ensure_capabilities(request_id)
        principal = self.client.principal(access_token, request_id)
        if (
            principal.subject != claims.subject
            or principal.client_id != claims.client_id
            or frozenset(principal.scopes) != claims.scopes
        ):
            raise invalid_response(request_id)
        return AdminRequestActor(
            claims.subject, principal.canonical_user_id, claims.client_id,
            claims.scopes, claims.issued_at, claims.expires_at, access_token,
        )

    def current_profile(self, actor: AdminRequestActor, request_id: str) -> UserProfileDTO:
        if "dream:read" not in actor.scopes:
            raise AdminDataError("INSUFFICIENT_SCOPE", 403, request_id)
        profile = self._profile.current(request_id, access_token=actor.access_token)
        if profile.id != actor.canonical_user_id:
            raise invalid_response(request_id)
        return profile

    def close(self) -> None:
        try:
            if self._owns_client:
                self.client.close()
        finally:
            if self._owns_verifier:
                self._verifier.close()

    def workflow_context(self, actor: AdminRequestActor, thread_id: str, request_id: str) -> AdminWorkflowResolution:
        if "dream:read" not in actor.scopes:
            raise AdminDataError("INSUFFICIENT_SCOPE", 403, request_id)
        try:
            return self._workflow.resolve(thread_id, request_id, access_token=actor.access_token, canonical_user_id=actor.canonical_user_id)
        except AdminDataError as error:
            self.client.invalidate_capabilities_for(error)
            raise

    def turn_persistence(self, actor: AdminRequestActor, resolution: AdminWorkflowResolution, request_id: str) -> AdminTurnPersistence:
        if not {"dream:read", "dream:write"} <= actor.scopes:
            raise AdminDataError("INSUFFICIENT_SCOPE", 403, request_id)
        context = resolution.context_for(actor_id=actor.canonical_user_id, thread_id=resolution.thread_id)
        requested = DelegationCreateInputDTO(purpose="server-persistence", thread_id=resolution.thread_id,
            run_id=context.workflow_run_id if context is not None else None, editor_session_id=None,
            scopes=["dream:read", "dream:write"])
        try:
            grant = self._delegations.create(requested, access_token=actor.access_token, request_id=request_id)
        except AdminDataError as error:
            self.client.invalidate_capabilities_for(error)
            raise
        return AdminTurnPersistence(
            resolution,
            grant,
            self.client,
            runtime_client_factory=lambda: AdminRuntimeClient(self._runtime_http_config),
            continuation_grant_id=request_id,
            session_broker_settings=self._session_broker_settings,
        )

    def gateway_runtime(
        self,
        actor: AdminRequestActor,
        resolution: AdminWorkflowResolution,
        request_id: str,
    ) -> AdminGatewayRuntime:
        """Create one Admin-issued, entity-bound Gateway credential owner."""

        required = {"messages:create", "messages:count_tokens", "models:list"}
        if not required <= actor.scopes:
            raise AdminDataError("INSUFFICIENT_SCOPE", 403, request_id)
        context = resolution.context_for(
            actor_id=actor.canonical_user_id,
            thread_id=resolution.thread_id,
        )
        requested = DelegationCreateInputDTO(
            purpose="gateway-cli",
            thread_id=resolution.thread_id,
            run_id=context.workflow_run_id if context is not None else None,
            editor_session_id=None,
            scopes=["messages:create", "messages:count_tokens", "models:list"]
            + (["images:create"] if "images:create" in actor.scopes else []),
        )
        try:
            grant = self._delegations.create(
                requested,
                access_token=actor.access_token,
                request_id=request_id,
            )
        except AdminDataError as error:
            self.client.invalidate_capabilities_for(error)
            raise
        return AdminGatewayRuntime(
            grant,
            AdminRuntimeClient(self._runtime_http_config),
        )

    def reflections_data(self) -> AdminReflectionsData:
        contracts = self._reflection_task_contracts
        if contracts is None:
            raise AdminDataError("ADMIN_CAPABILITY_UNAVAILABLE", 503)
        return AdminReflectionsData(self.client, contracts)

    def reflections_worker_data(self) -> AdminReflectionsWorkerData:
        contracts = self._reflection_task_contracts
        if contracts is None:
            raise AdminDataError("ADMIN_CAPABILITY_UNAVAILABLE", 503)
        return AdminReflectionsWorkerData(self.client, contracts)

    @property
    def session_broker_settings(self) -> SessionProjectionBrokerSettings:
        return self._session_broker_settings

    @property
    def runtime_http_config(self) -> RuntimeHttpConfig:
        return self._runtime_http_config

    def story_workspace_confirmation_worker(
        self,
    ) -> AdminStoryWorkspaceConfirmationWorkerData:
        return AdminStoryWorkspaceConfirmationWorkerData(
            self.client,
            runtime_http_config=self._runtime_http_config,
            session_broker_settings=self._session_broker_settings,
        )

    def task_result_worker(self) -> AdminTaskResultWorkerData:
        return AdminTaskResultWorkerData(
            self.client,
            runtime_http_config=self._runtime_http_config,
            session_broker_settings=self._session_broker_settings,
        )

    def claude_plugin_builtin_data(self) -> AdminClaudePluginBuiltinData:
        return AdminClaudePluginBuiltinData(self.client)

    def editor_runtime(self, actor: AdminRequestActor, resolution: AdminWorkflowResolution,
        request_id: str, *, initial_session_id: str | None) -> AdminEditorRuntime:
        if not {"dream:read", "dream:write"} <= actor.scopes:
            raise AdminDataError("INSUFFICIENT_SCOPE", 403, request_id)
        try:
            return AdminEditorRuntime(
                resolution,
                actor_id=actor.canonical_user_id,
                access_token=actor.access_token,
                delegation_creator=self._delegations,
                runtime_http_config=self._runtime_http_config,
                initial_session_id=initial_session_id,
                initial_request_id=request_id,
            )
        except AdminDataError as error:
            self.client.invalidate_capabilities_for(error)
            raise


def create_production_admin_request_auth(
    config: AdminDataConfig,
    *,
    client: AdminDataClient | None = None,
    verifier: AdminJWTVerifier | None = None,
) -> AdminRequestAuth:
    """Compose the server owner with the code-frozen Registry99 Reflections table."""

    return AdminRequestAuth(
        config,
        client=client,
        verifier=verifier,
        reflection_task_contracts=FROZEN_REFLECTION_TASK_CONTRACTS,
    )
