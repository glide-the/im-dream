// [Sync] 2026-12-18: Keep create completion with its originating account, surface and persistent trigger.
// [Sync] 2026-12-18: Restore the launcher's search, filter, scroll and initiating control after preview without persisting navigation state.
// [Sync] 2026-10-29: use shared original related-conversation pagination; endpoints and Web orchestration remain.
// [Sync] 2026-11-19: show the saved catalog before the shared background default repair.
// [Input] Existing Deck/Agent CRUD APIs, PDF-led home, original create defaults, and pre-refactor maintenance editor.
// [Output] Resilient Deck home/Work manager with Deck preview, create-first editing, and related Chat cleanup.
// [Pos] Deck manager orchestration node in frontend/app/_dream/components.
// [Sync] 2026-10-27: filter RN-excluded Dream presentation before rendering existing Deck panels.
// [Sync] 2026-08-16: restore the pre-01a00576 Deck maintenance scope without restoring its superseded page modes.
// [Sync] 2026-08-16: propagate form mutation failures so content-version state refreshes only after durable writes.
// [Sync] 2026-08-17: keep published-clean home visibility separate from Settings / Work full inventory without duplicating APIs.
// [Sync] 2026-08-17: orchestrate Deck-scoped Chat history reads/deletes for the Work More menu.
// [Sync] 2026-08-17: route Deck home clicks through a read-only preview before maintenance editing.
// [Sync] 2026-08-17: dispatch preview examples by server-owned Agent type: Chat drafts stay in Chat,
//                    while Dream examples reuse the production Dream launcher and open its workbench.
import { useCallback, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  createDeck,
  createVoice,
  deleteDeck,
  deleteVoice,
  listDecksWithVoices,
  reconcileDefaultDeckPlugin,
  syncDeck,
  updateDeck,
  updateVoice,
  type Deck,
  type Voice,
} from '../api/voiceApi';
import { updateDeckAgentType, type DeckAgentType } from '../api/deckPluginApi';
import { deleteChatThread, listChatThreads } from '../api/chatHistoryApi';
import { DEFAULT_DECK_CREATE_VISUAL,DECK_RELATED_THREADS_PAGE_SIZE } from '../constants/deck';
import type { ActiveChatVoice } from '../lib/chat-schema';
import { getBrowserCsrfToken } from '../lib/browserSession';
import {
  storyWorkspaceDreamRunPath,
  useStoryWorkspaceDreamLaunch,
} from '../hooks/story-workspace/useStoryWorkspaceDreamLaunch';
import DeckEditorModal from './DeckEditorModal';
import { isSystemDeckDisplay } from './deck/deckPresentation';
import { DeckLaunchPanel, DeckPreviewPanel, DeckSettingsPanel, type DeckLaunchPosition } from './deck/DeckManagerPanels';
import {isReactNativeHost} from '../platform/mobileHost';

interface Props {
  onUpdate?: () => void;
  onChatWithDeck?: (deckId: string, voiceInfo: ActiveChatVoice, input?: string) => void;
  onOpenSettings?: () => void;
  surface?: 'launcher' | 'settings';
}

function getErrorMessage(error: unknown, fallback: string): string {
  return error instanceof Error && error.message ? error.message : fallback;
}

