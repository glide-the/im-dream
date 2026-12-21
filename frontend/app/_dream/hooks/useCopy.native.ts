// [Sync] 2026-12-18: Report unavailable or rejected native writes without using browser clipboard APIs.
// [Input] User-selected message text and the original copy reset delay.
// [Output] Native clipboard completion and retryable feedback.
// [Pos] Clipboard-only platform hook; user text is written only after the original Copy action.
import { useEffect } from 'react';
import { AccessibilityInfo, NativeModules, Platform } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useCopyState } from './useCopyState';

async function writeClipboard(text: string): Promise<void> {
  await NativeModules.InkRuntime.copyText(text);
}

export function useCopy(resetDelay = 2000) {
  const { t } = useTranslation();
  const feedback = useCopyState(resetDelay, writeClipboard);
  const { copied, failed } = feedback;
  useEffect(() => {
    if (Platform.OS === 'ios' && (copied || failed)) {
      AccessibilityInfo.announceForAccessibility(t(copied ? 'chat.copyComplete' : 'chat.copyFailed'));
    }
  }, [copied, failed, t]);
  return feedback;
}
