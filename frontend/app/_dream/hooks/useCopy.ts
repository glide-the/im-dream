// [Sync] 2026-12-18: Share clipboard feedback and align public action labels with the server during hydration.
// [Input] User-selected text and an optional platform clipboard writer.
// [Output] Success or retryable failure after an explicit copy action.
// [Pos] Shared copy state; Web defaults to navigator.clipboard, native documents supply their existing system operation.
// [Sync] 2026-10-30: accept a concrete clipboard writer for local Mermaid documents; ordinary Web behavior remains.
import { useSyncExternalStore } from 'react';
import { useTranslation } from 'react-i18next';
import { useCopyState } from './useCopyState';

const writeClipboard = (text: string): Promise<void> => navigator.clipboard.writeText(text);

export function useCopy(resetDelay = 2000, writeText = writeClipboard, revision?: string | number) {
  return useCopyState(resetDelay, writeText, revision);
}

// useTranslation already subscribes to locale changes. The public server uses
// the fallback locale while the browser can start with a stored preference.
const subscribe = () => () => {};
export function useMessageTranslation(publicView = true) {
  const { t, i18n } = useTranslation();
  const hydrated = useSyncExternalStore(subscribe, () => true, () => false);
  return publicView && !hydrated ? i18n.getFixedT('en') : t;
}