export default function DeckManager({
  onUpdate,
  onChatWithDeck,
  onOpenSettings = () => undefined,
  surface = 'launcher',
}: Props) {
  const { t } = useTranslation();
  const [decks, setDecks] = useState<Deck[]>([]);
  const [loading, setLoading] = useState(true);
  const [preparingDefaults, setPreparingDefaults] = useState(false);
  const [loadRevision, setLoadRevision] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [refreshingDecks, setRefreshingDecks] = useState(false);
  const [refreshError, setRefreshError] = useState<string | null>(null);
  const [operationError, setOperationError] = useState<string | null>(null);
  const [busyDeckId, setBusyDeckId] = useState<string | null>(null);
  const [launchPosition, setLaunchPosition] = useState<DeckLaunchPosition>();
  const [previewDeckId, setPreviewDeckId] = useState<string | null>(null);
  const [previewLaunchError, setPreviewLaunchError] = useState<string | null>(null);
  const [activeDeckId, setActiveDeckId] = useState<string | null>(null);
  const [creatingDeck, setCreatingDeck] = useState(false);
  const [creatingVoice, setCreatingVoice] = useState<string | null>(null);
  const [selectedVoiceByDeck, setSelectedVoiceByDeck] = useState<Record<string, string | null>>({});
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const previewDreamLaunch = useStoryWorkspaceDreamLaunch();
  const requestScope = getBrowserCsrfToken();

  const loadDecks = useCallback(async (
    options: { initial?: boolean; preserveScroll?: boolean; isCurrent?: () => boolean } = {},
  ) => {
    const isCurrent = options.isCurrent ?? (() => requestScope === getBrowserCsrfToken());
    const savedScrollTop = options.preserveScroll && scrollContainerRef.current
      ? scrollContainerRef.current.scrollTop
      : 0;

    try {
      if (options.initial) setLoading(true);
      const decksWithVoices = await listDecksWithVoices();
      if (!isCurrent()) return;
      setDecks(decksWithVoices.filter(deck => !isReactNativeHost() || deck.agent_type !== 'dream'));
      setError(null);
      setRefreshError(null);

      if (options.preserveScroll && scrollContainerRef.current) {
        requestAnimationFrame(() => {
          if (isCurrent()) scrollContainerRef.current?.scrollTo({ top: savedScrollTop });
        });
      }
    } catch (loadError) {
      if (!isCurrent()) return;
      const message = getErrorMessage(loadError, t('deck.messages.loadFailed'));
      if (options.initial) setError(message);
      else setRefreshError(message);
      throw loadError;
    } finally {
      if (options.initial && isCurrent()) setLoading(false);
    }
  }, [requestScope, t]);

  useEffect(() => {
    let mounted = true;
    const isCurrent = () => mounted && requestScope === getBrowserCsrfToken();
    setPreparingDefaults(false);
    void loadDecks({ initial: true, isCurrent }).then(async () => {
      if (!isCurrent()) return;
      setPreparingDefaults(true);
      try {
        const result = await reconcileDefaultDeckPlugin();
        if (isCurrent() && result.reconciled) await loadDecks({ preserveScroll: true, isCurrent });
      } catch (cause) {
        if (isCurrent()) console.warn('Background default Kastention reconciliation failed.', cause);
      } finally {
        if (isCurrent()) setPreparingDefaults(false);
      }
    }).catch(() => undefined);
    return () => { mounted = false; };
  }, [loadDecks, loadRevision, requestScope]);

  useEffect(() => {
    setSelectedVoiceByDeck((previous) => {
      let changed = false;
      const next = { ...previous };
      decks.forEach((deck) => {
        const voiceIds = (deck.voices || []).filter((voice) => voice.enabled).map((voice) => voice.id);
        const currentSelection = next[deck.id];
        if (voiceIds.length === 0) {
          if (currentSelection !== null) {
            next[deck.id] = null;
            changed = true;
          }
        } else if (!currentSelection || !voiceIds.includes(currentSelection)) {
          next[deck.id] = voiceIds[0];
          changed = true;
        }
      });
      return changed ? next : previous;
    });
  }, [decks]);

  async function refreshAfterMutation() {
    if (requestScope !== getBrowserCsrfToken()) return;
    await loadDecks({ preserveScroll: true });
    if (requestScope === getBrowserCsrfToken()) onUpdate?.();
  }

  async function handleCreateDeck() {
    if (creatingDeck || requestScope !== getBrowserCsrfToken()) return;
    const trigger = scrollContainerRef.current?.querySelector<HTMLButtonElement>('.deck-manager-create-action');
    setCreatingDeck(true);
    setOperationError(null);
    try {
      const created = await createDeck({
        name: t('deck.defaults.newName'),
        description: t('deck.defaults.newDescription'),
        ...DEFAULT_DECK_CREATE_VISUAL,
      });
      await refreshAfterMutation();
      if (!trigger?.isConnected || requestScope !== getBrowserCsrfToken()) return;
      trigger.focus({ preventScroll: true });
      if (document.activeElement === trigger) setActiveDeckId(created.deck_id);
    } catch (createError) {
      if (requestScope !== getBrowserCsrfToken()) return;
      setOperationError(getErrorMessage(createError, t('deck.messages.createFailed')));
    } finally {
      setCreatingDeck(false);
    }
  }

  async function handleUpdateDeck(deckId: string, data: Partial<Deck>) {
    setBusyDeckId(deckId);
    setOperationError(null);
    try {
      await updateDeck(deckId, data);
      await refreshAfterMutation();
    } catch (updateError) {
      const message = getErrorMessage(updateError, t('deck.messages.updateFailed'));
      setOperationError(message);
      throw new Error(message);
    } finally {
      setBusyDeckId(null);
    }
  }

  async function handleUpdateAgentType(
    deckId: string,
    agentType: DeckAgentType,
    expectedBindingRevision: number,
  ): Promise<number> {
    const saved = await updateDeckAgentType(deckId, agentType, expectedBindingRevision);
    setDecks((current) => current.map((deck) => deck.id === deckId ? {
      ...deck,
      agent_type: saved.agent_type,
      agent_type_revision: saved.binding_revision,
    } : deck));
    onUpdate?.();
    return saved.binding_revision;
  }

  async function handleAddVoice(deckId: string) {
    setCreatingVoice(deckId);
    setOperationError(null);
    try {
      const { voice_id: voiceId } = await createVoice({
        deck_id: deckId,
        name: 'New Voice',
        system_prompt: 'You are a helpful assistant.',
        icon: 'brain',
        color: 'blue',
      });
      setSelectedVoiceByDeck((previous) => ({ ...previous, [deckId]: voiceId }));
      await refreshAfterMutation();
    } catch (createError) {
      const message = getErrorMessage(createError, t('deck.messages.createAgentFailed'));
      setOperationError(message);
      throw new Error(message);
    } finally {
      setCreatingVoice(null);
    }
  }

  async function handleUpdateVoice(voiceId: string, data: Partial<Voice>) {
    setOperationError(null);
    try {
      await updateVoice(voiceId, data);
      await refreshAfterMutation();
    } catch (updateError) {
      const message = getErrorMessage(updateError, t('deck.messages.updateAgentFailed'));
      setOperationError(message);
      throw new Error(message);
    }
  }

  async function handleToggleVoice(voiceId: string, currentEnabled: boolean) {
    await handleUpdateVoice(voiceId, { enabled: !currentEnabled });
  }

  async function handleDeleteVoice(voiceId: string) {
    if (!confirm(t('deck.confirm.deleteAgent'))) return;
    setOperationError(null);
    try {
      await deleteVoice(voiceId);
      await refreshAfterMutation();
    } catch (deleteError) {
      const message = getErrorMessage(deleteError, t('deck.messages.deleteAgentFailed'));
      setOperationError(message);
      throw new Error(message);
    }
  }

  async function handleToggleDeck(deckId: string, currentEnabled: boolean) {
    setBusyDeckId(deckId);
    setOperationError(null);
    try {
      await updateDeck(deckId, { enabled: !currentEnabled });
      await refreshAfterMutation();
    } catch (toggleError) {
      setOperationError(getErrorMessage(toggleError, t('deck.messages.toggleFailed')));
    } finally {
      setBusyDeckId(null);
    }
  }

  async function handleDeleteDeck(deckId: string) {
    if (!confirm(t('deck.confirm.delete'))) return;
    setBusyDeckId(deckId);
    setOperationError(null);
    try {
      await deleteDeck(deckId);
      if (activeDeckId === deckId) setActiveDeckId(null);
      await refreshAfterMutation();
    } catch (deleteError) {
      setOperationError(getErrorMessage(deleteError, t('deck.messages.deleteFailed')));
    } finally {
      setBusyDeckId(null);
    }
  }

  const handleLoadRelatedThreads = useCallback((deckId: string, offset: number) => (
    listChatThreads({ deckId, limit: DECK_RELATED_THREADS_PAGE_SIZE, offset })
  ), []);

  const handleDeleteRelatedThread = useCallback(async (threadId: string) => {
    await deleteChatThread(threadId);
  }, []);

  async function handleSyncDeck(deckId: string) {
    if (!confirm(t('deck.confirm.sync'))) return;
    setBusyDeckId(deckId);
    setOperationError(null);
    try {
      await syncDeck(deckId);
      await refreshAfterMutation();
    } catch (syncError) {
      setOperationError(getErrorMessage(syncError, t('deck.messages.syncFailed')));
    } finally {
      setBusyDeckId(null);
    }
  }

  async function handleRefreshDecks() {
    setRefreshingDecks(true);
    setRefreshError(null);
    try {
      await loadDecks({ preserveScroll: true });
    } catch {
      // `loadDecks` keeps the last successful list visible and owns the recoverable error copy.
    } finally {
      setRefreshingDecks(false);
    }
  }

  if (loading || (decks.length === 0 && preparingDefaults && !error)) {
    return (
      <div className="deck-manager-status" aria-live="polite">
        <span className="deck-manager-status__spinner" aria-hidden="true" />
        {t('deck.loading')}
      </div>
    );
  }

  if (error) {
    return (
      <div className="deck-manager-status" role="alert">
        <span>{error}</span>
        <button
          className="deck-manager-primary-action deck-manager-primary-action--compact"
          onClick={() => setLoadRevision(value => value + 1)}
          type="button"
        >
          {t('deck.actions.retry')}
        </button>
      </div>
    );
  }

  const activeDeck = decks.find((deck) => deck.id === activeDeckId) ?? null;
  const previewDeck = decks.find((deck) => deck.id === previewDeckId) ?? null;

  const openDeckPreview = (deckId: string, position: DeckLaunchPosition) => {
    setLaunchPosition(position);
    setPreviewLaunchError(null);
    setPreviewDeckId(deckId);
  };

  const tryDeckFromPreview = async (deckId: string, voice: Voice, input?: string) => {
    const deck = decks.find((candidate) => candidate.id === deckId);
    if (isReactNativeHost() && deck?.agent_type === 'dream') return;
    const goal = input?.trim();
    if (deck?.agent_type === 'dream' && goal) {
      setPreviewLaunchError(null);
      try {
        const accepted = await previewDreamLaunch.start(deckId, voice.id, goal);
        window.history.pushState(
          { inkDreamView: 'story-workspace' },
          '',
          storyWorkspaceDreamRunPath(accepted.workflowRunId),
        );
        window.dispatchEvent(new PopStateEvent('popstate'));
      } catch (launchError) {
        setPreviewLaunchError(getErrorMessage(launchError, t('deck.preview.launchDreamFailed')));
      }
      return;
    }
    onChatWithDeck?.(deckId, {
      id: voice.id,
      name: voice.name,
      icon: voice.icon,
      color: voice.color,
      systemPrompt: voice.system_prompt,
    }, input);
  };

  return (
    <div className={`deck-manager-shell deck-manager-shell--${surface}`}>
      <div className="deck-manager-shell__scroll" ref={scrollContainerRef}>
        <div className="deck-manager-shell__content">
          {surface === 'launcher' && previewDeck ? (
            <DeckPreviewPanel
              deck={previewDeck}
              launchError={previewLaunchError}
              launchingDream={previewDreamLaunch.isLaunching}
              onBack={() => setPreviewDeckId(null)}
              onEditDeck={setActiveDeckId}
              onTryDeck={tryDeckFromPreview}
            />
          ) : surface === 'launcher' ? (
            <DeckLaunchPanel
              position={launchPosition}
              creatingDeck={creatingDeck}
              decks={decks}
              onCreateDeck={() => void handleCreateDeck()}
              onOpenDeck={openDeckPreview}
              onOpenSettings={onOpenSettings}
              onRefreshDecks={() => void handleRefreshDecks()}
              operationError={operationError}
              refreshError={refreshError}
              refreshingDecks={refreshingDecks}
            />
          ) : (
            <DeckSettingsPanel
              busyDeckId={busyDeckId}
              creatingDeck={creatingDeck}
              decks={decks}
              onCreateDeck={() => void handleCreateDeck()}
              onDeleteDeck={(deckId) => void handleDeleteDeck(deckId)}
              onOpenDeck={setActiveDeckId}
              onLoadRelatedThreads={handleLoadRelatedThreads}
              onDeleteRelatedThread={handleDeleteRelatedThread}
              onRefreshDecks={() => void handleRefreshDecks()}
              onSyncDeck={(deckId) => void handleSyncDeck(deckId)}
              onToggleDeck={(deckId, enabled) => void handleToggleDeck(deckId, enabled)}
              operationError={operationError}
              refreshError={refreshError}
              refreshingDecks={refreshingDecks}
            />
          )}
        </div>
      </div>

      {activeDeck && (
        <DeckEditorModal
          creatingVoiceId={creatingVoice}
          deck={activeDeck}
          isSystem={isSystemDeckDisplay(activeDeck)}
          onAddVoice={handleAddVoice}
          onChatWithDeck={onChatWithDeck}
          onClose={() => setActiveDeckId(null)}
          onDeleteVoice={handleDeleteVoice}
          onSelectVoice={(voiceId) => setSelectedVoiceByDeck((previous) => ({
            ...previous,
            [activeDeck.id]: voiceId,
          }))}
          onToggleVoice={handleToggleVoice}
          onUpdateAgentType={handleUpdateAgentType}
          onUpdateDeck={handleUpdateDeck}
          onUpdateVoice={handleUpdateVoice}
          onVersionChanged={refreshAfterMutation}
          selectedVoiceId={selectedVoiceByDeck[activeDeck.id] || activeDeck.voices?.[0]?.id || null}
        />
      )}
    </div>
  );
}
