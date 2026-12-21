// [Sync] 2026-12-20: Resolve ambiguous diary dates before editing and serialize the first save of each new day.
// [Sync] 2026-12-20: Expose the first resolved diary for this account and engine, ordering later saves after new-day creation.
// [Sync] 2026-12-18: Limit initialization, timezone writes and selection updates to the originating account and editor.
// [Sync] 2026-12-18: Keep manual save feedback in App and apply receipts only to the original editor and session.
// [Input] Auth state, browser timezone, editor engine, session API helpers, and voice preference setters.
// [Output] Provide editor session lifecycle state, persistence helpers, exact persisted-session activation, and current user_session metadata.
// [Pos] session-lifecycle hook in frontend/app/_dream/hooks
// [Sync] 2026-06-01: expose current user_session.labels for the writing view StateChooser.
// [Sync] 2026-06-14: skip one automatic save after remote Agent-write session reload.
// [Sync] 2026-06-14: avoid scheduling auto-save debounce when the editor content signature is unchanged.
// [Sync] 2026-08-13: scope persistence signatures by session id and expose an
//                    immediate pre-Agent persistence barrier for editor snapshots.
// [Sync] 2026-09-01: centralize intentional persisted-note activation so calendar
//                    and Editor completion jumps retain exact session identity.
// [Sync] 2026-09-01: include the Session-owned Writing suggestion Thread in
//                    persistence signatures and saved EditorState snapshots.
// [Sync] 2026-11-01: an optional native Writing Session binding saves the current engine snapshot and rejects selection changes.
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { EditorEngine } from '../engine/EditorEngine';
import { getBrowserCsrfToken } from '../lib/browserSession';
import type { EditorState, TextCell } from '../engine/EditorEngine';
import { STORAGE_KEYS } from '../constants/storageKeys';
import { EDIT_SESSION_AUTO_SAVE_DEBOUNCE_MS } from '../constants/sessionSync';
import { getLocalDayKey, getTodayKeyInTimezone } from '../utils/timezone';
import { saveMetaPrompt, getStateConfig as loadStateConfig } from '../utils/voiceStorage';
import type { SessionLabels, StateConfig, VoiceConfig } from '../api/voiceApi';

function createSessionId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

export function getEditorStatePersistenceSignature(editorState: EditorState): string {
  return JSON.stringify({
    id: editorState.id,
    writingThreadId: editorState.writingThreadId ?? null,
    cells: editorState.cells,
    commentors: editorState.commentors,
    tasks: editorState.tasks,
    weightPath: editorState.weightPath,
    overlappedPhrases: editorState.overlappedPhrases,
    notFoundPhrases: editorState.notFoundPhrases,
    selectedState: editorState.selectedState ?? null,
  });
}

function collectTextCellContent(editorState: EditorState): Map<string, string> {
  const texts = new Map<string, string>();
  editorState.cells
    ?.filter((cell): cell is TextCell => cell.type === 'text')
    .forEach((cell) => {
      texts.set(cell.id, cell.content || '');
    });
  return texts;
}

type SetVoiceConfigs = React.Dispatch<React.SetStateAction<Record<string, VoiceConfig>>>;
type SetStateConfig = React.Dispatch<React.SetStateAction<StateConfig>>;

interface UseSessionLifecycleParams {
  hasPendingInput: (draft: EditorState) => boolean;
  account: {isAuthenticated: boolean; sessionScope: ReturnType<typeof getBrowserCsrfToken>};
  browserTimezone: string;
  setVoiceConfigs: SetVoiceConfigs;
  setStateConfig: SetStateConfig;
}

interface PersistedEditorSession {
  sessionId: string;
  editorState: EditorState;
  labels?: SessionLabels;
}

