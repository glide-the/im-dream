// [Input] Platform theme writer, authenticated transport and the current session scope.
// [Output] Immediate device preference, ordered account saves and retryable error state.
// [Pos] Shared by the Web and native General settings controls. More remains device-only.
// [Sync] 2026-12-18: keep queued writes inside the originating session across panel changes.
import { useEffect, useRef, useState } from 'react';
import { API_BASE } from '../../lib/apiBase';
import { browserRequestHeaders, getBrowserCsrfToken } from '../../lib/browserSession';
import type { ThemeMode } from '../../utils/theme';

type Failure = { mode: ThemeMode; message: 'localSaveFailed' | 'saveUnconfirmed' };

// Remounting General while a request is in flight must not let a later PUT overtake it.
// The session marker lives only for the pending writes and never enters preferences or the UI.
let pending: { session: string | null; done: Promise<void> } | null = null;

export function useAppearancePreference(
  apply: (mode: ThemeMode) => void,
  transport: typeof fetch,
  onSessionExpired?: () => void,
) {
  const [failure, setFailure] = useState<Failure | null>(null);
  const intent = useRef(0);
  useEffect(() => () => { intent.current += 1; }, []);

  function selectTheme(mode: ThemeMode) {
    const id = ++intent.current;
    const session = getBrowserCsrfToken();
    setFailure(null);
    try {
      apply(mode);
    } catch {
      setFailure({ mode, message: 'localSaveFailed' });
      return;
    }

    async function save() {
      if (session !== getBrowserCsrfToken()) return;
      let response: Response | undefined;
      try {
        response = await transport(`${API_BASE}/api/system-config`, {
          method: 'PUT',
          headers: browserRequestHeaders({ 'Content-Type': 'application/json' }, session),
          body: JSON.stringify({ theme: mode }),
        });
      } catch {
        // The device already has this preference. Keep it and let the user retry.
      }
      if (session !== getBrowserCsrfToken() || id !== intent.current) return;
      if (response?.status === 401) onSessionExpired?.();
      if (!response?.ok) setFailure({ mode, message: 'saveUnconfirmed' });
    }

    const previous = pending && pending.session === session ? pending.done : Promise.resolve();
    const done: Promise<void> = previous.then(save, save).finally(() => {
      if (pending?.done === done) pending = null;
    });
    pending = { session, done };
  }

  return { failure, selectTheme };
}
