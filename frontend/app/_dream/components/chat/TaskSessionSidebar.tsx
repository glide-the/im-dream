// [Sync] 2026-12-19: Keep the editor for one task, isolate other tasks and apply metadata only after history reconciliation.
// [Sync] 2026-12-19: Size the side conversation within its Chat or Dream parent and retry through the cancellable history read.
// [Input] An owned task Thread id and the shared Chat Thread hydration/runtime endpoints.
// [Output] Right-side independent ChatPanel with persisted history and live reconnect.
// [Pos] Task-session side-chat surface; reuses the same ChatPanel and transport.
// [Sync] 2026-09-27: forward persisted task-relation navigation through the owning Chat surface.
// [Sync] 2026-09-27: open a selected queued message as a separate top-level Chat Thread.
// [Sync] 2026-10-14: let Reflections preview tags reuse the owning Chat navigation callback.
'use client';

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type MutableRefObject } from 'react';
import { useTranslation } from 'react-i18next';
import ChatPanel, { type ChatPanelRecoverySnapshot } from './ChatPanel';
import { hydrateClaudeThreadSession, type ClaudeThreadHydrationSnapshot } from './threadSessionHydration';
import { getBrowserCsrfToken } from '../../lib/browserSession';
import { IconX } from './Icons';
import './TaskSessionSidebar.css';
import type { StoryWorkspaceAnalysisSection } from '../../router/storyWorkspacePath';

const TASK_REFRESH_MS = 2000;

interface TaskSessionProps {
  threadId: string;
  onClose: () => void;
  onOpenTaskThread: (threadId: string) => void;
  onNavigateThread: (threadId: string) => void;
  onOpenReflectionSection?: (section: StoryWorkspaceAnalysisSection) => void;
}

export default function TaskSessionSidebar(props: TaskSessionProps) {
  const previousFocus = useRef<HTMLElement | null>(null);
  return <TaskSession key={props.threadId} {...props} previousFocus={previousFocus} />;
}

function TaskSession({ threadId, onClose, onOpenTaskThread, onNavigateThread, onOpenReflectionSection, previousFocus }:
  TaskSessionProps & { previousFocus: MutableRefObject<HTMLElement | null> }) {
  const { t } = useTranslation();
  const [snapshot, setSnapshot] = useState<ClaudeThreadHydrationSnapshot | null>(null);
  const [error, setError] = useState(false);
  const [retry, setRetry] = useState(0);
  const closeButton = useRef<HTMLButtonElement>(null);
  useLayoutEffect(() => {
    if (!previousFocus.current && document.activeElement instanceof HTMLElement) previousFocus.current = document.activeElement;
    closeButton.current?.focus({ preventScroll: true });
  }, [previousFocus]);
  const close = () => {
    const host = closeButton.current?.closest('aside')?.parentElement;
    const previous = previousFocus.current;
    onClose();
    requestAnimationFrame(() => {
      if (!host?.isConnected || document.activeElement !== document.body) return;
      if (previous && previous !== document.body && previous.isConnected && previous.getClientRects().length) {
        previous.focus({ preventScroll: true });
      }
      if (document.activeElement === document.body) {
        const main = host.querySelector(':scope > main, :scope > [data-chat-preview-container]');
        const buttons = main?.querySelectorAll<HTMLButtonElement>('button:enabled') ?? [];
        Array.from(buttons).find(button => button.getClientRects().length
          && !button.closest('[inert], [hidden], [aria-hidden="true"]')
          && getComputedStyle(button).visibility === 'visible')?.focus({ preventScroll: true });
      }
    });
  };
  const recover = useCallback(async (): Promise<ChatPanelRecoverySnapshot | undefined> => {
    const scope = getBrowserCsrfToken();
    const next = await hydrateClaudeThreadSession(threadId);
    if (scope !== getBrowserCsrfToken()) return undefined;
    return {
      onApplied: () => setSnapshot(current => current && { ...current, thread: next.thread ?? current.thread }),
      messages: next.messages,
      settledToolCallIds: next.settledToolCallIds,
      runtimePendingToolCallIds: next.runtimePendingToolCallIds,
      running: next.running,
      toolConfirmationKnown: next.status?.tool_confirmation_observation === 'known',
      historyPage: { nextCursor: next.nextCursor, hasMore: next.hasMore, latestMessageId: next.latestMessageId },
    };
  }, [threadId]);
  useEffect(() => {
    let active = true;
    let timer: number | undefined;
    setError(false);
    const load = async () => {
      const scope = getBrowserCsrfToken();
      try {
        const next = await hydrateClaudeThreadSession(threadId);
        if (!active || scope !== getBrowserCsrfToken()) return;
        setSnapshot(next);
        setError(false);
      } catch {
        if (!active || scope !== getBrowserCsrfToken()) return;
        setError(true);
        timer = window.setTimeout(load, TASK_REFRESH_MS);
      }
    };
    void load();
    return () => { active = false; window.clearTimeout(timer); };
  }, [threadId, retry]);
  return (
    <aside className="task-session-sidebar" aria-label={t('chat.inputQueue.sideChat')}>
      <div className="task-session-sidebar__header">
        <strong>{snapshot?.thread?.title ?? t('chat.inputQueue.sideChat')}</strong>
        <button ref={closeButton} className="task-session-sidebar__close" type="button" onClick={close} aria-label={t('chat.inputQueue.closeSideChat')}>
          <IconX style={{ width: '1.2rem', height: '1.2rem' }} />
        </button>
      </div>
      {snapshot ? <ChatPanel
        threadId={threadId}
        initialMessages={snapshot.messages}
        initialRuntimeRunning={snapshot.running}
        initialSettledToolCallIds={snapshot.settledToolCallIds}
        initialRuntimePendingToolCallIds={snapshot.runtimePendingToolCallIds}
        initialToolConfirmationKnown={snapshot.status?.tool_confirmation_observation === 'known'}
        initialHistoryPage={{ nextCursor: snapshot.nextCursor, hasMore: snapshot.hasMore, latestMessageId: snapshot.latestMessageId }}
        reconnectStreamNonce={snapshot.running ? 1 : 0}
        idleHistoryRefreshMs={TASK_REFRESH_MS}
        onReconnectComplete={recover}
        onOpenTaskThread={onOpenTaskThread}
        onNavigateThread={onNavigateThread}
        onOpenReflectionSection={onOpenReflectionSection}
        deckId={snapshot.thread?.deck_id ?? undefined}
        voiceId={snapshot.thread?.voice_id ?? undefined}
        className="task-session-side-chat"
      /> : <div role={error ? 'alert' : 'status'} style={{ padding: '1rem', color: 'var(--color-text-secondary)' }}>
        {error ? <button type="button" className="task-session-sidebar__retry" onClick={() => {
          closeButton.current?.focus({ preventScroll: true });
          setRetry(value => value + 1);
        }}>{t('chat.historyTurn.retry')}</button> : t('chat.historyTurn.loading')}
      </div>}
    </aside>
  );
}