export function useSessionLifecycle({
  hasPendingInput,
  account,
  browserTimezone,
  setVoiceConfigs,
  setStateConfig
}: UseSessionLifecycleParams) {
  const {isAuthenticated, sessionScope} = account;
  const engineRef = useRef<EditorEngine | null>(null);
  const [initialDiary, setInitialDiary] = useState<{account: typeof account; engine: EditorEngine} | null>(null);
  const diaryReady = initialDiary?.account === account && initialDiary.engine === engineRef.current;
  const initialCreation = useRef<{engine: EditorEngine; id: string; signature: string; saved: Promise<void>} | null>(null);
  const [state, setState] = useState<EditorState | null>(null);
  const [localTexts, setLocalTexts] = useState<Map<string, string>>(new Map());
  const [selectedState, setSelectedState] = useState<string | null>(null);
  const [preferencesLoading, setSelectedStateLoading] = useState(true);
  const selectedStateLoading = !diaryReady || preferencesLoading;
  const [userTimezone, setUserTimezone] = useState(browserTimezone);
  const [currentSessionLabels, setCurrentSessionLabels] = useState<SessionLabels>([]);

  const ensuredSessionForDayRef = useRef<string | null>(null);
  const userTimezoneRef = useRef(userTimezone);
  const latestStateRef = useRef<EditorState | null>(null);
  const autoSaveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pendingAutoSaveSignatureRef = useRef<string | null>(null);
  const lastPersistedSessionSignatureRef = useRef<string | null>(null);

  latestStateRef.current = state;

  useEffect(() => {
    userTimezoneRef.current = userTimezone;
  }, [userTimezone]);

  const clearAutoSaveTimer = useCallback(() => {
    if (autoSaveTimerRef.current) {
      clearTimeout(autoSaveTimerRef.current);
      autoSaveTimerRef.current = null;
    }
    pendingAutoSaveSignatureRef.current = null;
  }, []);

  const markSessionPersisted = useCallback((editorState: EditorState, signature = getEditorStatePersistenceSignature(editorState)) => {
    lastPersistedSessionSignatureRef.current = signature;
    if (pendingAutoSaveSignatureRef.current === signature) {
      pendingAutoSaveSignatureRef.current = null;
    }
  }, []);

  const ensureStateForPersistence = useCallback((): EditorState | null => {
    if (!state) {
      console.error('Editor state is missing, cannot persist');
      return null;
    }

    if (state && !state.id) {
      throw new Error('Editor state is missing id');
    }

    return state;
  }, [state]);

  const getFirstLineFromState = useCallback((editorState: EditorState) => {
    const firstTextCell = editorState.cells.find(c => c.type === 'text') as TextCell | undefined;
    return firstTextCell?.content.split('\n')[0].trim() || 'Untitled';
  }, []);

  const saveSessionToDatabase = useCallback(async (editorState: EditorState, firstLine?: string) => {
    const snapshotId = editorState.id;
    const idToSave = snapshotId || createSessionId();
    const line = firstLine ?? getFirstLineFromState(editorState);
    const engine = engineRef.current;
    const scope = getBrowserCsrfToken();
    const creation = initialCreation.current;
    if (creation && creation.engine === engine && creation.id === idToSave) await creation.saved;
    const { saveSession } = await import('../api/voiceApi');
    if (scope !== getBrowserCsrfToken() || engine !== engineRef.current) throw Error('Writing session changed');
    // Cells can be mutated by the engine while the network request is in flight.
    const submitted = snapshotId ? editorState : { ...editorState, id: idToSave };
    const signature = getEditorStatePersistenceSignature(submitted);
    await saveSession(idToSave, submitted, line);
    if (scope !== getBrowserCsrfToken() || engine !== engineRef.current) throw Error('Writing session changed');
    const live = engine?.getState();
    if (live && live.id !== snapshotId && live.id !== idToSave) return idToSave;
    if (live?.id === idToSave && getEditorStatePersistenceSignature(live) !== signature) return idToSave;
    markSessionPersisted(submitted, signature);
    if (live?.id !== idToSave) engine?.setCurrentEntryId(idToSave);
    return idToSave;
  }, [getFirstLineFromState, markSessionPersisted]);

  const persistSessionImmediately = useCallback(async (editorState: EditorState) => {
    if (!isAuthenticated) return;
    try {
      const firstLine = getFirstLineFromState(editorState);
      await saveSessionToDatabase(editorState, firstLine);
    } catch (error) {
      console.error('Failed to persist session immediately:', error);
    }
  }, [getFirstLineFromState, isAuthenticated, saveSessionToDatabase]);

  const persistNewDay = useCallback(async (engine: EditorEngine, blank: EditorState) => {
    const signature = getEditorStatePersistenceSignature(blank);
    const saved = persistSessionImmediately(blank);
    const creation = {engine, id: blank.id, signature, saved};
    initialCreation.current = creation;
    try {
      await saved;
    } finally {
      if (initialCreation.current === creation) initialCreation.current = null;
    }
  }, [persistSessionImmediately]);

  const isPendingBlank = useCallback((engine: EditorEngine, id: string, signature: string) => {
    const creation = initialCreation.current;
    return creation?.engine === engine && creation.id === id && creation.signature === signature;
  }, []);

  const ensureSessionPersistedForAgent = useCallback(async (expectedSessionId?: string) => {
    if (!isAuthenticated) {
      if (expectedSessionId) throw new Error('Writing authentication is unavailable');
      return;
    }
    const editorState = expectedSessionId ? engineRef.current?.getState() : latestStateRef.current;
    if (!editorState) throw new Error('Editor state is missing, cannot start Agent turn');
    if (expectedSessionId && editorState.id !== expectedSessionId) throw new Error('Writing Session changed before persistence');
    const signature = getEditorStatePersistenceSignature(editorState);
    if (signature === lastPersistedSessionSignatureRef.current) return;
    clearAutoSaveTimer();
    await saveSessionToDatabase(editorState);
    if (expectedSessionId && (engineRef.current?.getState().id !== expectedSessionId
      || getEditorStatePersistenceSignature(engineRef.current.getState()) !== signature)) {
      throw new Error('Writing Session changed during persistence');
    }
  }, [clearAutoSaveTimer, isAuthenticated, saveSessionToDatabase]);

  const loadPersistedEditorSession = useCallback(({
    sessionId,
    editorState,
    labels = [],
  }: PersistedEditorSession): boolean => {
    if (!engineRef.current || !sessionId) return false;

    const normalizedState: EditorState = {
      ...editorState,
      id: sessionId,
    };
    clearAutoSaveTimer();
    ensuredSessionForDayRef.current = getTodayKeyInTimezone(
      userTimezoneRef.current || browserTimezone,
    );
    engineRef.current.loadState(normalizedState, { source: 'remote' });
    markSessionPersisted(normalizedState);
    setState({ ...engineRef.current.getState() });
    setLocalTexts(collectTextCellContent(normalizedState));
    setCurrentSessionLabels(labels);
    setSelectedState(normalizedState.selectedState ?? null);
    return true;
  }, [browserTimezone, clearAutoSaveTimer, markSessionPersisted]);

  const buildBlankState = useCallback((options: { preserveSelectedState?: boolean; selectedStateOverride?: string | null } = {}): EditorState => {
    const {
      preserveSelectedState = true,
      selectedStateOverride
    } = options;
    const resolvedSelectedState = selectedStateOverride !== undefined
      ? selectedStateOverride
      : (preserveSelectedState
        ? (engineRef.current?.getState().selectedState ?? selectedState ?? null)
        : null);
    const newSessionId = createSessionId();
    return {
      cells: [{ id: Math.random().toString(36).slice(2), type: 'text' as const, content: '' }],
      commentors: [],
      tasks: [],
      weightPath: [],
      overlappedPhrases: [],
      notFoundPhrases: [],
      id: newSessionId,
      selectedState: resolvedSelectedState ?? undefined,
      createdAt: new Date().toISOString()
    };
  }, [selectedState]);

  const startDetachedBlankSession = useCallback(async (persistImmediately: boolean = false) => {
    if (!engineRef.current) return;
    const blankState = buildBlankState();

    engineRef.current.loadState(blankState);
    setState(blankState);
    setLocalTexts(new Map());
    setCurrentSessionLabels([]);

    if (!isAuthenticated) {
      localStorage.setItem(STORAGE_KEYS.EDITOR_STATE, JSON.stringify(blankState));
    } else if (persistImmediately) {
      await persistNewDay(engineRef.current, blankState);
    }
    return blankState.id;
  }, [buildBlankState, isAuthenticated, persistNewDay]);

  const handleNewSession = useCallback(async (canSwitch: () => boolean) => {
    const engine = engineRef.current;
    if (!engine || !canSwitch()) return;
    const current = engine.getState();
    const hasContent = current.cells.some(c => c.type === 'widget' || (c.type === 'text' && c.content.trim()));
    if (isAuthenticated && hasContent) {
      const id = current.id;
      const signature = getEditorStatePersistenceSignature(current);
      await saveSessionToDatabase(current);
      if (!canSwitch() || engineRef.current !== engine || engine.getState().id !== id) return;
      if (getEditorStatePersistenceSignature(engine.getState()) !== signature) return 'changed';
    }

    const emptyState = buildBlankState({ preserveSelectedState: false });
    engine.loadState(emptyState);
    setState(emptyState);
    setLocalTexts(new Map());
    setCurrentSessionLabels([]);

    if (!isAuthenticated) {
      localStorage.removeItem(STORAGE_KEYS.EDITOR_STATE);
      localStorage.removeItem(STORAGE_KEYS.SELECTED_STATE);
    }
  }, [buildBlankState, isAuthenticated, saveSessionToDatabase]);

  const confirmStartFresh = useCallback(async () => {
    if (!engineRef.current) return;

    const emptyState = buildBlankState({ preserveSelectedState: false });
    engineRef.current.loadState(emptyState);
    setState(emptyState);
    setLocalTexts(new Map());
    setCurrentSessionLabels([]);

    if (isAuthenticated) {
      try {
        const { saveSession } = await import('../api/voiceApi');
        await saveSession(emptyState.id, emptyState);
        markSessionPersisted(emptyState);
      } catch (error) {
        console.error('Failed to save new session:', error);
      }
    } else {
      localStorage.removeItem(STORAGE_KEYS.EDITOR_STATE);
      localStorage.removeItem(STORAGE_KEYS.SELECTED_STATE);
    }
  }, [buildBlankState, isAuthenticated, markSessionPersisted]);

  // Keep manual saves on the same guarded ID update as auto-save and linked Chat.
  const handleSaveToday = useCallback(async () => {
    if (!engineRef.current || !isAuthenticated) return;
    const current = ensureStateForPersistence();
    if (!current || engineRef.current.getState().id !== current.id) return;
    return saveSessionToDatabase(current);
  }, [ensureStateForPersistence, isAuthenticated, saveSessionToDatabase]);

  useEffect(() => {
    if (!isAuthenticated) {
      setUserTimezone(browserTimezone);
      return;
    }

    let active = true;
    const current = () => active && sessionScope === getBrowserCsrfToken();
    const syncTimezone = async () => {
      try {
        const timezone = browserTimezone || 'UTC';
        const { getPreferences, savePreferences } = await import('../api/voiceApi');
        if (!current()) return;
        const prefs = await getPreferences();
        if (!current()) return;
        if ((prefs?.timezone || 'UTC') !== timezone) {
          await savePreferences({ timezone });
          if (current()) setUserTimezone(timezone);
        } else {
          setUserTimezone(prefs?.timezone || timezone);
        }
      } catch (error) {
        if (current()) console.error('Failed to sync timezone preference:', error);
      }
    };

    void syncTimezone();
    return () => {active = false;};
  }, [browserTimezone, isAuthenticated, sessionScope]);

  useEffect(() => {
    const sessionId = createSessionId();
    const engine = new EditorEngine(sessionId);
    engineRef.current = engine;
    setInitialDiary(null);
    initialCreation.current = null;
    clearAutoSaveTimer();
    lastPersistedSessionSignatureRef.current = null;
    ensuredSessionForDayRef.current = null;
    setSelectedState(null);
    setCurrentSessionLabels([]);
    setLocalTexts(new Map());

    const initialState = engine.getState();
    if (!initialState.createdAt) {
      initialState.createdAt = new Date().toISOString();
      setState(initialState);
    }
    engine.subscribe((newState) => {
      if (engineRef.current !== engine) return;
      setState({ ...newState });
      if (!isAuthenticated) {
        localStorage.setItem(STORAGE_KEYS.EDITOR_STATE, JSON.stringify(newState));
      }
    });
    const unsubscribeBlankReset = engine.onBlankReset(async () => {
      if (!isAuthenticated || engineRef.current !== engine || sessionScope !== getBrowserCsrfToken()) return;
      const blankState = engine.getState();
      await persistSessionImmediately(blankState);
    });

    return () => {
      unsubscribeBlankReset();
      if (engineRef.current === engine) engineRef.current = null;
    };
  }, [account, isAuthenticated, sessionScope, clearAutoSaveTimer, persistSessionImmediately]);

  useEffect(() => {
    const engine = engineRef.current;
    if (!engine) return;
    let active = true;
    const current = () => active && engineRef.current === engine && (!isAuthenticated || sessionScope === getBrowserCsrfToken());
    const diary = {account, engine};
    const original = getEditorStatePersistenceSignature(engine.getState());
    const untouched = () => current() && !hasPendingInput(engine.getState())
      && original === getEditorStatePersistenceSignature(engine.getState());
    const loadInitialState = async () => {
      setSelectedStateLoading(true);
      try {
        if (isAuthenticated) {
          try {
            const { listSessions, getSession, getPreferences } = await import('../api/voiceApi');

            if (!current()) return;
            const sessions = await listSessions(userTimezoneRef.current);
            if (!current()) return;

            let sessionToLoad: EditorState | null = null;
            let loadedSessionId: string | undefined = undefined;
            let loadedSessionLabels: SessionLabels = [];
            let startedFreshForToday = false;
            const currentSessionId = 'current-session';
            const currentSession = sessions.find(s => s.id === currentSessionId);

            if (currentSession) {
              const fullSession = await getSession(currentSessionId);
              if (!current()) return;
              if (fullSession.id !== currentSessionId) throw Error('Unexpected writing session');
              sessionToLoad = fullSession.editor_state;
              loadedSessionId = currentSessionId;
              loadedSessionLabels = fullSession.labels;
            } else if (sessions.length > 0) {
              const mostRecent = sessions.sort((a, b) =>
                new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime()
              )[0];

              const timezoneForDay = userTimezoneRef.current || 'UTC';
              const today = getTodayKeyInTimezone(timezoneForDay);
              const sessionDate = getLocalDayKey(mostRecent.updated_at, timezoneForDay);

              if (sessionDate === today) {
                const fullSession = await getSession(mostRecent.id);
                if (!current()) return;
                if (fullSession.id !== mostRecent.id) throw Error('Unexpected writing session');
                sessionToLoad = fullSession.editor_state;
                loadedSessionId = mostRecent.id;
                loadedSessionLabels = fullSession.labels;
              } else {
                console.log(`📅 New day detected. Last session was from ${sessionDate}, today is ${today}. Starting fresh.`);
                if (untouched()) {
                  // @@@ New Day Reset - force blank state so the chooser saves to today
                  const blankState: EditorState = {
                    cells: [{ id: Math.random().toString(36).slice(2), type: 'text', content: '' }],
                    commentors: [],
                    tasks: [],
                    weightPath: [],
                    overlappedPhrases: [],
                    notFoundPhrases: [],
                    id: createSessionId(),
                    selectedState: undefined,
                    createdAt: new Date().toISOString()
                  };

                  engine.loadState(blankState);
                  setState(blankState);
                  setLocalTexts(new Map());
                  setCurrentSessionLabels([]);
                  ensuredSessionForDayRef.current = today;
                  startedFreshForToday = true;
                  // Accept edits now. A later save of this draft must not race its initial empty write.
                  setInitialDiary(diary);
                  await persistNewDay(engine, blankState);
                  if (!current()) return;
                }
              }
            }

            if (sessionToLoad && loadedSessionId && untouched()) {
              const normalizedState: EditorState = {
                ...sessionToLoad,
                // The authenticated record owns the ID even when an older snapshot embeds a different one.
                id: loadedSessionId
              };
              engineRef.current?.loadState(normalizedState);
              markSessionPersisted(normalizedState);
              setState(engineRef.current?.getState() || normalizedState);
              setCurrentSessionLabels(loadedSessionLabels);
              setLocalTexts(collectTextCellContent(sessionToLoad));
            } else if (!startedFreshForToday && untouched()) {
              setState(engineRef.current?.getState() || null);
              setCurrentSessionLabels([]);
            }

            // An older diary can be the most recently updated entry. Today's mood determines
            // whether that diary remains open, so don't publish a tentative editing target.
            const createdAt = engine.getState().createdAt;
            const zone = userTimezoneRef.current || browserTimezone;
            if (createdAt && getLocalDayKey(createdAt, zone) === getTodayKeyInTimezone(zone)) {
              setInitialDiary(diary);
            }
            try {
              const prefs = await getPreferences();
              if (!current()) return;
              if (prefs.voice_configs) {
                setVoiceConfigs(prefs.voice_configs);
              }
              if (prefs.meta_prompt) {
                saveMetaPrompt(prefs.meta_prompt);
              }
              if (prefs.state_config) {
                setStateConfig(prefs.state_config);
              }
              if (prefs.timezone) {
                setUserTimezone(prefs.timezone);
              }

              if (prefs.selected_state !== undefined && prefs.selected_state !== null) {
                const timezoneForDay = userTimezoneRef.current || 'UTC';
                const today = getTodayKeyInTimezone(timezoneForDay);
                const updatedAtDate = prefs.updated_at
                  ? getLocalDayKey(prefs.updated_at, timezoneForDay)
                  : null;

                if (updatedAtDate === today) {
                  setSelectedState(prefs.selected_state);
                } else {
                  setSelectedState(null);
                }
              }
            } catch {
              console.log('No preferences found, using defaults');
            }
          } catch (error) {
            if (!current()) return;
            console.error('Failed to load from database:', error);
            setState(engineRef.current?.getState() || null);
          }
        } else {
          const saved = localStorage.getItem(STORAGE_KEYS.EDITOR_STATE);
          if (saved) {
            try {
              const parsed = JSON.parse(saved) as EditorState;
              engineRef.current?.loadState(parsed);
              setState(engineRef.current?.getState() || parsed);
              setCurrentSessionLabels([]);
              setLocalTexts(collectTextCellContent(parsed));
            } catch (e) {
              console.error('Failed to load saved state:', e);
            }
          } else {
            setState(engineRef.current?.getState() || null);
            setCurrentSessionLabels([]);
          }

          const savedState = localStorage.getItem(STORAGE_KEYS.SELECTED_STATE);
          const savedDate = localStorage.getItem('selected-state-date');
          const today = getTodayKeyInTimezone(userTimezoneRef.current || browserTimezone);

          if (savedState && savedDate === today) {
            setSelectedState(savedState);
          } else {
            localStorage.removeItem(STORAGE_KEYS.SELECTED_STATE);
            localStorage.removeItem('selected-state-date');
            setSelectedState(null);
          }
        }
        if (!isAuthenticated) {
          setUserTimezone(browserTimezone);
        }
      } catch (error) {
        console.error('Failed to initialize session lifecycle:', error);
      } finally {
        if (current()) {
          setInitialDiary(diary);
          setSelectedStateLoading(false);
        }
      }
    };

    void loadInitialState();
    return () => {active = false;};
  }, [account, browserTimezone, hasPendingInput, isAuthenticated, sessionScope, markSessionPersisted, persistNewDay, setStateConfig, setVoiceConfigs]);

  useLayoutEffect(() => {
    if (!isAuthenticated) return;
    if (!engineRef.current) return;
    if (selectedStateLoading || selectedState !== null) return;
    const todayKey = getTodayKeyInTimezone(userTimezone);
    if (!todayKey) return;

    const currentState = engineRef.current.getState();
    const currentKey = currentState.createdAt
      ? getLocalDayKey(currentState.createdAt, userTimezone)
      : null;

    if (currentKey === todayKey) return;
    if (ensuredSessionForDayRef.current === todayKey) return;
    if (hasPendingInput(currentState) || (lastPersistedSessionSignatureRef.current !== null
      && getEditorStatePersistenceSignature(currentState) !== lastPersistedSessionSignatureRef.current)) return;

    ensuredSessionForDayRef.current = todayKey;
    void startDetachedBlankSession(true);
  }, [hasPendingInput, isAuthenticated, selectedState, selectedStateLoading, startDetachedBlankSession, userTimezone]);

  useEffect(() => {
    if (!isAuthenticated) {
      clearAutoSaveTimer();
      return;
    }

    if (!engineRef.current || state?.id !== engineRef.current.getState().id
      || (selectedStateLoading && !state?.cells.some(cell => cell.type === 'widget' || (cell.type === 'text' && cell.content.trim())))) {
      clearAutoSaveTimer();
      return;
    }
    if (engineRef.current.consumeLastLoadSource() === 'remote') {
      const remoteState = state ?? engineRef.current?.getState();
      if (remoteState) {
        markSessionPersisted(remoteState);
      }
      clearAutoSaveTimer();
      return;
    }

    if (!state) {
      clearAutoSaveTimer();
      return;
    }

    const currentSignature = getEditorStatePersistenceSignature(state);
    if (currentSignature === lastPersistedSessionSignatureRef.current) {
      clearAutoSaveTimer();
      return;
    }

    if (currentSignature === pendingAutoSaveSignatureRef.current) {
      return;
    }

    if (autoSaveTimerRef.current) {
      clearTimeout(autoSaveTimerRef.current);
      autoSaveTimerRef.current = null;
    }
    pendingAutoSaveSignatureRef.current = currentSignature;

    const autoSaveTimer = setTimeout(async () => {
      autoSaveTimerRef.current = null;
      const stateSnapshot = latestStateRef.current;
      if (!stateSnapshot) {
        pendingAutoSaveSignatureRef.current = null;
        return;
      }

      const snapshotSignature = getEditorStatePersistenceSignature(stateSnapshot);
      if (snapshotSignature === lastPersistedSessionSignatureRef.current) {
        pendingAutoSaveSignatureRef.current = null;
        return;
      }

      if (engineRef.current) {
        const liveId = engineRef.current.getState().id;
        const snapshotId = stateSnapshot.id;
        if (liveId && snapshotId && liveId !== snapshotId) {
          console.warn(`✋ Auto-save aborted: timer captured ${snapshotId} but editor is now on ${liveId}`);
          pendingAutoSaveSignatureRef.current = null;
          return;
        }
      }

      if (!stateSnapshot.id) {
        console.error('BUG: session id should always be defined after engine init');
        pendingAutoSaveSignatureRef.current = null;
        return;
      }

      try {
        const firstLine = getFirstLineFromState(stateSnapshot);
        await saveSessionToDatabase(stateSnapshot, firstLine);
        console.log('Auto-saved to database');
      } catch (error) {
        console.error('Auto-save failed:', error);
      } finally {
        if (pendingAutoSaveSignatureRef.current === snapshotSignature) {
          pendingAutoSaveSignatureRef.current = null;
        }
      }
    }, EDIT_SESSION_AUTO_SAVE_DEBOUNCE_MS);
    autoSaveTimerRef.current = autoSaveTimer;
  }, [clearAutoSaveTimer, getFirstLineFromState, isAuthenticated, markSessionPersisted, saveSessionToDatabase, selectedStateLoading, state]);

  useEffect(() => {
    return () => clearAutoSaveTimer();
  }, [clearAutoSaveTimer]);

  useEffect(() => {
    setStateConfig(loadStateConfig());
  }, [setStateConfig]);

  return {
    engineRef,
    diaryReady,
    isPendingBlank,
    state,
    setState,
    localTexts,
    setLocalTexts,
    currentSessionLabels,
    setCurrentSessionLabels,
    selectedState,
    setSelectedState,
    selectedStateLoading,
    userTimezone,
    setUserTimezone,
    ensureStateForPersistence,
    getFirstLineFromState,
    saveSessionToDatabase,
    persistSessionImmediately,
    ensureSessionPersistedForAgent,
    loadPersistedEditorSession,
    startDetachedBlankSession,
    handleNewSession,
    confirmStartFresh,
    handleSaveToday
  };
}
